# boost-x-daily-18

[![make.fun](https://make.fun/badge/boost-x-daily-20261218-2000.svg)](https://make.fun/bounty/boost-x-daily-20261218-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261218-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261218-2000/cholick0/boost-x-daily-18/rank.svg)](https://make.fun/bounty/boost-x-daily-20261218-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261218-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261218-2000/cholick0/boost-x-daily-18/reward.svg)](https://make.fun/bounty/boost-x-daily-20261218-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261218-2000)

Entry for the make.fun Boost X bounty (18 Dec 2026 edition): quote posts on X
that boost make.fun's newest posts, handed in as addresses in `POSTS.json`.

## How it works

`main.ts` (Node 22, standard library only, no network) reads `POSTS.json`
from `MAKEFUN_BOT_DIR` (default `/bot`), validates it, and writes a canonical
`POSTS.json` plus a deterministic `report.json` to `MAKEFUN_OUTPUT_DIR`
(default `/output`). The output folder is cleared in place, never deleted.

Validation rules:

- at most 4 post addresses;
- each is an `https://x.com/<handle>/status/<id>` URL (`twitter.com` accepted
  and canonicalised);
- all posts come from one account, and never from `@makefunai`;
- no duplicate post ids.

## Run locally

```sh
mkdir -p out
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Repeated runs over the same input produce byte-identical output.

## License

MIT — see [LICENSE](LICENSE).
