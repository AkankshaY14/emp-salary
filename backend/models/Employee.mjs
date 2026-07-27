import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  email: { type: String, required: true },
  gender: { type: String, required: true, index: true },
  country: { type: String, required: true, index: true },
  currency: { type: String, required: true },
  department: { type: String, required: true, index: true },
  job_title: { type: String, required: true },
  job_level: { type: String, required: true, index: true },
  base_salary_local: { type: Number, required: true },
  exchange_rate_to_usd: { type: Number, required: true },
  base_salary_usd: { type: Number, required: true, index: true },
  bonus_percentage: { type: Number, required: true },
  equity_usd: { type: Number, required: true },
  compa_ratio: { type: Number, required: true, index: true },
  performance_rating: { type: Number, required: true, index: true },
  hire_date: { type: String, required: true }
});

employeeSchema.index({ country: 1, department: 1 });
employeeSchema.index({ department: 1, gender: 1 });
employeeSchema.index({ compa_ratio: 1, performance_rating: 1 });
employeeSchema.index({ last_name: 1, first_name: 1 });

export const Employee = mongoose.models.Employee || mongoose.model('Employee', employeeSchema);
