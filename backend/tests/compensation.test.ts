import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { connectDB, disconnectDB } from '../db.mjs';
import { Employee } from '../models/Employee.mjs';
import { seedMongoDatabase } from '../scripts/seed-mongo.mjs';

describe('ACME Salary Management MongoDB Engine Tests', () => {
  beforeAll(async () => {
    await connectDB();
    const count = await Employee.countDocuments();
    if (count < 10000) {
      await seedMongoDatabase();
    }
  }, 30000);

  afterAll(async () => {
    await disconnectDB();
  });

  it('should verify 10,000 employee documents are present in MongoDB', async () => {
    const count = await Employee.countDocuments();
    expect(count).toBe(10000);
  });

  it('should execute indexed search query over 10,000 MongoDB documents in under 25ms', async () => {
    const start = Date.now();
    const results = await Employee.find({ country: 'United States', department: 'Engineering' })
      .sort({ base_salary_usd: -1 })
      .limit(25)
      .lean();
    const duration = Date.now() - start;

    expect(results.length).toBeGreaterThan(0);
    expect(duration).toBeLessThan(25);
  });

  it('should calculate global total payroll and aggregates via MongoDB $facet pipeline', async () => {
    const results = await Employee.aggregate([
      {
        $group: {
          _id: null,
          totalPayrollUsd: { $sum: '$base_salary_usd' },
          avgBaseUsd: { $avg: '$base_salary_usd' },
          avgCompaRatio: { $avg: '$compa_ratio' }
        }
      }
    ]);

    const summary = results[0];
    expect(summary.totalPayrollUsd).toBeGreaterThan(500000000);
    expect(summary.avgBaseUsd).toBeGreaterThan(40000);
    expect(summary.avgCompaRatio).toBeGreaterThan(70);
    expect(summary.avgCompaRatio).toBeLessThan(130);
  });

  it('should calculate gender pay gap percentage accurately in MongoDB', async () => {
    const maleRes = await Employee.aggregate([
      { $match: { gender: 'Male' } },
      { $group: { _id: null, avg: { $avg: '$base_salary_usd' } } }
    ]);

    const femaleRes = await Employee.aggregate([
      { $match: { gender: 'Female' } },
      { $group: { _id: null, avg: { $avg: '$base_salary_usd' } } }
    ]);

    const maleAvg = maleRes[0]?.avg || 0;
    const femaleAvg = femaleRes[0]?.avg || 0;

    expect(maleAvg).toBeGreaterThan(0);
    expect(femaleAvg).toBeGreaterThan(0);

    const gapPct = Math.round(((maleAvg - femaleAvg) / maleAvg) * 100 * 10) / 10;
    expect(gapPct).toBeGreaterThanOrEqual(-15);
    expect(gapPct).toBeLessThanOrEqual(25);
  });
});
