# Firm FE workbench: agent brief

This file is read automatically by Cursor and by Grok Build. It holds the rules that must apply in every session. The scoped rule files in `.cursor/rules/` add detail for Cursor.

## What this project is

- A personal planning workspace built on top of an existing financial engineering work tracker.
- The reader is a full stack engineer who did not write the original tracker and does not know the organization.
- The goal is to sharpen the plan from an engineering and application angle, then design a dashboard.
- It is not production code and not a confirmed project scope.

## Hard rules

1. Never write the organization's real name. Always say "the firm".
2. Synthetic or fictional data only. No confidential portfolio data, proprietary code, credentials, or client details.
3. `docs/00-original-tracker.md` is read only. Never edit it.
4. Layer, do not overwrite. New thinking goes in `docs/01-engineering-lens.md` or `docs/02-assumptions-and-questions.md` and carries an origin label:
   - `[Original]` comes from the original tracker
   - `[Owner]` comes from the project owner in their own words
   - `[Inference]` comes from an AI assistant and is unverified
5. Original reasoning is replaced only when the owner says it is necessary. Record every replacement in the replacement log in `docs/01-engineering-lens.md`.
6. Never invent facts about the firm: no owners, deadlines, systems, team names, or processes. An unknown becomes a question in `docs/02-assumptions-and-questions.md`.
7. Never turn an `[Inference]` line into an `[Owner]` line. Only the owner can do that.

## Priorities, in order

1. How the pieces fit together: data, model, engineering, and the people who own each
2. The dashboard (features are not decided yet, see `docs/03-dashboard-brief.md`)
3. The finance domain (kept light, see `docs/04-finance-glossary.md`)

## Writing style

- Short and scannable. Bullets over prose. Lead with the answer.
- No em dashes or en dashes in new writing.
- Sentence case headers.
- Say plainly when something is a guess.

## File map

- `docs/00-original-tracker.md`: the source tracker, unchanged except the firm's name is removed
- `docs/01-engineering-lens.md`: the sharpened plan by stack layer, with slots for owner insights
- `docs/02-assumptions-and-questions.md`: open questions and assumptions about how things fit together
- `docs/03-dashboard-brief.md`: dashboard placeholder, features to be decided
- `docs/04-finance-glossary.md`: finance terms in engineering language
- `docs/05-briefing.md`: handover brief covering scope, plan, tools, open items, and next steps
- `sources/README.md`: official documentation links
