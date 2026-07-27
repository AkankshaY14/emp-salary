import express from 'express';
import { Employee } from '../models/Employee.mjs';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { department, country, increasePct } = req.body;
    const pct = parseFloat(increasePct) || 0;

    const matchFilter = {};
    if (department) matchFilter.department = department;
    if (country) matchFilter.country = country;

    const aggregateResult = await Employee.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          impactedEmployees: { $sum: 1 },
          baselinePayrollUsd: { $sum: '$base_salary_usd' },
          baselineAvgSalary: { $avg: '$base_salary_usd' },
          baselineCompaRatio: { $avg: '$compa_ratio' },
          baselineMaleAvg: {
            $avg: { $cond: [{ $eq: ['$gender', 'Male'] }, '$base_salary_usd', null] }
          },
          baselineFemaleAvg: {
            $avg: { $cond: [{ $eq: ['$gender', 'Female'] }, '$base_salary_usd', null] }
          }
        }
      }
    ]);

    const baseline = aggregateResult[0] || {
      impactedEmployees: 0,
      baselinePayrollUsd: 0,
      baselineAvgSalary: 0,
      baselineCompaRatio: 0,
      baselineMaleAvg: 0,
      baselineFemaleAvg: 0
    };

    const globalTotalResult = await Employee.aggregate([
      { $group: { _id: null, total: { $sum: '$base_salary_usd' } } }
    ]);
    const totalGlobalCurrent = globalTotalResult[0]?.total || 1;

    const multiplier = 1 + (pct / 100);
    const projectedPayrollUsd = Math.round(baseline.baselinePayrollUsd * multiplier);
    const additionalCostUsd = Math.round(projectedPayrollUsd - baseline.baselinePayrollUsd);
    const projectedAvgSalary = Math.round(baseline.baselineAvgSalary * multiplier);
    const projectedCompaRatio = Math.round((baseline.baselineCompaRatio * multiplier) * 10) / 10;

    const baselineMaleAvg = baseline.baselineMaleAvg || 0;
    const baselineFemaleAvg = baseline.baselineFemaleAvg || 0;
    const projectedMaleAvg = baselineMaleAvg * multiplier;
    const projectedFemaleAvg = baselineFemaleAvg * multiplier;

    const baselineGap = baselineMaleAvg > 0 
      ? Math.round(((baselineMaleAvg - baselineFemaleAvg) / baselineMaleAvg) * 100 * 10) / 10 
      : 0;

    const projectedGap = projectedMaleAvg > 0 
      ? Math.round(((projectedMaleAvg - projectedFemaleAvg) / projectedMaleAvg) * 100 * 10) / 10 
      : 0;

    const newGlobalPayrollUsd = totalGlobalCurrent + additionalCostUsd;
    const globalIncreasePct = Math.round(((additionalCostUsd / totalGlobalCurrent) * 100) * 100) / 100;

    res.json({
      simulation: {
        targetDepartment: department || 'All Departments',
        targetCountry: country || 'All Countries',
        proposedIncreasePct: pct,
        impactedEmployees: baseline.impactedEmployees,
        additionalCostUsd,
        projectedPayrollUsd,
        baselinePayrollUsd: baseline.baselinePayrollUsd,
        baselineAvgSalary: Math.round(baseline.baselineAvgSalary),
        projectedAvgSalary,
        baselineCompaRatio: Math.round(baseline.baselineCompaRatio * 10) / 10,
        projectedCompaRatio,
        baselinePayGapPct: baselineGap,
        projectedPayGapPct: projectedGap,
        newGlobalPayrollUsd,
        globalIncreasePct,
      }
    });
  } catch (error) {
    console.error('Error running simulation:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
