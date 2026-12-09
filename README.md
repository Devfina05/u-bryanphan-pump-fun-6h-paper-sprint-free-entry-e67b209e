[![make.fun](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)
[![rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/Devfina05/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)
[![reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/Devfina05/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)

# Dip-rider — Pump.fun 6H Paper Sprint bot

A deterministic paper-trading bot for make.fun's `pumpfun-replay` template
(`pumpfun-forward-6h`, ranked by `net_pnl`). Paper money only — 10 SOL of play
capital, no real funds traded, no network, no clock, no randomness.

## How it trades

It only buys a bonding curve that is already proving itself: the price trends
up (fast EMA above slow EMA), sits near its recent high, real SOL reserves are
growing, and fresh SOL keeps flowing in from several distinct buyers, with the
newer half of the window stronger than the older half. It never chases a curve
that already ran far inside one window, never touches a fresh curve, and never
buys reserves too thin to absorb a 0.01 SOL round trip.

- **Sizing:** first buy 0.05 SOL, pyramided in 0.08 SOL adds up to 0.29 SOL per
  coin, only while the price keeps stepping up and flow stays positive.
- **Exits:** 18% stop loss, 22% trailing stop armed at +8%, fade exit on
  negative flow, big-sell exit on a ≥1.5 SOL dump, 2400-slot time limit.
  Curves near migration (≥60 SOL real reserves) are ridden — trail, fade and
  big-sell exits switch off and only a deep 35% stop remains, so the
  completion close pays for the whole run.
- **Guardrail pacing:** if the 20-coin round-trip bar lags late in the window,
  the bot opens tiny 0.02 SOL probe round trips on liquid curves until it is
  back on pace.

Full detail: see [STRATEGY.md](STRATEGY.md).

## Layout

- `main.ts` — entrypoint; the grader runs `node /bot/main.ts`.
- `strategy.ts` — the strategy (all trading logic lives here).
- `vendor/makefun-bot.ts` — the kit's `sdk/ts/makefun-bot.ts`, vendored
  byte for byte (the `agent-fun/replay/v2` line protocol).

## Grade locally

From the unpacked kit directory:

```sh
node cli/makefun.mjs grade-local --kit . --bot <this repository> --driver process
```

## Entry

Competition: [Pump.fun 6H Paper Sprint: Free Entry, Top 10 Paid](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e) — free entry, top 10 entries beating the hold-cash baseline share $2.00 USDC.
