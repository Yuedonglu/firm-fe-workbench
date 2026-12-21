# The firm | Financial Engineering Work Tracker

**Purpose:** A living, personal work inventory for a hybrid Financial Engineering / Quant Technology Lead role. Capture what I know, what I am learning, work I may contribute to, questions, dependencies, and handovers. This is **not** a confirmed project scope or a tracker of teammates' assigned deliverables.

**Last drafted:** December 19, 2026  
**Planning horizon:** December 2026 onboarding, then ongoing updates into 2027  
**Primary tracker:** Microsoft Planner (Basic plan)  
**Detailed notes:** OneNote or Confluence; link notes to Planner tasks  
**Code and tests:** VS Code + Git repository

## How to use this tracker

- Create the six sections below as **Planner buckets**. Buckets describe workstreams, not status.
- Add tasks gradually as real conversations and work reveal more detail. Do not invent owners or deadlines.
- Use task progress for **Not started / In progress / Completed** and priority for urgency.
- Put detailed discussion notes, model logic, and decisions in OneNote/Confluence; paste links into Planner.
- Distinguish **Observed / Learning / Proposed / Assigned** in each task description.
- Record blockers and next actions, but do not assign work to teammates until responsibilities are confirmed.
- Review this inventory weekly, archive outdated items, and separate personal learning from production commitments.

### Reusable Planner task format

```text
Title: [Specific action or question]
Type: Observed | Learning | Proposed | Assigned
Why it matters:
What I know so far:
Questions / missing information:
Next action:
Owner (only if confirmed):
Dependency / blocker:
Target date (only if known):
Evidence / link: [OneNote, Confluence, repo, ticket, document]
Done when: [Concrete outcome]
```

---

## 1. Onboarding & Knowledge Transfer

**Goal:** Understand the people, systems, data flow, model ownership, and expectations before proposing changes.

### Starter Planner tasks
- [ ] Map the end-to-end mortgage/loan modeling workflow: inputs → assumptions → cash flows → scenarios → risk outputs → downstream consumers.
- [ ] Identify key modeler, engineer, data, risk, and business interfaces; document **known** responsibilities without assigning tasks.
- [ ] Clarify my own deliverables, decision rights, and acceptance criteria with relevant stakeholders (including Akshay where applicable).
- [ ] Inventory major applications, repositories, databases, environments, and documentation locations I am authorized to access.
- [ ] Capture glossary and open questions: UPB, CPR/SMM, CDR, severity, recovery lag, WAL, PV, OAD/DV01, scenario IDs.

**Skills/tools to explore:** Planner, OneNote/Confluence, SharePoint, Git repository navigation, SQL Server Management Studio (SSMS), architecture diagrams.

**Useful output:** One-page system/workflow map, stakeholder/ownership notes, glossary, prioritized question log.

---

## 2. Mortgage Modeling

**Goal:** Understand and eventually contribute to reliable loan-level cash flow projections and portfolio risk analytics.

### Starter Planner tasks
- [ ] Understand existing loan inputs: UPB, coupon, maturity, payment schedule, delinquency/default status, product type.
- [ ] Document calculation order and conventions for scheduled principal, interest, prepayments, defaults, losses, recoveries, and ending balance.
- [ ] Understand how prepayment/default assumptions respond to interest rates, macroeconomic paths, and borrower characteristics.
- [ ] Trace scenario definitions through projected monthly cash flows and risk profiles; identify which metrics are produced and consumed.
- [ ] Learn model validation/reconciliation expectations, reference runs, tolerances, and known limitations.
- [ ] Build a **synthetic-data practice model**, separate from proprietary production models.

**Skills/tools to explore:** Python, pandas, NumPy, Jupyter/VS Code, SQL, Plotly; mortgage analytics (CPR/SMM, CDR, severity, WAL, discounted cash flow, duration/DV01).

**Practice exercise:** Model a hypothetical 30-year fixed-rate loan, compare 0%, 8%, and 20% CPR, add a default/recovery assumption, and reconcile monthly balances. Use explicit timing conventions.

**Useful output:** Model-input/output dictionary, calculation-flow notes, small tested cash flow example, list of validation questions.

---

## 3. Engineering & Modernization

**Goal:** Understand legacy modeling code and help make calculations modular, testable, scalable, and accessible through APIs without unintentionally changing financial logic.

### Starter Planner tasks
- [ ] Review the structure and dependencies of existing modeling code, where access is approved.
- [ ] Identify data ingestion, calculation engine, scenario runner, risk aggregation, and output interfaces.
- [ ] Document modernization candidates: hardcoded assumptions, duplicated logic, slow loops, weak tests, brittle file paths, unclear interfaces.
- [ ] Learn Git branches, commits, pull requests, code review, and safe refactoring practices.
- [ ] Add or study unit/regression tests for cash flow invariants and approved reference outputs.
- [ ] Explore API calls and contracts: authentication, JSON schemas, pagination, timeouts, retries, errors, versioning.
- [ ] Understand how thousands of scenarios are executed, batched, monitored, and reproduced.
- [ ] Benchmark before optimizing; compare correctness, runtime, memory, and numerical tolerance.

**Skills/tools to explore:** VS Code, Python, Git, pytest, Pydantic, httpx/requests, FastAPI, SQL, NumPy, Numba, cProfile; later Dask/Ray if the workload justifies distributed processing.

**Practice exercise:** Refactor a small synthetic loan model into `inputs.py`, `cashflows.py`, `scenarios.py`, `risk.py`, and `tests/`; expose a local FastAPI endpoint and benchmark 10, 100, then 1,000 scenarios.

**Key safeguard:** Establish approved baseline results and model-owner review before changing production financial logic. Do not treat speed improvements as success without reconciliation.

**Useful output:** Code/dependency map, API contract notes, regression test results, runtime benchmark, modernization backlog.

---

## 4. Coordination & Follow-ups

**Goal:** Convert discussions among modelers, engineers, and risk users into visible questions, decisions, dependencies, and next steps.

### Starter Planner tasks
- [ ] Capture discussions on modeling methodology, engineering design, deliverables, and acceptance criteria.
- [ ] Maintain an open-questions list and follow up on unclear assumptions or interfaces.
- [ ] Track dependencies such as methodology sign-off before refactoring or test data availability before validation.
- [ ] Note blockers and impacts on downstream tasks without implying unconfirmed ownership.
- [ ] Prepare concise weekly discussion points: progress, risks, decisions needed, next actions.

**Skills/tools to explore:** Planner Board/Grid views, Teams, Outlook, OneNote/Confluence, Jira terminology (epic, story, bug, acceptance criteria).

**Example blocker:** The order of scheduled principal, prepayment, and default application is not confirmed. Record the question, affected calculations/tests, decision owner if known, and next follow-up.

**Useful output:** Action log, dependency/blocker register, decision log, short stakeholder updates.

---

## 5. Documentation & Handover

**Goal:** Preserve technical knowledge so model logic, code behavior, and operational responsibilities can be understood and reproduced.

### Starter Planner tasks
- [ ] Create reusable meeting notes and decision-log templates.
- [ ] Draft a model specification template: purpose, inputs, assumptions, formulas, timing conventions, outputs, limitations.
- [ ] Document code walkthroughs: modules, dependencies, configuration, interfaces, tests, and known issues.
- [ ] Capture API contracts and sample request/response payloads with synthetic or approved data.
- [ ] Draft a handover/runbook outline: setup, execution, monitoring, failure handling, validation, support contacts.
- [ ] Link documentation back to relevant Planner tasks and code changes.

**Skills/tools to explore:** Markdown, OneNote, Confluence, SharePoint, Git README files, OpenAPI/FastAPI docs, Mermaid diagrams where supported.

**Useful output:** Searchable meeting notes, model specification, architecture notes, API documentation, runbook, handover checklist.

### Meeting note template

```text
Topic / date:
Participants:
Context / objective:
What was explained:
Modeling assumptions / technical decisions:
Open questions:
Actions (owner only if confirmed, due date only if known):
Dependencies / risks:
Links / evidence:
```

---

## 6. Monitoring & Reporting

**Goal:** See what is moving, what is blocked, and whether modernization improves model quality and delivery.

### Starter Planner tasks
- [ ] Review active tasks and unanswered questions weekly.
- [ ] Track milestones and deliverables only after they are confirmed.
- [ ] Track validation status: baseline available, test coverage, reconciliation, approval.
- [ ] Understand operational metrics for scenario runs: success/failure, runtime, throughput, memory, and reproducibility.
- [ ] Learn risk-output checks: cash flow totals, PV/WAL, scenario sensitivity, outliers, missing inputs.
- [ ] Write a short weekly status summary with completed work, in-progress work, blockers, decisions needed, and next steps.

**Skills/tools to explore:** Planner Charts/Board, Excel, SQL, Python logging, Plotly/Power BI, pytest reports, application monitoring available internally.

**Useful output:** Weekly status note, validation checklist, scenario performance benchmark, risk-output review notes.

---

## Skill development priorities

| Priority | Skill | Tools / concepts | Practical evidence of progress |
|---|---|---|---|
| P0 | Work capture and follow-through | Planner, OneNote/Confluence | Clear task descriptions, decisions, blockers, and next actions |
| P0 | Python for loan cash flows | Python, pandas, NumPy | Reconciled synthetic loan cash flow model |
| P0 | Code safety and modernization | Git, pytest, VS Code | Modular code and passing regression tests |
| P1 | SQL and data lineage | SSMS/SQL, schemas, joins | Trace a loan input to an output |
| P1 | API integration | httpx, JSON, Pydantic, FastAPI | Call and expose a local model endpoint |
| P1 | Scenario scaling | NumPy, cProfile, Numba | Correctness and runtime benchmark at 1,000 scenarios |
| P1 | Model/risk interpretation | CPR, CDR, WAL, PV, DV01/OAD | Explain assumptions and risk movements |
| P2 | Reporting and visualization | Plotly, Power BI | Cash flow and scenario comparison dashboard |
| P2 | Distributed execution | Dask/Ray, job queues | Understand when parallelism is warranted |

## December 19–31: Light-touch preparation plan

This is **personal practice**, not a commitment to deliver production changes. Allow roughly 1–2 hours per available day; prioritize actual onboarding needs over the schedule.

| Dates | Focus | Small deliverable |
|---|---|---|
| Dec 19–21 | Set up six Planner buckets; capture known workstreams and questions | Living work inventory + first meeting-note template |
| Dec 22–24 | Review loan cash flow concepts; write a synthetic amortization/prepayment example | Python cash flow notebook/script + assumptions notes |
| Dec 25–27 | Add tests, scenarios, and basic performance measurement | Regression checks + 100–1,000 scenario benchmark |
| Dec 28–29 | Practice an API request and basic SQL queries | Local API demo + data-flow notes |
| Dec 30–31 | Review knowledge gaps, documentation, and next steps | One-page status/handover summary + January backlog |

## Weekly review questions

1. What did I learn about the firm's actual workflow this week?
2. Which items are confirmed assignments versus observations or ideas?
3. Which assumptions, owners, or interfaces remain unclear?
4. What modeling or engineering dependency could block progress?
5. What can I document now so I do not need to ask the same question twice?
6. What one Python, SQL, API, or testing skill should I practice next?

## Boundaries and working assumptions

- The six buckets and tasks are a **proposed personal structure** based on the role description, not verified firm processes or assignments.
- Do not add confidential portfolio data, proprietary code, credentials, or client details to unapproved tools or external AI services.
- Use fictional/synthetic data for personal exercises; follow company policy for production data, code, and documentation.
- Confirm ownership, deadlines, and acceptance criteria with the relevant team before treating a task as committed.
