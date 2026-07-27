import express from 'express';
import { Employee } from '../models/Employee.mjs';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { questionId, customQuery } = req.body;

    let answerTitle = '';
    let answerSummary = '';
    let dataPoints = [];
    let chartType = 'bar';

    if (questionId === 'gender-gap-dept') {
      answerTitle = 'Gender Pay Gap Breakdown by Department';
      answerSummary = 'Analysis of average base salaries (USD) between Male and Female employees across departments.';

      const rows = await Employee.aggregate([
        {
          $group: {
            _id: '$department',
            maleAvg: { $avg: { $cond: [{ $eq: ['$gender', 'Male'] }, '$base_salary_usd', null] } },
            femaleAvg: { $avg: { $cond: [{ $eq: ['$gender', 'Female'] }, '$base_salary_usd', null] } },
            totalEmployees: { $sum: 1 }
          }
        }
      ]);

      dataPoints = rows.map(r => {
        const maleAvgUsd = Math.round(r.maleAvg || 0);
        const femaleAvgUsd = Math.round(r.femaleAvg || 0);
        const gap = maleAvgUsd > 0 ? Math.round(((maleAvgUsd - femaleAvgUsd) / maleAvgUsd) * 100 * 10) / 10 : 0;
        return {
          department: r._id,
          maleAvgUsd,
          femaleAvgUsd,
          payGapPct: gap,
          totalEmployees: r.totalEmployees
        };
      });
      chartType = 'bar';
    } else if (questionId === 'underpaid-top-performers') {
      answerTitle = 'High Performers with Below-Market Compa-Ratio (<80%)';
      answerSummary = 'Employees with Performance Rating 4 or 5 who are paid below 80% of their job level market midpoint. Immediate flight-risk intervention recommended.';

      const rows = await Employee.find({ compa_ratio: { $lt: 80 }, performance_rating: { $gte: 4 } })
        .sort({ performance_rating: -1, compa_ratio: 1 })
        .limit(25)
        .lean();

      dataPoints = rows.map(r => ({
        ...r,
        name: `${r.first_name} ${r.last_name}`
      }));
      chartType = 'table';
    } else if (questionId === 'eng-india-vs-us') {
      answerTitle = 'Engineering Compensation: India vs. United States';
      answerSummary = 'Comparison of average base salary, compa-ratio, and headcounts for Engineering roles in India and the United States.';

      const rows = await Employee.aggregate([
        { $match: { department: 'Engineering', country: { $in: ['India', 'United States'] } } },
        {
          $group: {
            _id: '$country',
            currency: { $first: '$currency' },
            count: { $sum: 1 },
            avgSalaryUsd: { $avg: '$base_salary_usd' },
            avgSalaryLocal: { $avg: '$base_salary_local' },
            avgCompaRatio: { $avg: '$compa_ratio' }
          }
        }
      ]);

      dataPoints = rows.map(r => ({
        country: r._id,
        currency: r.currency,
        count: r.count,
        avgSalaryUsd: Math.round(r.avgSalaryUsd),
        avgSalaryLocal: Math.round(r.avgSalaryLocal),
        avgCompaRatio: Math.round(r.avgCompaRatio * 10) / 10
      }));
      chartType = 'cards';
    } else if (questionId === 'bonus-commitment-country') {
      answerTitle = 'Annual Bonus Commitment by Country';
      answerSummary = 'Total estimated annual bonus expenditure in USD based on employee base salaries and bonus percentages.';

      const rows = await Employee.aggregate([
        {
          $group: {
            _id: '$country',
            currency: { $first: '$currency' },
            count: { $sum: 1 },
            totalBonusUsd: {
              $sum: { $multiply: ['$base_salary_usd', { $divide: ['$bonus_percentage', 100] }] }
            },
            avgBonusPct: { $avg: '$bonus_percentage' }
          }
        },
        { $sort: { totalBonusUsd: -1 } }
      ]);

      dataPoints = rows.map(r => ({
        country: r._id,
        currency: r.currency,
        count: r.count,
        totalBonusUsd: Math.round(r.totalBonusUsd),
        avgBonusPct: Math.round(r.avgBonusPct * 10) / 10
      }));
      chartType = 'bar';
    } else if (questionId === 'level-distribution') {
      answerTitle = 'Salary Distribution & Headcount by Job Level';
      answerSummary = 'Breakdown of employee counts and average compensation across seniority levels from Junior to VP.';

      const rows = await Employee.aggregate([
        {
          $group: {
            _id: '$job_level',
            count: { $sum: 1 },
            avgBaseUsd: { $avg: '$base_salary_usd' },
            avgEquityUsd: { $avg: '$equity_usd' },
            avgCompaRatio: { $avg: '$compa_ratio' }
          }
        },
        { $sort: { avgBaseUsd: 1 } }
      ]);

      dataPoints = rows.map(r => ({
        job_level: r._id,
        count: r.count,
        avgBaseUsd: Math.round(r.avgBaseUsd),
        avgEquityUsd: Math.round(r.avgEquityUsd),
        avgCompaRatio: Math.round(r.avgCompaRatio * 10) / 10
      }));
      chartType = 'bar';
    } else {
      const searchTerm = new RegExp(customQuery || '', 'i');
      answerTitle = `Custom Query Results for "${customQuery || 'All'}"`;
      answerSummary = `Matching employee records across ACME Org.`;

      const rows = await Employee.find({
        $or: [
          { department: searchTerm },
          { country: searchTerm },
          { job_title: searchTerm },
          { first_name: searchTerm },
          { last_name: searchTerm }
        ]
      }).limit(20).lean();

      dataPoints = rows.map(r => ({
        ...r,
        name: `${r.first_name} ${r.last_name}`
      }));
      chartType = 'table';
    }

    res.json({
      questionId,
      answerTitle,
      answerSummary,
      dataPoints,
      chartType,
    });
  } catch (error) {
    console.error('Error handling Q&A:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
