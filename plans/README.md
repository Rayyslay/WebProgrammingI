# Animation plans

Plans written by the `improve-animations` skill. Each plan is self-contained: hand it to any agent (or run `improve-animations execute <plan>`).

| # | Plan | Severity | Status |
|---|---|---|---|
| 001 | [Dialog fade-and-settle entrance with @starting-style](001-modal-entrance.md) | MEDIUM | DONE, awaiting approval (applied together with press feedback, slot/status/alert/item-row transitions and the drawer curve) |

## Execution order

1. **001** first. It introduces the `--ease-out` token in `View/src/index.css` and narrows the global reduced-motion rule in `View/src/App.css`; later motion plans (press feedback, success alerts, status fades) will depend on both.

## Dependencies

- None yet. Future plans that add transitions must reuse `--ease-out` from plan 001 and must keep the reduced-motion block's "gentler, not zero" approach (exclude their elements from the global kill rule rather than adding `!important` overrides).
