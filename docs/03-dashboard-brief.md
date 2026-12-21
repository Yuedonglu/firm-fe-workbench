# Dashboard brief

**Status:** placeholder. Features are not decided. The owner will set them in a later conversation.

---

## Decided

- There will be a dashboard.

## Not decided

- Audience
- Purpose
- Features
- Data source
- Stack

---

## Questions to settle before features

1. Who opens it: only you, your team, or risk users?
2. What decision or action does it support?
3. Is it about the work (tasks, blockers, validation) or about the model (runs, cash flows, risk)? Or both?
4. Does it only read, or can it start runs?
5. Where does its data come from on day one, given only synthetic data is allowed here?
6. How fresh does it need to be?

---

## Candidate panels

These are candidates taken from the original tracker, not decisions.

| Candidate | Origin | What it would show |
|---|---|---|
| Work status | [Original] s6 | Active tasks, blockers, unanswered questions |
| Validation status | [Original] s6 | Baseline available, test coverage, reconciliation, approval |
| Scenario run operations | [Original] s6 | Success and failure, runtime, throughput, memory |
| Risk output checks | [Original] s6 | Cash flow totals, PV and WAL, sensitivity, outliers, missing inputs |
| Cash flow and scenario comparison | [Original] skills table, P2 | Side by side scenario results |

## Working assumptions until the owner decides

All `[Inference]`. Written here so other docs have something concrete to point at. Strike any of these freely.

- **Two views.** A work view (open questions, assumptions, validation status) and a model view (runs, results, scenario comparison).
- **Read only first.** It shows stored results. It does not start runs.
- **Synthetic data source.** A small results store filled by the practice model, keyed by run ID.
- **Job shaped back end.** Submit a run, poll its status, fetch its results. See layers 4 and 6 in `01-engineering-lens.md`.
- **Stack undecided on purpose.** Front end framework and charting library are the owner's call.

### Inferred first version, by screen

| Screen | What it shows | Depends on |
|---|---|---|
| Pipeline map | The seven layers and the status of each | `01-engineering-lens.md` |
| Questions and assumptions | Open, asked, answered, by layer | `02-assumptions-and-questions.md` |
| Run list | Each run with ID, status, runtime, scenario count | A run registry |
| Run detail | Monthly cash flow table and summary metrics for one run | A results store |
| Scenario comparison | Two or more scenarios side by side | A results store |
| Validation status | Baseline, tests, reconciliation per change | Regression test output |

## Owner feature ideas

- `[Owner]`
