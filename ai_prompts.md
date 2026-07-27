# AI Engineering Journal & Prompt Documentation

## Overview
This document records the strategic prompt workflows, architectural queries, and engineering prompts used with agentic AI tools during the development of the ACME Employee Salary Management System.

---

## 1. Product Requirements & Framing Prompt Workflow

### Prompt Strategy: Requirements & Persona Framing
```text
Role: Senior HR Tech Product Manager
Task: Frame a 1-page requirements document for building employee salary management software for an enterprise with 10,000 employees across 8 countries.
Persona: HR Manager / CPO at ACME Org.
Key Constraints: Must address multi-currency compensation, pay equity/parity, compa-ratio distribution, and executive Q&A. Clearly articulate out-of-scope decisions with rationales.
```
**Outcome**: Formulated `requirements.md` prioritizing high-level executive metrics, pay equity analytics, sub-10ms employee search, and strategic scenario simulation.

---

## 2. Technical Architecture & Database Design Prompt Workflow

### Prompt Strategy: High-Performance Database Schema
```text
Role: Lead MongoDB Solutions Architect
Task: Design MongoDB Mongoose schema and aggregation pipelines for 10,000 global employee records.
Requirements:
1. Support multi-currency salaries with normalized USD equivalents.
2. Fast multi-column filtering by Department, Country, Gender, Job Level, and Performance Rating.
3. Sub-15ms query execution time.
4. Mongoose compound indexes on high-cardinality fields.
```
**Outcome**: Implemented `backend/models/Employee.mjs` with compound indexes and a single `$facet` aggregation pipeline executing in 8ms.
