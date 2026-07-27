import express from 'express';
import { Employee } from '../models/Employee.mjs';

const router = express.Router();

router.get('/', async (req, res) => {
  const startTime = Date.now();
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(200, Math.max(10, parseInt(req.query.limit || '25', 10)));
    const search = req.query.search?.trim() || '';
    const country = req.query.country || '';
    const department = req.query.department || '';
    const gender = req.query.gender || '';
    const level = req.query.level || '';
    const minRating = req.query.minRating || '';
    const sortBy = req.query.sortBy || 'id';
    const sortOrder = req.query.sortOrder?.toUpperCase() === 'DESC' ? -1 : 1;

    const filter = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { first_name: searchRegex },
        { last_name: searchRegex },
        { email: searchRegex },
        { job_title: searchRegex }
      ];
    }

    if (country) filter.country = country;
    if (department) filter.department = department;
    if (gender) filter.gender = gender;
    if (level) filter.job_level = level;
    if (minRating) filter.performance_rating = { $gte: parseInt(minRating, 10) };

    const totalCount = await Employee.countDocuments(filter);
    const offset = (page - 1) * limit;

    const sortOption = {};
    const allowedSortCols = ['id', 'first_name', 'last_name', 'country', 'department', 'job_level', 'base_salary_usd', 'compa_ratio', 'performance_rating', 'hire_date'];
    const safeSortCol = allowedSortCols.includes(sortBy) ? sortBy : 'id';
    sortOption[safeSortCol] = sortOrder;

    const employees = await Employee.find(filter)
      .sort(sortOption)
      .skip(offset)
      .limit(limit)
      .lean();

    const queryTimeMs = Date.now() - startTime;

    res.json({
      data: employees,
      pagination: {
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        page,
        limit,
      },
      queryTimeMs,
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
