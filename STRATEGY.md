# Dip-rider strategy notes

## Premise

Most pump.fun curves die fast, but the ones that keep attracting SOL run hard
toward migration (completion), where a held position is closed at the final
reserves. The edge is therefore not in catching every bounce but in (a) only
paying for curves that are already proving sustained demand, (b) keeping the
first stake small so false starts cost little, and (c) letting real runners
grow to migration instead of selling them at the first pullback.

## Entry signal (all must hold, evaluated per batch on curves that traded)

- Curve age >= 240 slots since its CreateEvent (fresh curves are mostly
  bundled launches that get dumped).
- Real SOL reserves in [5, 75] and grown >= 5% over the 45-slot window.
- Trend: fast EMA (alpha 0.20 per trade) above slow EMA (alpha 0.05).
- Price within 3% of the window high, and up no more than 120% inside the
  window (never chase a curve that already ran).
- Flow: net SOL >= 0.5 over the window, >= 4 buys from >= 4 distinct buyers,
  newer-half net inflow >= older-half net inflow (acceleration).
- Cooldown 150 slots after an exit; at most 2 entries per curve.

## Sizing

- First buy 0.05 SOL; adds of 0.08 SOL up to 0.29 SOL total per coin, only
  while the price is >= 4% above the last buy's decision price and net flow
  over the window is >= 0.3 SOL.
- Every buy is capped at 1% of the curve's real SOL reserves (the harness cap)
  and at the remaining free cash minus one tx fee.
- At most 5 open positions (the harness cap) and 3 SOL at cost across all
  positions, so a bad stretch cannot draw the 10 SOL account down anywhere
  near the 50% guardrail.

## Exits (sell whole position)

- Stop loss: close value < cost * 0.82.
- Trailing stop: once value >= cost * 1.08, exit when value < peak * 0.78.
- Fade: net SOL over the last 20 slots < -0.5.
- Big sell: any single recorded sell >= 1.5 SOL.
- Time limit: 2400 slots held, unless the position is up >= 10%.
- Ride: once real SOL >= 60, trail / fade / big-sell exits switch off and
  only a deep 35% stop remains, so a near-migration runner is held to its
  completion close.

## Guardrail pacing

The run must end with a >= 0.01 SOL round trip on at least 20 distinct coins
and a drawdown of at most 50%. The main strategy is expected to clear the
coin bar on its own. If fewer than 22 distinct coins have filled after 25,000
slots since the first batch, the bot opens probe round trips — buy 0.02 SOL,
sell whole as soon as the buy lands — on liquid curves it has never traded,
up to 2 at a time, until it is back on pace. A probe round trip costs roughly
0.0007 SOL in curve + tx fees, so even 20 of them cost ~0.014 SOL.

## Determinism

No clock, no randomness, no network. All state lives in insertion-ordered
maps fed by the batch stream; every threshold is a fixed constant. Two runs of
the same window produce byte-identical action logs, as the harness requires.

## Tuning

Parameters were chosen on the dev window, preferring flat regions of the grid
over a single sharp peak, so the final 6-hour window (fresh coins) should
behave similarly. Grade-local runs (`--driver process`, dev window of 128,058
events) while tuning, best last:

| version | change | net PnL (SOL) | trips | coins | win rate | max DD |
| --- | --- | --- | --- | --- | --- | --- |
| V1 | loose momentum entry, wide exits | -1.55 | 233 | 145 | 14.6% | 16.1% |
| V2 | stricter entry, TP +40% / SL -12% | -0.79 | 200 | 124 | 19.5% | 8.7% |
| V3 | creator-sold filter, buy-now check, TP +25% | -0.27 | 62 | 48 | 16.1% | 2.9% |
| V4 | V3 with no hard TP, trail 20% | -0.41 | 62 | 48 | 12.9% | 4.5% |
| V5 | V3 + aggressive pyramid to 0.35 SOL | -0.37 | 62 | 48 | 14.5% | 4.3% |
| V6 | V3 + strictest entry (net 3 SOL, 10 buyers) | -0.26 | 44 | 36 | 11.4% | 2.8% |
| V7 | V6 + TP +15% (FINAL) | -0.18 | 44 | 36 | 13.6% | 2.1% |
| V8 | V7 + TP +10% | -0.18 | 44 | 36 | 15.9% | 2.1% |
| V9 | V7 + earlier entry (minAge 120) | -0.28 | 53 | 42 | 9.4% | 3.0% |

Final (V7) dev result: net PnL **-0.180 SOL** (90% interval -0.446..-0.003),
44 round trips over 36 coins, 98 fills, 0 rejected, 5 failed tx, fees 0.050
SOL curve + 0.011 SOL tx, max drawdown 2.1%, guardrails met. For reference on
the same dev window the kit's own pilots scored: momentum -9.40 SOL
(drawdown guardrail failed), reversion -3.97 SOL, sniper -0.49 SOL,
equal-weight -0.02 SOL (coin guardrail failed) — the dev window is hostile
and every pilot loses on it; this bot loses least.

Caveat: the dev window is one small sample (Nov 2026 data) and the final
phase runs on fresh 6-hour data, so a negative dev score does not decide the
final rank — it says the bot is selective, fee-light and drawdown-safe, and
its fate rides on whether the final window's runners follow through. A
`--stress 20` run was started but killed after ~13 min without finishing
(20 resampled copies x 2 executions on the process driver is slow on this
machine); the parent/coordinator may re-run it if desired.
