# Engineering lens: the plan by stack layer

**Status:** first pass, drafted by an AI assistant on December 19, 2026. Everything marked `[Inference]` is unverified. Nothing here describes how the firm actually works.

**How to use this file**

- Each layer shows what the original tracker says, the engineering question behind it, and a sharper task.
- Each layer ends with an `[Owner]` slot. That is where your insight goes.
- The original reasoning stays. Replacements are logged at the bottom.

---

## The pipeline as a stack

The original tracker describes the workflow as one chain (section 1, first task):

```
inputs -> assumptions -> cash flows -> scenarios -> risk outputs -> downstream consumers
```

`[Inference]` Read as a stack, bottom to top:

```
7  Application     dashboard and other consumers
6  API contract    how anything asks for results
5  Risk outputs    aggregation and metrics
4  Scenarios       running many cases, in bulk
3  Cash flow engine  the core calculation
2  Assumptions     model inputs and configuration
1  Data            loan inputs and where they come from

Across all layers: testing and reconciliation, run tracking, access, documentation
```

---

## Layer 1: data

- `[Original]` Section 2 lists loan inputs: UPB, coupon, maturity, payment schedule, delinquency or default status, product type. Section 1 asks for an inventory of databases and environments.
- Engineering question: what is the system of record, and what does one loan record look like as a typed schema?
- `[Inference]` Sharper task: write the loan input schema first, with types, units, and allowed values, using synthetic data. Every later layer depends on it.
- `[Owner]`

## Layer 2: assumptions

- `[Original]` Section 2 says prepayment and default assumptions respond to rates, macroeconomic paths, and borrower characteristics.
- Engineering question: are assumptions data (versioned, loaded) or code (hardcoded, deployed)?
- `[Inference]` Sharper task: treat assumptions as versioned configuration with an ID. A result with no assumption version attached cannot be reproduced.
- `[Owner]`

## Layer 3: cash flow engine

- `[Original]` Section 2 asks for the calculation order for scheduled principal, interest, prepayments, defaults, losses, recoveries, and ending balance. Section 4 names that order as an example blocker.
- Engineering question: is the engine a pure function, meaning same inputs always give the same outputs with no hidden state?
- `[Inference]` Sharper task: define the engine as one function signature, inputs and assumptions in, a monthly table out. Fix the output columns before writing logic.
- `[Owner]`

## Layer 4: scenarios

- `[Original]` Section 3 asks how thousands of scenarios are executed, batched, monitored, and reproduced.
- Engineering question: is a scenario run a request that waits for an answer, or a job that is submitted and polled?
- `[Inference]` Sharper task: assume a job model from the start. Thousands of scenarios will not fit inside one web request, and a dashboard needs a run status to show.
- `[Owner]`

## Layer 5: risk outputs

- `[Original]` Section 2 asks which metrics are produced and consumed. Section 6 lists output checks: cash flow totals, PV and WAL, scenario sensitivity, outliers, missing inputs.
- Engineering question: are outputs stored, or recomputed every time someone asks?
- `[Inference]` Sharper task: decide on a results store keyed by run ID. The dashboard should read stored results, not trigger calculations.
- `[Owner]`

## Layer 6: API contract

- `[Original]` Section 3 lists what to explore: authentication, JSON schemas, pagination, timeouts, retries, errors, versioning. Section 5 asks for sample request and response payloads.
- Engineering question: who is the first consumer of the API, and what do they need from it?
- `[Inference]` Sharper task: write the contract before the code. Three endpoints cover a first slice: submit a run, get run status, get run results.
- `[Owner]`

## Layer 7: application

- `[Original]` The tracker stops at "downstream consumers" and a P2 dashboard for cash flow and scenario comparison.
- Engineering question: who opens the dashboard, and what decision does it help them make?
- `[Inference]` This is the layer the original tracker covers least, and the one you know best.
- `[Owner]`

---

## Where the original is thin from an application view

All `[Inference]`. These are gaps to ask about, not criticisms of the original.

- **No named consumer.** "Downstream consumers" is never broken down. A UI needs to know who and why.
- **No run identity.** Reproducibility is mentioned, but nothing says a run carries a code version, an input snapshot, an assumption version, and a scenario set.
- **No contract between layers.** Inputs and outputs are listed as topics, not as versioned schemas.
- **No job model.** Batch execution is mentioned, but not how a caller starts a run or learns it finished.
- **No access model.** Nothing on who may see which results. A dashboard forces that question.
- **No environments or deploy path.** Environments appear once, as an inventory item.
- **No freshness expectation.** Nothing says how old a result may be before it is stale.
- **No error model.** What a consumer sees when a run fails or an input is missing is not covered.

---

## Sharpened sequence

`[Inference]` The original preparation plan runs model first, then tests, then API. An application view suggests a different order:

1. **Contracts first.** Loan input schema, engine output columns, API request and response shapes.
2. **Baseline second.** A small synthetic reference run with stored outputs.
3. **One thin vertical slice.** One synthetic loan, one scenario, one endpoint, one chart. Every layer touched once.
4. **Widen.** More loans, more scenarios, then performance.

Why: a thin slice surfaces the integration questions early, and those are your stated top priority.

`[Owner]`

---

## Replacement log

Record here any place where original reasoning was replaced, not just added to.

| Date | What was replaced | Replaced with | Why it was necessary |
|---|---|---|---|
| | | | |
