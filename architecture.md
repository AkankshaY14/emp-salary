# ACME Org - System Architecture & Engineering Specifications

## 1. System Overview

The ACME Salary Management System is built as a high-performance full-stack web application with a **React.js + Tailwind CSS** frontend, a **Node.js + Express.js** REST API backend, and a **MongoDB** database engine managing **10,000 employee documents**.

```mermaid
graph TD
    Client[React.js + Tailwind CSS Single Page App (Port 3000)] <--> API[Node.js + Express.js REST API (Port 5050)]
    API <--> Aggregation[MongoDB Aggregation Pipeline Engine]
    Aggregation <--> DB[(MongoDB Collection - 10,000 Documents)]
    DB <--- Seed[MongoDB 10k Document Seeding Engine]
```

---

## 2. Directory & Component Layout

```text
salary/
├── frontend/             # Standalone React.js (Vite) + Tailwind CSS UI
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx       # Main Dashboard UI & Tab Views
│       ├── main.jsx      # React App Entry Point
│       └── index.css     # Tailwind CSS & Glassmorphism Styling
├── backend/              # Standalone Node.js + Express.js + MongoDB API
│   ├── package.json
│   ├── server.mjs        # Express REST API Server
│   ├── db.mjs            # Mongoose / MongoMemoryServer Connection
│   ├── models/
│   │   └── Employee.mjs  # Mongoose Employee Schema & Indexing
│   ├── routes/
│   │   ├── employees.mjs # 10k Search & Pagination Endpoint
│   │   ├── stats.mjs     # Executive Aggregations ($facet)
│   │   ├── qa.mjs        # Strategic HR Q&A Query Engine
│   │   └── simulate.mjs  # Merit Increase Calculator
│   ├── scripts/
│   │   └── seed-mongo.mjs # 10k Document Bulk Seeder
│   └── tests/
│       └── compensation.test.ts # Vitest Test Suite
├── requirements.md
├── architecture.md
├── tradeoffs.md
└── ai_prompts.md
```

---

## 3. MongoDB Schema & Indexing Strategy

### Mongoose Document Schema (`Employee`)
```javascript
const EmployeeSchema = new Schema({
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
```

### Established Compound Indexes
- `{ country: 1, department: 1 }`
- `{ department: 1, gender: 1 }`
- `{ compa_ratio: 1, performance_rating: 1 }`
- `{ last_name: 1, first_name: 1 }`
