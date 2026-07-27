import React, { useState, useEffect } from 'react';
import { 
  Building2, Users, DollarSign, TrendingUp, AlertTriangle, 
  Search, Filter, ChevronLeft, ChevronRight, BarChart3, 
  HelpCircle, Sliders, ArrowUpRight, CheckCircle2, Globe, ShieldCheck, X, Database
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid, Cell 
} from 'recharts';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [activeTab, setActiveTab] = useState('analytics');
  
  // Stats state
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Directory state
  const [employees, setEmployees] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [queryTime, setQueryTime] = useState(0);
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('ASC');

  // Q&A State
  const [selectedQuestion, setSelectedQuestion] = useState('gender-gap-dept');
  const [customQuery, setCustomQuery] = useState('');
  const [qaResult, setQaResult] = useState(null);
  const [loadingQa, setLoadingQa] = useState(false);

  // Simulator State
  const [simDept, setSimDept] = useState('');
  const [simCountry, setSimCountry] = useState('');
  const [simPct, setSimPct] = useState(4.0);
  const [simResult, setSimResult] = useState(null);
  const [loadingSim, setLoadingSim] = useState(false);

  // Load executive stats from Express API
  useEffect(() => {
    fetch(`${API_BASE}/api/stats`)
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoadingStats(false);
      })
      .catch(err => console.error('Error loading stats:', err));
  }, []);

  // Fetch employees table from Express API
  const fetchEmployees = () => {
    setLoadingDirectory(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      search,
      country: countryFilter,
      department: deptFilter,
      gender: genderFilter,
      level: levelFilter,
      sortBy,
      sortOrder,
    });

    fetch(`${API_BASE}/api/employees?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        setEmployees(data.data || []);
        setTotalCount(data.pagination?.totalCount || 0);
        setTotalPages(data.pagination?.totalPages || 1);
        setQueryTime(data.queryTimeMs || 0);
        setLoadingDirectory(false);
      })
      .catch(err => {
        console.error('Error fetching employees:', err);
        setLoadingDirectory(false);
      });
  };

  useEffect(() => {
    if (activeTab === 'directory') {
      fetchEmployees();
    }
  }, [activeTab, page, limit, countryFilter, deptFilter, genderFilter, levelFilter, sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEmployees();
  };

  // Fetch Q&A answers
  const handleQaFetch = (qId, customText = '') => {
    setSelectedQuestion(qId);
    setLoadingQa(true);
    fetch(`${API_BASE}/api/qa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: qId, customQuery: customText })
    })
      .then(res => res.json())
      .then(data => {
        setQaResult(data);
        setLoadingQa(false);
      })
      .catch(err => {
        console.error(err);
        setLoadingQa(false);
      });
  };

  useEffect(() => {
    if (activeTab === 'qa' && !qaResult) {
      handleQaFetch('gender-gap-dept');
    }
  }, [activeTab]);

  // Run Simulator
  const handleSimulate = () => {
    setLoadingSim(true);
    fetch(`${API_BASE}/api/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ department: simDept, country: simCountry, increasePct: simPct })
    })
      .then(res => res.json())
      .then(data => {
        setSimResult(data.simulation);
        setLoadingSim(false);
      })
      .catch(err => {
        console.error(err);
        setLoadingSim(false);
      });
  };

  useEffect(() => {
    if (activeTab === 'simulator' && !simResult) {
      handleSimulate();
    }
  }, [activeTab]);

  const formatCurrency = (val, curr = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr,
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Navigation Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-tr from-emerald-600 to-sky-600 rounded-xl text-white shadow-lg shadow-emerald-500/20">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                ACME Compensation Manager
              </h1>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> React.js Frontend • Separate Express Backend (10k Docs)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full text-xs font-medium flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              Connected to MongoDB Backend API
            </div>
            <div className="text-right text-xs">
              <div className="font-semibold text-slate-200">HR Manager</div>
              <div className="text-slate-400">Global Compensation Lead</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 border-t border-slate-800/60 pt-1">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'analytics'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Analytics & Pay Parity
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'directory'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Users className="w-4 h-4" /> 10k Directory
          </button>
          <button
            onClick={() => setActiveTab('qa')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'qa'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> Strategic Q&A Insights
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'simulator'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Sliders className="w-4 h-4" /> Salary Increase Simulator
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        
        {/* Executive KPI Summary Banner */}
        {!loadingStats && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
              <div className="text-xs text-slate-400 font-medium">Total Annual Payroll (USD)</div>
              <div className="text-2xl font-bold text-white mt-1">
                {formatCurrency(stats.summary.totalPayrollUsd)}
              </div>
              <div className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Across 10,000 Employees
              </div>
            </div>

            <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
              <div className="text-xs text-slate-400 font-medium">Avg Base Salary (USD)</div>
              <div className="text-2xl font-bold text-white mt-1">
                {formatCurrency(stats.summary.avgBaseUsd)}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Avg Bonus: <span className="text-sky-400">{Math.round(stats.summary.avgBonusPct)}%</span>
              </div>
            </div>

            <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
              <div className="text-xs text-slate-400 font-medium">Overall Gender Pay Gap</div>
              <div className="text-2xl font-bold text-amber-400 mt-1">
                {stats.summary.genderPayGapPct}%
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Unadjusted (Male vs Female)
              </div>
            </div>

            <div className="glass-panel p-4 rounded-xl relative overflow-hidden">
              <div className="text-xs text-slate-400 font-medium">Median Compa-Ratio</div>
              <div className="text-2xl font-bold text-sky-400 mt-1">
                {Math.round(stats.summary.avgCompaRatio * 10) / 10}%
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Target Band: 80% - 120%
              </div>
            </div>

            <div className="glass-panel p-4 rounded-xl relative overflow-hidden border-rose-500/30 bg-rose-500/5">
              <div className="text-xs text-rose-400 font-medium flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Underpaid High Performers
              </div>
              <div className="text-2xl font-bold text-rose-300 mt-1">
                {stats.summary.highPerfUnderpaidCount}
              </div>
              <div className="text-xs text-rose-400/80 mt-1">
                Rating 4-5 & Compa &lt; 80%
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: ANALYTICS & EQUITY */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Department Salary & Pay Gap Chart */}
              <div className="glass-panel p-5 rounded-2xl">
                <h3 className="text-base font-semibold text-white mb-1 flex items-center justify-between">
                  Department Payroll & Gender Pay Gap (%)
                  <span className="text-xs font-normal text-slate-400">Total USD Spend</span>
                </h3>
                <p className="text-xs text-slate-400 mb-4">Average base salary comparison between male and female staff.</p>

                {!loadingStats && stats?.deptStats && (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.deptStats} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="department" stroke="#94a3b8" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                        <YAxis stroke="#94a3b8" tickFormatter={(v) => `$${v/1000}k`} tick={{ fontSize: 11 }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px' }} 
                          formatter={(value) => formatCurrency(Number(value))}
                        />
                        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                        <Bar dataKey="maleAvgSalary" name="Male Avg USD" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="femaleAvgSalary" name="Female Avg USD" fill="#ec4899" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Country Payroll Distribution */}
              <div className="glass-panel p-5 rounded-2xl">
                <h3 className="text-base font-semibold text-white mb-1 flex items-center justify-between">
                  Global Country Compensation Summary
                  <span className="text-xs font-normal text-slate-400">8 Countries</span>
                </h3>
                <p className="text-xs text-slate-400 mb-4">Total annual payroll allocation normalized to USD.</p>

                {!loadingStats && stats?.countryStats && (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.countryStats} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="country" stroke="#94a3b8" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                        <YAxis stroke="#94a3b8" tickFormatter={(v) => `$${v/1000000}M`} tick={{ fontSize: 11 }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px' }} 
                          formatter={(value) => formatCurrency(Number(value))}
                        />
                        <Bar dataKey="totalPayrollUsd" name="Total Payroll (USD)" fill="#10b981" radius={[4, 4, 0, 0]}>
                          {stats.countryStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#34d399' : '#10b981'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Compa-Ratio Distribution Cards */}
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-base font-semibold text-white mb-2">Compa-Ratio Band Distribution</h3>
              <p className="text-xs text-slate-400 mb-4">Compa-ratio measures employee salary against job level market midpoint.</p>

              {!loadingStats && stats?.compaDistribution && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                    <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Underpaid (&lt; 80% Compa)</div>
                    <div className="text-3xl font-extrabold text-amber-300 mt-2">
                      {stats.compaDistribution.underpaidCount.toLocaleString()} <span className="text-sm font-normal text-amber-400/80">employees</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">At-risk of attrition or below market equity standard.</p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <div className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">Competitive Band (80% - 120%)</div>
                    <div className="text-3xl font-extrabold text-emerald-300 mt-2">
                      {stats.compaDistribution.targetCount.toLocaleString()} <span className="text-sm font-normal text-emerald-400/80">employees</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Optimal compensation alignment with market benchmarks.</p>
                  </div>

                  <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                    <div className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Premium Band (&gt; 120% Compa)</div>
                    <div className="text-3xl font-extrabold text-indigo-300 mt-2">
                      {stats.compaDistribution.premiumCount.toLocaleString()} <span className="text-sm font-normal text-indigo-400/80">employees</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Top tier earners or specialized market skills.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: 10,000 EMPLOYEE DIRECTORY */}
        {activeTab === 'directory' && (
          <div className="space-y-4">
            
            {/* Search & Filters Controls */}
            <div className="glass-panel p-4 rounded-2xl space-y-3">
              <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search 10,000 employees by name, email, or job title..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm focus:outline-none focus:border-emerald-500 text-slate-100 placeholder-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-all"
                >
                  Search
                </button>
              </form>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                <select
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200"
                >
                  <option value="">All Countries (8)</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Germany">Germany</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                  <option value="Japan">Japan</option>
                  <option value="India">India</option>
                  <option value="Brazil">Brazil</option>
                </select>

                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200"
                >
                  <option value="">All Departments (6)</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Product">Product</option>
                  <option value="Sales">Sales</option>
                  <option value="Marketing">Marketing</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                </select>

                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200"
                >
                  <option value="">All Genders</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-Binary">Non-Binary</option>
                </select>

                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200"
                >
                  <option value="">All Job Levels</option>
                  <option value="Junior">Junior</option>
                  <option value="Mid">Mid</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead</option>
                  <option value="Director">Director</option>
                  <option value="VP">VP</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200"
                >
                  <option value="id">Sort by ID</option>
                  <option value="base_salary_usd">Sort by Salary (USD)</option>
                  <option value="compa_ratio">Sort by Compa-Ratio</option>
                  <option value="performance_rating">Sort by Rating</option>
                  <option value="last_name">Sort by Last Name</option>
                </select>
              </div>
            </div>

            {/* Results Count & Query Speed Meta */}
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <div>
                Showing <span className="font-semibold text-slate-200">{totalCount.toLocaleString()}</span> employees in MongoDB
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20">
                  MongoDB Query Execution: {queryTime}ms
                </span>
              </div>
            </div>

            {/* Employees Data Table */}
            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3">Employee ID</th>
                      <th className="p-3">Name</th>
                      <th className="p-3">Role & Dept</th>
                      <th className="p-3">Location</th>
                      <th className="p-3">Base Salary (USD)</th>
                      <th className="p-3">Local Base</th>
                      <th className="p-3">Compa-Ratio</th>
                      <th className="p-3">Perf Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {loadingDirectory ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400 animate-pulse">
                          Querying Express MongoDB API...
                        </td>
                      </tr>
                    ) : employees.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400">
                          No employee records match the filter.
                        </td>
                      </tr>
                    ) : (
                      employees.map((emp) => (
                        <tr 
                          key={emp.id} 
                          onClick={() => setSelectedEmp(emp)}
                          className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                        >
                          <td className="p-3 font-mono text-slate-400">{emp.id}</td>
                          <td className="p-3">
                            <div className="font-semibold text-slate-100">{emp.first_name} {emp.last_name}</div>
                            <div className="text-[11px] text-slate-400">{emp.email}</div>
                          </td>
                          <td className="p-3">
                            <div className="text-slate-200">{emp.job_title}</div>
                            <span className="inline-block px-1.5 py-0.5 text-[10px] bg-slate-800 rounded text-slate-400 mt-0.5">
                              {emp.department}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="text-slate-200">{emp.country}</div>
                            <div className="text-[10px] text-slate-400">{emp.currency}</div>
                          </td>
                          <td className="p-3 font-semibold text-emerald-400">
                            {formatCurrency(emp.base_salary_usd)}
                          </td>
                          <td className="p-3 text-slate-300">
                            {new Intl.NumberFormat('en-US', { style: 'currency', currency: emp.currency, maximumFractionDigits: 0 }).format(emp.base_salary_local)}
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              emp.compa_ratio < 80 
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
                                : emp.compa_ratio > 120 
                                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30' 
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            }`}>
                              {emp.compa_ratio}%
                            </span>
                          </td>
                          <td className="p-3">
                            <span className="font-bold text-amber-300">★ {emp.performance_rating}/5</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="p-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Rows per page:</span>
                  <select
                    value={limit}
                    onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                    className="bg-slate-800 text-xs text-slate-200 rounded p-1 border border-slate-700"
                  >
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage(p => p - 1)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-slate-300 font-medium px-2">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => p + 1)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STRATEGIC HR Q&A INSIGHTS */}
        {activeTab === 'qa' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-400" /> HR Compensation Q&A & Insight Generator
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Select a strategic compensation question or input a custom search query to inspect real-time metrics across 10,000 MongoDB employee documents.
              </p>

              {/* Pre-packaged Questions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
                <button
                  onClick={() => handleQaFetch('gender-gap-dept')}
                  className={`p-3 rounded-xl text-left border text-xs transition-all ${
                    selectedQuestion === 'gender-gap-dept'
                      ? 'bg-emerald-500/20 border-emerald-500 text-white font-medium'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold mb-1 text-emerald-400">Gender Gap by Dept</div>
                  Compare male vs female salaries across all departments.
                </button>

                <button
                  onClick={() => handleQaFetch('underpaid-top-performers')}
                  className={`p-3 rounded-xl text-left border text-xs transition-all ${
                    selectedQuestion === 'underpaid-top-performers'
                      ? 'bg-emerald-500/20 border-emerald-500 text-white font-medium'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold mb-1 text-amber-400">Underpaid Top Performers</div>
                  Identify high performers (Rating 4-5) with &lt;80% compa-ratio.
                </button>

                <button
                  onClick={() => handleQaFetch('eng-india-vs-us')}
                  className={`p-3 rounded-xl text-left border text-xs transition-all ${
                    selectedQuestion === 'eng-india-vs-us'
                      ? 'bg-emerald-500/20 border-emerald-500 text-white font-medium'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold mb-1 text-sky-400">Engineering: India vs US</div>
                  Benchmark engineering pay between India and US hubs.
                </button>

                <button
                  onClick={() => handleQaFetch('bonus-commitment-country')}
                  className={`p-3 rounded-xl text-left border text-xs transition-all ${
                    selectedQuestion === 'bonus-commitment-country'
                      ? 'bg-emerald-500/20 border-emerald-500 text-white font-medium'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold mb-1 text-indigo-400">Bonus Spend by Country</div>
                  Analyze total annual bonus commitment per country.
                </button>

                <button
                  onClick={() => handleQaFetch('level-distribution')}
                  className={`p-3 rounded-xl text-left border text-xs transition-all ${
                    selectedQuestion === 'level-distribution'
                      ? 'bg-emerald-500/20 border-emerald-500 text-white font-medium'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="font-semibold mb-1 text-purple-400">Level Comp Bands</div>
                  View compensation progression from Junior to VP.
                </button>
              </div>

              {/* Q&A Answer View Panel */}
              {loadingQa ? (
                <div className="p-12 text-center text-slate-400 animate-pulse">
                  Querying Express MongoDB API...
                </div>
              ) : qaResult ? (
                <div className="space-y-4 border-t border-slate-800 pt-4">
                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    <h4 className="text-base font-bold text-emerald-400">{qaResult.answerTitle}</h4>
                    <p className="text-xs text-slate-300 mt-1">{qaResult.answerSummary}</p>
                  </div>

                  {qaResult.chartType === 'bar' && (
                    <div className="h-72 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={qaResult.dataPoints} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                          <XAxis dataKey={Object.keys(qaResult.dataPoints[0] || {})[0]} stroke="#94a3b8" tick={{ fontSize: 11 }} />
                          <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
                          <Bar dataKey={Object.keys(qaResult.dataPoints[0] || {})[1]} fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {qaResult.chartType === 'cards' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {qaResult.dataPoints.map((dp, idx) => (
                        <div key={idx} className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                          <div className="text-sm font-bold text-emerald-400">{dp.country} Engineering</div>
                          <div className="text-xs text-slate-400">Headcount: <span className="text-slate-200 font-semibold">{dp.count}</span></div>
                          <div className="text-xs text-slate-400">Avg Base (USD): <span className="text-emerald-400 font-bold">{formatCurrency(dp.avgSalaryUsd)}</span></div>
                          <div className="text-xs text-slate-400">Avg Base (Local): <span className="text-slate-200 font-semibold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: dp.currency }).format(dp.avgSalaryLocal)}</span></div>
                          <div className="text-xs text-slate-400">Avg Compa-Ratio: <span className="text-sky-300 font-semibold">{dp.avgCompaRatio}%</span></div>
                        </div>
                      ))}
                    </div>
                  )}

                  {qaResult.chartType === 'table' && (
                    <div className="overflow-x-auto border border-slate-800 rounded-xl">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-900 text-slate-400 uppercase">
                          <tr>
                            <th className="p-3">ID & Name</th>
                            <th className="p-3">Role & Dept</th>
                            <th className="p-3">Country</th>
                            <th className="p-3">Salary (USD)</th>
                            <th className="p-3">Compa-Ratio</th>
                            <th className="p-3">Rating</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {qaResult.dataPoints.map((row) => (
                            <tr key={row.id} className="hover:bg-slate-800/40">
                              <td className="p-3">
                                <div className="font-semibold text-slate-100">{row.name}</div>
                                <div className="text-[10px] text-slate-400">{row.id}</div>
                              </td>
                              <td className="p-3">
                                <div className="text-slate-200">{row.job_title}</div>
                                <div className="text-[10px] text-slate-400">{row.department}</div>
                              </td>
                              <td className="p-3">{row.country}</td>
                              <td className="p-3 font-semibold text-emerald-400">{formatCurrency(row.base_salary_usd)}</td>
                              <td className="p-3">
                                <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full font-bold">
                                  {row.compa_ratio}%
                                </span>
                              </td>
                              <td className="p-3 font-bold text-amber-300">★ {row.performance_rating}/5</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* TAB 4: SALARY INCREASE SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-400" /> Merit Increase & Budget Simulator
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Model financial impact and pay parity shifts before committing salary reviews. Select target criteria and adjust the increase slider.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Department</label>
                  <select
                    value={simDept}
                    onChange={(e) => setSimDept(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-100"
                  >
                    <option value="">All Departments</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Product">Product</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Country</label>
                  <select
                    value={simCountry}
                    onChange={(e) => setSimCountry(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-100"
                  >
                    <option value="">All Countries</option>
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Germany">Germany</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Japan">Japan</option>
                    <option value="India">India</option>
                    <option value="Brazil">Brazil</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-300">Proposed Salary Increase %</label>
                    <span className="text-xs font-bold text-emerald-400">{simPct}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    step="0.5"
                    value={simPct}
                    onChange={(e) => setSimPct(parseFloat(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end mb-6">
                <button
                  onClick={handleSimulate}
                  disabled={loadingSim}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/20"
                >
                  {loadingSim ? 'Calculating...' : 'Run Budget Simulation'}
                </button>
              </div>

              {/* Simulation Results Output */}
              {simResult && (
                <div className="border-t border-slate-800 pt-6 space-y-4">
                  <h4 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Simulation Output Results</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <div className="text-xs text-slate-400 font-medium">Impacted Employees</div>
                      <div className="text-2xl font-bold text-slate-100 mt-1">
                        {simResult.impactedEmployees.toLocaleString()}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-900 border border-emerald-500/30 rounded-xl bg-emerald-500/5">
                      <div className="text-xs text-emerald-400 font-medium">Additional Annual Cost</div>
                      <div className="text-2xl font-bold text-emerald-300 mt-1">
                        +{formatCurrency(simResult.additionalCostUsd)}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <div className="text-xs text-slate-400 font-medium">New Target Avg Salary</div>
                      <div className="text-2xl font-bold text-sky-400 mt-1">
                        {formatCurrency(simResult.projectedAvgSalary)}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Previous: {formatCurrency(simResult.baselineAvgSalary)}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <div className="text-xs text-slate-400 font-medium">Projected Compa-Ratio</div>
                      <div className="text-2xl font-bold text-indigo-400 mt-1">
                        {simResult.projectedCompaRatio}%
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Previous: {simResult.baselineCompaRatio}%
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Employee Detail Drawer Modal */}
      {selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setSelectedEmp(null)}
              className="absolute top-4 right-4 p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{selectedEmp.first_name} {selectedEmp.last_name}</h3>
                <p className="text-xs text-slate-400">{selectedEmp.job_title} • {selectedEmp.department}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-500 block">Employee ID</span>
                <span className="font-mono text-slate-200">{selectedEmp.id}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Gender</span>
                <span className="text-slate-200">{selectedEmp.gender}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Country</span>
                <span className="text-slate-200">{selectedEmp.country}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Hire Date</span>
                <span className="text-slate-200">{selectedEmp.hire_date}</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-800 pt-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Total Rewards Breakdown</h4>
              <div className="flex justify-between text-xs py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Base Salary (USD Equivalent)</span>
                <span className="font-bold text-emerald-400">{formatCurrency(selectedEmp.base_salary_usd)}</span>
              </div>
              <div className="flex justify-between text-xs py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Base Salary ({selectedEmp.currency})</span>
                <span className="font-semibold text-slate-200">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: selectedEmp.currency }).format(selectedEmp.base_salary_local)}
                </span>
              </div>
              <div className="flex justify-between text-xs py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Annual Bonus Target</span>
                <span className="font-semibold text-sky-400">{selectedEmp.bonus_percentage}%</span>
              </div>
              <div className="flex justify-between text-xs py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Equity Grant (USD)</span>
                <span className="font-semibold text-indigo-400">{formatCurrency(selectedEmp.equity_usd)}</span>
              </div>
              <div className="flex justify-between text-xs py-1.5">
                <span className="text-slate-400">Compa-Ratio Band</span>
                <span className="font-bold text-amber-400">{selectedEmp.compa_ratio}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
