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
behave similarly. See the grade-local report for the dev score, the stress
spread, and the top-coins concentration.
