// dip-rider: a deterministic paper-trading bot for the make.fun pump.fun replay
// (agent-fun/replay/v2, pumpfun-forward-6h, ranked by net_pnl).
//
// The strategy lives in strategy.ts; the SDK shim is the kit's sdk/ts/makefun-bot.ts,
// vendored byte for byte under vendor/. The grader runs `node /bot/main.ts`.
// Paper money only: 10 SOL of play capital, no real funds, no network, no clock,
// no randomness — every decision follows from the batch stream alone, so two runs
// of the same window produce byte-identical action logs.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createStrategy(DEFAULT_PARAMS));
