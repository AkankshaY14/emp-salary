import express from 'express';
import { Employee } from '../models/Employee.mjs';

const router = express.Router();

router.get('/', async (req, res) => {
  const startTime = Date.now();
  try {
    const pipeline = [
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalEmployees: { $sum: 1 },
                totalPayrollUsd: { $sum: '$base_salary_usd' },
                avgBaseUsd: { $avg: '$base_salary_usd' },
                avgBonusPct: { $avg: '$bonus_percentage' },
                totalEquityUsd: { $sum: '$equity_usd' },
                avgCompaRatio: { $avg: '$compa_ratio' }
              }
            }
          ],
          genderStats: [
            {
              $group: {
                _id: '$gender',
                count: { $sum: 1 },
                avgSalaryUsd: { $avg: '$base_salary_usd' },
                avgCompaRatio: { $avg: '$compa_ratio' }
              }
            }
          ],
          deptStats: [
            {
              $group: {
                _id: '$department',
                count: { $sum: 1 },
                totalPayrollUsd: { $sum: '$base_salary_usd' },
                avgSalaryUsd: { $avg: '$base_salary_usd' },
                avgCompaRatio: { $avg: '$compa_ratio' },
                maleAvgSalary: {
                  $avg: {
                    $cond: [{ $eq: ['$gender', 'Male'] }, '$base_salary_usd', null]
                  }
                },
                femaleAvgSalary: {
                  $avg: {
                    $cond: [{ $eq: ['$gender', 'Female'] }, '$base_salary_usd', null]
                  }
                }
              }
            },
            { $sort: { totalPayrollUsd: -1 } }
          ],
          countryStats: [
            {
              $group: {
                _id: '$country',
                currency: { $first: '$currency' },
                count: { $sum: 1 },
                totalPayrollUsd: { $sum: '$base_salary_usd' },
                avgSalaryUsd: { $avg: '$base_salary_usd' },
                avgCompaRatio: { $avg: '$compa_ratio' }
              }
            },
            { $sort: { totalPayrollUsd: -1 } }
          ],
          compaDistribution: [
            {
              $group: {
                _id: null,
                underpaidCount: {
                  $sum: { $cond: [{ $lt: ['$compa_ratio', 80] }, 1, 0] }
                },
                targetCount: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $gte: ['$compa_ratio', 80] },
                          { $lte: ['$compa_ratio', 120] }
                        ]
                      },
                      1,
                      0
                    ]
                  }
                },
                premiumCount: {
                  $sum: { $cond: [{ $gt: ['$compa_ratio', 120] }, 1, 0] }
                }
              }
            }
          ],
          highPerfUnderpaid: [
            {
              $match: {
                compa_ratio: { $lt: 80 },
                performance_rating: { $gte: 4 }
              }
            },
            { $count: 'count' }
          ]
        }
      }
    ];

    const results = await Employee.aggregate(pipeline);
    const data = results[0];

    const summaryObj = data.summary[0] || {};
    const genderRows = data.genderStats || [];

    const maleRow = genderRows.find(r => r._id === 'Male');
    const femaleRow = genderRows.find(r => r._id === 'Female');
    const maleAvg = maleRow ? maleRow.avgSalaryUsd : 0;
    const femaleAvg = femaleRow ? femaleRow.avgSalaryUsd : 0;
    const genderPayGapPct = maleAvg > 0 ? Math.round(((maleAvg - femaleAvg) / maleAvg) * 100 * 10) / 10 : 0;

    const deptRows = (data.deptStats || []).map(r => ({
      department: r._id,
      count: r.count,
      totalPayrollUsd: r.totalPayrollUsd,
      avgSalaryUsd: r.avgSalaryUsd,
      avgCompaRatio: r.avgCompaRatio,
      maleAvgSalary: r.maleAvgSalary || 0,
      femaleAvgSalary: r.femaleAvgSalary || 0,
      genderPayGapPct: r.maleAvgSalary > 0
        ? Math.round(((r.maleAvgSalary - r.femaleAvgSalary) / r.maleAvgSalary) * 100 * 10) / 10
        : 0
    }));

    const countryRows = (data.countryStats || []).map(r => ({
      country: r._id,
      currency: r.currency,
      count: r.count,
      totalPayrollUsd: r.totalPayrollUsd,
      avgSalaryUsd: r.avgSalaryUsd,
      avgCompaRatio: r.avgCompaRatio
    }));

    const compaDist = data.compaDistribution[0] || { underpaidCount: 0, targetCount: 0, premiumCount: 0 };
    const highPerfUnderpaidCount = data.highPerfUnderpaid[0] ? data.highPerfUnderpaid[0].count : 0;

    const queryTimeMs = Date.now() - startTime;

    res.json({
      summary: {
        ...summaryObj,
        genderPayGapPct,
        highPerfUnderpaidCount,
      },
      deptStats: deptRows,
      countryStats: countryRows,
      genderStats: genderRows.map(r => ({ gender: r._id, ...r })),
      compaDistribution: compaDist,
      queryTimeMs,
    });
  } catch (error) {
    console.error('Error calculating stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
