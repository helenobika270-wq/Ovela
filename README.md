# Ovela

**Wealth, with clarity.** Ovela is a mobile-first digital wealth application that helps people understand the assets they track, monitor stablecoin price deviations, explore supported investment opportunities, and plan toward personal financial goals.

## Problem and solution

Digital asset information is fragmented and often assumes users already understand crypto markets. Ovela brings portfolio tracking, plain-language risk context, investment discovery, and goal planning into one consumer-focused experience. Users can explore without a wallet; tracked balances are shown only when available from a successful data request.

## Live application

[Open Ovela](https://ovela-tau.vercel.app)

## Demo Video

[Watch the Ovela demo on X](https://x.com/bilionaireraven/status/2132981975661048086?a=lBbzdRpMcYdS4Vy92pA&s=46)

## Product screenshots

These 3× mobile captures are pitch-deck examples. Portfolio figures and chart in the Home capture are **illustrative**, not wallet funds or live account data. The other screens use sample presentation data where noted in the image. They do not imply purchases, deposits, or investment returns.

![Ovela welcome and onboarding](pitch-deck-assets/01-welcome-onboarding.png)

![Ovela Home portfolio example — illustrative data](pitch-deck-assets/02-home-portfolio.png)

![Ovela Protect stablecoin monitoring](pitch-deck-assets/03-protect-stablecoin-risk.png)

![Ovela Grow investment discovery](pitch-deck-assets/04-grow-investment-discovery.png)

## Implemented features

- Mobile-first onboarding with currency preferences and wallet-free exploration.
- Solana wallet connection through compatible Phantom, Solflare, and Backpack wallet interfaces, plus public-address tracking.
- Manual tracking of assets already held; this records holdings and does not buy or transfer assets.
- Portfolio valuation from tracked wallet and manual holdings when market data is available; loading, unavailable, and API-error states are distinct from confirmed empty portfolios.
- Protect stablecoin monitoring, peg deviation context, historical token-price charts where available, and explicitly hypothetical impact scenarios.
- Grow discovery, CoinGecko-powered market data where supported, watchlists, provider information, and return-planning calculators. Calculator outputs are estimates based on editable assumptions, not forecasts.
- Goals, contribution records, and progress planning. Goal contributions are records of money set aside, not transfers and not portfolio holdings.

### Live data, examples, and limitations

Live market and wallet values depend on upstream API availability and an authorized server-side CoinGecko key. Ovela does not treat an API failure as a zero balance. Coin prices are not a proxy for a user's historical portfolio performance; portfolio history is not presented unless actual portfolio snapshots exist. The pitch-deck Home screenshot intentionally uses illustrative data. Goal projections and Protect shock scenarios are planning simulations. External provider links do not mean Ovela executes an investment. Embedded Crossmint staging work is excluded from this submission snapshot and is not a production feature.

## CoinGecko and Solana

CoinGecko provides supported asset discovery, market prices, currency data, historical asset prices, and Solana wallet token-balance data through the server-side API integration. Depending on the request, the implementation uses CoinGecko asset search/markets and historical market-chart routes, plus the on-chain wallet balance route for Solana. Results are cached/rate-limited by the server layer where applicable. CoinGecko API data is attributed in context with a link to CoinGecko.

The product uses Solana public addresses and compatible wallet-provider connections to identify tracked holdings. Wallet connections request access to a public address; Ovela does not request seed phrases or private keys. Ovela does not custody funds or execute transactions in the shipped application.

## Architecture and technology

- Vanilla JavaScript ES modules and CSS, with no client framework or client-side secret.
- Node.js 20+ for server-side API handlers and local development.
- Vercel static deployment plus serverless API routes.
- CoinGecko credentials are read only by server-side code.
- Application records and preferences use the existing browser persistence layer.

## Run locally

Requirements: Node.js 20 or newer and npm.

```sh
npm install
cp .env.example .env
```

Set `COINGECKO_API_KEY` in `.env` to an authorized CoinGecko key. This variable is read by the local Node server; never add it to browser code or commit `.env`.

```sh
npm run build
npm run dev
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). The local app serves the built `dist` output and its `/api/*` handlers. Without a valid key, live data requests may return unavailable states; the static app remains usable. Run the regression suite with:

```sh
npm test
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `COINGECKO_API_KEY` | For live CoinGecko data | Server-only CoinGecko API authentication. |
| `PORT` | No | Local HTTP port; defaults to `4173`. |

Vercel production/preview secrets are configured in the Vercel project environment and must not be committed. `.env.example` contains placeholders only.

## Demo video

Demo video: **not included in this source package yet**. Add the approved recording link here when available.

## Pitch deck

[Download the Ovela pitch deck PDF](pitch-deck-assets/Ovela_Pitch_Deck.pdf).

## Known limitations

- Wallet and market data depend on supported CoinGecko coverage, API entitlements, rate limits, and provider availability.
- Historical asset prices do not represent a user's actual portfolio performance.
- Wallet access and external investment discovery do not imply custody, purchases, deposits, or transaction execution.
- Goal contribution records are planning records only.
- Fiat funding, embedded Crossmint authentication/funding, and investment execution are not part of the production submission build.
- This frontend persistence model is browser-local; it is not a multi-device authenticated account system.

## Future roadmap

- Complete security and provider reviews before considering embedded authentication or funding.
- Add verified, consent-based portfolio snapshot history for true portfolio performance charts.
- Expand supported investment data only when source, eligibility, liquidity, and provider terms can be verified.
- Add a secure account backend and synchronized records when account infrastructure is ready.

## What was built for the hackathon

Ovela's consumer experience connects market data and Solana holdings to four approachable jobs: understand a portfolio, monitor stablecoin price risk, discover investments, and plan financial goals. The implementation focuses on real tracked data when available, transparent unavailable states, linked CoinGecko attribution, wallet-free exploration, and clearly labeled calculations rather than simulated transactions.
