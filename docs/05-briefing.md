# Briefing: what the tracker is, and what is now yours

**From:** an AI assistant, written as a handover brief on December 19, 2026
**Source:** `docs/00-original-tracker.md`, read in full
**Labels:** `[Original]` is in the tracker. `[Inference]` is my read and is unverified.

---

## Bottom line

- The tracker is a personal onboarding plan for a hybrid financial engineering and quant technology role working on mortgage and loan models. It is not a project plan.
- It tells one person how to learn the landscape, practice on synthetic data, and capture questions. It commits to no deliverable, owner, or deadline.
- It stops at the model and the API. Nothing above that is designed. That gap is your job.

---

## Scope

### In scope `[Original]`

- Learning the end to end modeling workflow: inputs, assumptions, cash flows, scenarios, risk outputs, downstream consumers
- Understanding legacy modeling code and where it could be made modular, testable, scalable, and reachable through APIs
- Capturing questions, decisions, dependencies, and blockers
- Documentation and handover material
- A personal practice model on synthetic data

### Explicitly out of scope `[Original]`

- Confirmed project scope or teammates' deliverables
- Changing production financial logic without an approved baseline and model owner review
- Putting confidential data, proprietary code, credentials, or client details into unapproved tools or external AI services
- Inventing owners or deadlines

### Not addressed at all `[Inference]`

- Any application or user interface beyond one P2 line about a comparison dashboard
- Who the end users are
- Deployment, environments, access control, run tracking

---

## The plan

### Six workstreams `[Original]`

| # | Workstream | Goal in one line |
|---|---|---|
| 1 | Onboarding and knowledge transfer | Understand people, systems, data flow, and ownership before proposing changes |
| 2 | Mortgage modeling | Understand loan level cash flow projection and risk analytics |
| 3 | Engineering and modernization | Make calculations modular, testable, scalable, and API accessible without changing financial logic by accident |
| 4 | Coordination and follow ups | Turn discussions into visible questions, decisions, and next steps |
| 5 | Documentation and handover | Preserve knowledge so logic and operations can be reproduced |
| 6 | Monitoring and reporting | See what is moving, what is blocked, and whether modernization helps |

### Skill priorities `[Original]`

- P0: work capture, Python for loan cash flows, code safety (Git, pytest)
- P1: SQL and data lineage, API integration, scenario scaling, model and risk interpretation
- P2: reporting and visualization, distributed execution

### The two week schedule `[Original]`

December 19 to 31, at 1 to 2 hours a day, as personal practice:

1. Dec 19 to 21: set up the tracker and capture questions
2. Dec 22 to 24: synthetic amortization and prepayment example in Python
3. Dec 25 to 27: tests, scenarios, basic performance measurement
4. Dec 28 to 29: a local API request and basic SQL
5. Dec 30 to 31: review gaps, write a one page summary and a January backlog

### My read of the plan `[Inference]`

- It is sequenced for a learner, bottom up: model, then tests, then API.
- It is strong on safety (baselines, reconciliation, no invented ownership).
- It is weak on integration. It never forces every layer to connect until the end. See the sharpened sequence in `01-engineering-lens.md`.

---

## Tools

### The key point

The tracker lists almost every tool under "skills/tools to explore". That is a learning list. It does not confirm that any tool is installed, licensed, or approved at the firm.

### Stated as the working setup `[Original]`

- Microsoft Planner (Basic plan) as the primary tracker
- OneNote or Confluence for notes
- VS Code and a Git repository for code and tests

### Listed to explore `[Original]`

| Area | Tools named |
|---|---|
| Work tracking and comms | Planner, Teams, Outlook, OneNote, Confluence, SharePoint, Jira terminology |
| Data | SQL, SQL Server Management Studio |
| Python core | Python, pandas, NumPy, Jupyter |
| Testing and safety | Git, pytest |
| API | httpx or requests, Pydantic, FastAPI, OpenAPI docs |
| Performance | cProfile, Numba, later Dask or Ray |
| Reporting | Excel, Plotly, Power BI |
| Docs | Markdown, Mermaid diagrams, Git README files |

### Likely available at the firm `[Inference]`

Treat each as a question to confirm, not a fact.

- **Microsoft 365 suite.** Planner, Teams, Outlook, OneNote, SharePoint, and Excel all appear, and they ship together.
- **SQL Server.** Naming SQL Server Management Studio points to it as a database platform.
- **Git based source control.** Pull requests and code review are named, which implies a hosted Git service. Which one is unknown.
- **Python as the modeling language.** Everything in sections 2 and 3 assumes it.
- **Power BI.** Plausible alongside the Microsoft suite. Unconfirmed.
- **Either Confluence or OneNote, and possibly Jira.** The tracker hedges with "or", so the author did not know yet.

### Likely practice only `[Inference]`

- FastAPI, Numba, Dask, Ray, Plotly, Jupyter. These appear in practice exercises. A large firm usually has its own approved frameworks and internal platforms. Do not assume these are what production uses.

### Not in the tracker, and you will need a view on `[Inference]`

- A front end framework and charting library for the dashboard
- A results store and a run registry
- A job queue or scheduler for bulk scenario runs
- Authentication and entitlements
- CI, environments, and a deploy path
- Logging and monitoring ("application monitoring available internally" is the only mention)

### One flag that affects this folder

The tracker forbids confidential material in "unapproved tools or external AI services". Cursor and Grok Build are external AI services. This folder is fine because it holds only synthetic and public material. Do not open firm code or firm data in either tool unless the firm has approved it.

---

## What is up in the air, and my inference

You said many features are undecided. Here is what I would assume until you say otherwise. Each one is written back into the matching doc.

| Open item | My inference | Written into |
|---|---|---|
| What the dashboard is for | Two views: the work (questions, validation status) and the model (runs, scenario comparison) | `03-dashboard-brief.md` |
| Whether it reads or writes | Read only for a first version | `03-dashboard-brief.md`, assumption A3 |
| Where its data comes from | A synthetic results store fed by the practice model | `03-dashboard-brief.md` |
| Request or job model for runs | Job model: submit, poll status, fetch results | `01-engineering-lens.md`, layers 4 and 6 |
| What identifies a run | A run ID tying code version, inputs, assumptions, scenario set | `01-engineering-lens.md`, `02` Q9 |
| Build order | Contracts, baseline, thin vertical slice, widen | `01-engineering-lens.md` |
| Stack for the app layer | Undecided on purpose. Your call. | `03-dashboard-brief.md` |

---

## Areas you need to look into

In priority order, matching what you said matters most.

1. **Ownership map.** Who owns models, engineering, data, and risk. The tracker names the roles and nothing else.
2. **The real data path.** System of record, how inputs reach the model, where outputs land.
3. **Approval gates.** What an approved baseline is and who signs off on logic changes. This gates all modernization.
4. **Tooling policy.** Which tools and AI services are approved. Settle this before anything touches firm material.
5. **Existing consumers.** Who uses risk outputs today and how. This defines the dashboard's real audience.
6. **Run mechanics.** How scenario runs are launched, monitored, and reproduced today.
7. **Access.** What you are authorized to see and in which environments.
8. **Calculation conventions.** Order of principal, prepayment, and default. Lower priority for you, but it blocks every test.

All eight are logged as questions in `02-assumptions-and-questions.md`.

---

## Your job from here

1. Read `01-engineering-lens.md` and fill the `[Owner]` slot on each layer, even with one line.
2. Add your own questions and assumptions to the top of `02-assumptions-and-questions.md`.
3. Correct my inferences. Strike what is wrong, relabel what you confirm.
4. Decide the dashboard's audience and purpose in `03-dashboard-brief.md`. Features follow from that.
5. Tell me what to change in `AGENTS.md` and the rule files so the folder matches how you work.

What I cannot do for you: confirm anything about the firm. Every `[Inference]` line needs a person on the inside to verify it.
