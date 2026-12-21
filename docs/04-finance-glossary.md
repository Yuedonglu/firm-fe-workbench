# Finance glossary in engineering terms

**Status:** light on purpose. The finance domain is the lowest priority for now. Definitions are standard market usage, not the firm's own conventions, which may differ.

---

## The mental model

A loan is a state machine that steps once a month. The state is the balance. Each month some balance leaves through scheduled payments, early payoffs, or defaults. Everything below describes a rate, a rule, or a summary of that process.

## Terms

| Term | Plain meaning | Engineering view |
|---|---|---|
| UPB | Unpaid principal balance | The state variable. Updated every period. |
| Coupon | The loan's interest rate | An input. Watch annual or monthly, percent or decimal. |
| SMM | Single monthly mortality: share of the remaining balance prepaid in one month | A monthly rate applied in the loop |
| CPR | Conditional prepayment rate: SMM expressed per year | CPR = 1 - (1 - SMM)^12. A unit conversion, and a classic source of bugs. |
| CDR | Constant default rate: annualized share of balance that defaults | Converts to a monthly rate the same way CPR does |
| Severity | Share of a defaulted balance that is lost | Loss = defaulted balance x severity |
| Recovery | What is collected on a defaulted balance | Defaulted balance x (1 - severity) |
| Recovery lag | Months between a default and the recovery cash arriving | A time offset on one output column |
| WAL | Weighted average life: average time until principal is returned | Sum of (time x principal paid) divided by total principal paid |
| PV | Present value: future cash flows discounted to today | A discounted sum over the cash flow table |
| DV01 | Dollar change in value for a 1 basis point move in rates | A sensitivity: reprice with rates bumped, take the difference |
| OAD | Option adjusted duration: percent price sensitivity to rates, allowing cash flows to change as rates move | Like DV01 as a percent, but the engine reruns with new prepayment behavior |
| Scenario | A named set of future paths, such as rates and economic conditions | An input bundle with an ID. One scenario in, one result set out. |

## Things an engineer should watch

- **Units.** Annual and monthly rates look alike. Percent and decimal look alike. Put the unit in the name.
- **Order within a month.** Applying prepayment before or after default changes the numbers. This is a contract, not a detail.
- **Indexing.** Whether the first payment is period 0 or period 1 shifts everything by a month.
- **Tolerance.** Results are compared within a tolerance, never by exact equality.

## Owner notes

- `[Owner]`
