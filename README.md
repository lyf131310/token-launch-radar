# token-launch-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/lyf131310/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/lyf131310/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Launch Radar ranks pre-token protocols by the implied value of a token they may one day issue, and gives each one an eight-step farm plan. It reads a frozen DefiLlama snapshot (758 protocols, 2026-11-14), scores every protocol with the radar-2 model, and renders a sortable, filterable dashboard with a per-protocol detail view and a model sandbox that re-ranks the board live.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts --input path/to/snapshot.json
```

Then open `out/dashboard/index.html`. Node 22.18 or later, standard library only, no install. The program writes `out/board.json` (the ranked board), `out/data.js` (the dashboard's data), copies `dashboard/` and `screenshots/` to `out/`, and writes `out/dossier.json`.

## The model (radar-2)

Implied value follows only from the snapshot's own figures; no protocol name is special-cased:

```
implied = round( tvl ^ 0.9 x 2
  x (1 + clamp(7d, -60, 120) / 100 x 0.5)
  x (0.6 + min(age, 1095) / 1095 x 0.4)
  x (1 + 0.05 x min(chains - 1, 4))
  x category )
```

Category factors: Dexs, Lending and CDP x1.10; Derivatives, Yield and curators x1.05; everything else x1.00. The board covers all 40 watchlist protocols and adds 138 pre-token protocols below the watchlist floor, found early by TVL. Wrapped, staked and bridged products are left out: a receipt for a token that already trades is not a launch waiting to happen. Live-token protocols are set aside with their market caps shown.

## What it is not

Implied value is a model, not a price: it says what a token would be worth if the protocol kept growing as it has, not whether or when a token is issued. "Records no token" is not "has no token": the snapshot says a protocol records no token in DefiLlama, and it may still have one the record does not carry. Nothing here is investment advice.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hwtkk7pk&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
