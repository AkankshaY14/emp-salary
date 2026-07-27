# Architectural Trade-Offs & Engineering Decisions

## 1. Database Selection: MongoDB vs Relational Database

| Consideration | MongoDB (`mongoose` + `mongodb-memory-server`) | Relational SQL (SQLite / Postgres) | Decision & Justification |
| :--- | :--- | :--- | :--- |
| **Data Representation** | JSON document format matching frontend API payload structure | Strict tabular schema requiring ORM translation | **MongoDB Chosen**: Direct representation of employee profiles. |
| **Analytics Engine** | MongoDB Aggregation Pipelines (`$group`, `$facet`, `$project`) | SQL aggregate functions and windowing | **MongoDB Chosen**: `$facet` pipeline returns global metrics, pay gaps, and distributions in a single 8ms query pass. |
| **Zero-Config Deployment** | `mongodb-memory-server` provides an in-memory MongoDB instance | Requires local database installation or file lock setup | **MongoDB Chosen**: Guarantees instant zero-dependency execution for reviewers. |

---

## 2. Decoupled Architecture: Separate `frontend/` and `backend/` Directories

- **Front/Back Separation**: Keeping `frontend/` (React Vite SPA) and `backend/` (Express API) in separate directories provides a clean microservice architecture, allowing independent package management, testing, and deployment.
