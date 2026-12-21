# Assumptions and questions: how the pieces fit together

**Status:** seeded by an AI assistant on December 19, 2026. This is the priority document. Your own questions and assumptions go in the owner sections, in your words.

**Rule:** an assumption is a belief that has not been tested. It stays an assumption until someone at the firm confirms it.

---

## Owner questions

Add yours here. One per line.

- `[Owner]`

## Owner assumptions

Add yours here. One per line, with what would prove it wrong.

- `[Owner]`

---

## Seed questions

Status values: Open, Asked, Answered.

| ID | Origin | Question | Layer | Why it matters | Status |
|---|---|---|---|---|---|
| Q1 | [Inference] | What is the system of record for loan inputs, and how do they reach the model: files, database, or API? | Data | Sets the ingestion design | Open |
| Q2 | [Original] s4 | In what order are scheduled principal, prepayment, and default applied within a month? | Engine | Changes every balance and every test | Open |
| Q3 | [Inference] | Are assumptions stored as versioned data or written into code? | Assumptions | Decides whether a run can be reproduced | Open |
| Q4 | [Original] s3 | How are thousands of scenarios executed, batched, monitored, and reproduced? | Scenarios | Decides request or job model | Open |
| Q5 | [Inference] | How is a run started today: on a schedule, on demand, or both? | Scenarios | Shapes what a dashboard can trigger | Open |
| Q6 | [Inference] | Who consumes risk outputs today, and in what form: file, table, report, or API? | Risk outputs | Names the real users | Open |
| Q7 | [Inference] | Is there an API in front of the models now, or is that the modernization target? | API | Decides build or integrate | Open |
| Q8 | [Original] s3 | What counts as an approved baseline, and who reviews changes to financial logic? | Testing | Gate for any refactor | Open |
| Q9 | [Inference] | What identifies a run: code version, input snapshot, assumption version, scenario set? | Run tracking | Needed for reproducibility and for any results page | Open |
| Q10 | [Original] s1 | Which applications, repositories, databases, and environments am I authorized to access? | Access | Limits everything else | Open |
| Q11 | [Inference] | Would a dashboard read stored results, call an API, or query the model directly? | Application | Sets the architecture of the top layer | Open |
| Q12 | [Inference] | How fresh must a result be to be useful? | Application | Sets caching and refresh design | Open |

---

## Seed assumptions

| ID | Origin | Assumption | What would prove it wrong | Status |
|---|---|---|---|---|
| A1 | [Inference] | The current pipeline is batch driven, not service based | An existing on demand API or service | Untested |
| A2 | [Inference] | Modelers, engineers, data, and risk are separate groups with separate ownership | One team owning the full chain | Untested |
| A3 | [Inference] | A first dashboard would be read only over stored outputs | A requirement to launch or edit runs from the UI | Untested |
| A4 | [Inference] | Legacy code mixes calculation, data access, and configuration | A codebase that is already modular | Untested |
| A5 | [Inference] | No single run ID ties inputs, code, and outputs together today | An existing run registry | Untested |

A2 is drawn from the list of interfaces in section 1 of the original, which names modeler, engineer, data, risk, and business roles without saying how they are organized.

---

## Conflicts

Use this when an owner insight disagrees with the original tracker. Keep both sides.

| Topic | Original says | Owner says | How to resolve |
|---|---|---|---|
| | | | |
