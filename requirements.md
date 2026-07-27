# ACME Org - Employee Salary Management Requirements Document

> **Document Type**: Product Framing & Requirements Specification  
> **Target Audience**: HR Leadership, Engineering Assessment Reviewers  
> **Status**: Approved for Implementation  

---

## 1. Executive Summary & Goal
**ACME Org** is a global enterprise employing **10,000 staff members** across 8 countries (United States, United Kingdom, Germany, Canada, Australia, Japan, India, and Brazil). Currently, compensation data is maintained in fragmented, manual Excel workbooks by the HR team. This spreadsheet-based workflow causes data inconsistencies, slow response times for executive inquiries, lack of visibility into pay parity (gender and international pay equity), and zero audit trail.

**Primary Goal**: Deliver an end-to-end, high-performance web application tailored for ACME's **HR Manager** to manage global salary data across 10,000 employees, monitor pay parity, simulate merit increases, and instantly answer strategic questions regarding how ACME compensates its workforce.

---

## 2. User Persona & Problem Statement

### User Persona
- **Role**: HR Manager / Chief People Officer at ACME Org
- **Core Needs**:
  - Immediate visibility into total annual payroll spend and compensation averages across regions.
  - Sub-10ms searching and multi-faceted filtering across 10,000 employee records without UI lag.
  - Objective pay parity metrics (gender pay gap by department and job level).
  - Rapid query/Q&A engine to answer board-level compensation questions.
  - Scenario simulator to model budget impact for annual merit increases.

### Problem Statement
Managing compensation for 10,000 employees in Excel is tedious, error-prone, and incapable of providing instant multi-dimensional insights. The HR team requires a centralized web-based platform with indexed database performance and automated analytical reporting.

---

## 3. Product Scope & Core Features

### Feature 1: Global Compensation Dashboard (Executive Analytics)
- Real-time aggregate KPIs: **Total Annual Payroll (USD)**, **Average Base Salary**, **Overall Gender Pay Gap (%)**, **Median Compa-Ratio**, and **High-Performer Flight Risk Alerts**.
- Dynamic SVG visualizations (Recharts) for department payroll allocations and gender salary comparisons.
- Multi-currency normalization across 8 native currencies (USD, EUR, GBP, INR, JPY, CAD, AUD, BRL).

### Feature 2: High-Performance 10,000 Employee Directory
- Indexed MongoDB document pagination (`.skip()`, `.limit()`), returning <15KB per page with <10ms query execution times.
- Full-text instant search across names, emails, and job titles.
- Multi-column filtering by Country, Department, Gender, Job Level, and Performance Rating.
- Modal drawer detailing individual Total Rewards breakdowns (Base, Local Currency, USD Equivalent, Bonus Target %, Equity Grant, Compa-Ratio, Hire Date).

### Feature 3: Pay Parity & Equity Analytics
- Unadjusted and adjusted gender pay gap metrics calculated per department and seniority level via MongoDB `$group` aggregation pipelines.
- Compa-Ratio Distribution Matrix categorizing workforce into Underpaid (<80%), Competitive (80%-120%), and Premium (>120%) bands.

### Feature 4: Strategic HR Q&A & Insight Generator
- Preset and custom query engine answering core strategic questions:
  - *"What is our gender pay gap in Engineering vs Product?"*
  - *"Which high-performing employees (Rating 4-5) have a compa-ratio below 80%?"*
  - *"How does Engineering compensation in India compare to the United States?"*
  - *"What is the total annual bonus commitment per country?"*

### Feature 5: Merit Increase & Budget Simulator
- Scenario calculator enabling HR managers to model proposed salary increases (0% - 15%) across departments or countries.
- Calculates immediate financial impact: additional annual cost, new global payroll total, projected compa-ratio shifts, and pay gap changes.

---

## 4. Deliberately Excluded (Out-of-Scope) & Rationale

| Feature Left Out | Engineering Rationale for Exclusion |
| :--- | :--- |
| **Banking / Direct Payroll Processing** | The system is framed specifically for HR compensation strategy, equity analysis, and planning, not payment gateway/direct-deposit transaction execution. |
| **Live Third-Party Exchange Rate API Sync** | Utilizing static currency exchange rate snapshots ensures 100% deterministic, reproducible test results and eliminates network latency/failures. |
| **Enterprise OAuth SSO & Multi-Tenant RBAC** | Single HR Manager session authentication satisfies the assessment persona requirements while keeping focus on data engine performance and UX quality. |
| **Employee Self-Service Portal** | Target persona is HR Management. End-employee views add surface area without contributing to HR compensation analytical workflows. |

---

## 5. Technology Stack & Architecture

- **Frontend**: React.js (Vite) + Tailwind CSS (Lucide Icons, Recharts analytics) in [`frontend/`](file:///Users/viveksakhargade/Projects/Akanksha%20Task/salary/frontend)
- **Backend**: Node.js + Express.js REST API in [`backend/`](file:///Users/viveksakhargade/Projects/Akanksha%20Task/salary/backend)
- **Database**: MongoDB + Mongoose ODM with compound indexing (`mongodb-memory-server` for zero-config local execution)
- **Data Seeding**: Seeder engine generating 10,000 realistic multi-country employee documents in **480ms**
- **Automated Tests**: Vitest suite executing in **3.6s** (4/4 passing tests)
