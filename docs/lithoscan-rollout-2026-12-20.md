# LithoScan rollout — December 20, 2026

Mainnet and Makalu APIs and frontends now run
`b6e5296d8acd64e427b2d9822f5da8332c9ad3d5` (branch
`fix/lithoscan-review-fixes-20261220`). Indexers, databases, Redis and
environment files were not changed.

## Delivered behavior

- LAX (`0x29147bebb1c49c3a54aa464137611fe708886df3`) and DGN
  (`0x4fd298618fbb1f58ce80c5caf2a0cd38f242be46`) show verified Lithic source.
  `lithc 0.2.0` from `KaJLabs/Lithosphere@8725ce9`, `lithic-toolchain/`,
  rebuilds each embedded source to the exact code deployed through the LithoVM
  gateway: code hashes `0xbf8236de…c42c` (5,680 bytes) and `0xbdbd81c9…fb7c`
  (5,390 bytes). Both derive from `lax-v13/lax_lep100_v13_admin.lithic`; the
  Contract tab lists each change and the commands to reproduce the check.
- DGN shows its coin artwork and the verified mark.
- Transaction tables show the native amount with the LITHO mark, and any token
  moved by the transaction on a separate line with that token's icon, symbol
  and decimals. The address table adds an IN/OUT/SELF badge.
- The LITHO launch price rounds to cents.
- `GET /api/contracts/:address/pq` evaluates PQ-Safe against the nine gates of
  `docs/workstreams/lithic-pq-security/remediation/PROVENANCE_AND_EXPLORER_STATE_V1.md`.
  No network has post-quantum authorization or a provenance registry active,
  so every contract reports `NOT_PQ_VERIFIED`. Contract headers show
  "PQ: not verified" and link to the `/pq-verify` evidence report.

## Validation

- API: 217 tests, TypeScript; explorer: 170 tests, TypeScript; OpenAPI drift
  and SDK codegen gates in sync.
- Canary APIs ran beside each live API with identical environment. On mainnet,
  validators, stats, blocks, market, price and config were identical; the only
  differences were LAX/DGN verification fields, DGN's badge and the added
  `tokenDecimals`. On Makalu every compared endpoint was identical.
- Live Chromium checks at 390 and 1440 pixels on both sites: rounded price,
  token line and direction badge, LAX contract tab, DGN artwork, PQ badge,
  `/pq-verify` report, no page errors.

## Pinned images

Builds: [mainnet API and frontend](https://github.com/KaJLabs/Lithosphere/actions/runs/50603049540),
[Makalu frontend](https://github.com/KaJLabs/Lithosphere/actions/runs/50603088671).

| Service | Image |
| --- | --- |
| Both APIs | `ghcr.io/kajlabs/lithoscan-api@sha256:eb08e6bc794458b734b3dade30294af4e07e8d4ee3b58752d4c3721337ce93a8` |
| Mainnet frontend | `ghcr.io/kajlabs/lithoscan-explorer@sha256:3e353e119131b99970b20742d94b23e437ce73747ab90e6b4b017061847b99a5` |
| Makalu frontend | `ghcr.io/kajlabs/lithosphere-explorer@sha256:d2b9bd009b325fe2890172ccd8ede8bc964e0d5fae6b038506047136f0258c96` |

The mainnet host cannot pull from GHCR; its images were transferred from vps1
with `docker save | docker load` and pinned by digest.

## Rollback

Release records with `compose.before.yaml`, `compose.candidate.yaml` and
`activated.json` (including the exact rollback command):

- Mainnet: `/opt/lithoscan-mainnet/releases/review-fixes-20261220/`
- Makalu: `/opt/lithoscan/releases/review-fixes-20261220/`

## Kamet

Kamet (`/opt/kamet-lithoscan` on vps1) was not changed. It runs a May build
(`d5c1971`, 442 commits behind) with a bind-mounted `routes.js` hotfix over the
API. Its database lacks `contracts.vm`, `contracts.code_hash`,
`contracts.metadata_checked_at` and `accounts.balance_block`; the API reads
these tolerantly. Bringing these features to Kamet requires retiring the
hotfix, a Kamet-specific frontend build (chain 900523) and its own canary.

## Evening follow-up: Top Assets and LITHO price wording

At 18:08 UTC mainnet and Makalu APIs and frontends moved to
`8911c6c5e72da8c503f3b40da241ca3e33979875`, which merges the Top Assets and
price-wording change (`10be3d52`) with the TPS 5-second refresh
(`5ba67bcd`, branch `fix/lithoscan-tps-5s-20261220`) that had been activated
on mainnet minutes earlier. One build carries both so neither undoes the other.

- `GET /api/top-assets` ranks the home list: LITHO, then LAX, DGN and Wrapped
  LITHO (`0xb193…fc57`, deployed by the LAX deployer) by exact address, then the
  LEP100 with the most current holders, then the newest Degens launch on the
  chain from `degens.lt/v1/discover`, matched to an indexed contract. A token
  copying a ranked symbol (such as the LITHO-named LEP100 `0xd494…d517`) is
  never ranked beside it. Without a launch, holder order fills the list.
- Ignite's LITHO/USDT quote is a moving mark price, so the card reads
  "LITHO price · Ignite DEX · LITHO/USDT · market price" with Ignite's 24h change.

Canaries beside each live API: all compared endpoints identical except the new
route. `/txs` is slow on a cold cache (about 14 s) on both the live and candidate
builds, and the live API itself returned one 500 at the 15 s limit during the
check; this predates the change. Release records:
`releases/topassets-20261220/` on both hosts.

| Service | Image |
| --- | --- |
| Both APIs | `ghcr.io/kajlabs/lithoscan-api@sha256:2d19899f7f6ea3b6e5045ca56ad46cb839e24ed8b79b3056cf84644d72564c3d` |
| Mainnet frontend | `ghcr.io/kajlabs/lithoscan-explorer@sha256:b9cf4d5365f0c351bdfba8930b16c7e6935b19b7899b3045b14b624cc5362666` |
| Makalu frontend | `ghcr.io/kajlabs/lithosphere-explorer@sha256:800dcba9230b0bc8736a70afbf9b298efcba5016b1129b30562b1f7075f77468` |
