# JOSETECH SPORT TIPS

A lightweight Swahili football site for fixtures, league tables and match predictions. It runs without a frontend framework and keeps the API key on the server.

## Run locally

The site uses Vercel Functions for the private football-data API proxy.

1. Install the Vercel CLI (`npm install --global vercel`) if it is not already installed.
2. Copy `.env.example` to `.env.local` and set `API_FOOTBALL_KEY` to an API key from [API-FOOTBALL](https://www.api-football.com/).
3. Run `vercel dev` from the repository directory and open the local URL it prints.

Without an API key, the site intentionally displays clearly marked **DEMO** sample data. Do not treat demo teams, tables, fixtures or prediction percentages as current information.

## Publish and get a shareable link

1. Import `youngblizz74/tech-news` into a Vercel project, or deploy this repository using the Vercel CLI.
2. In the Vercel project settings, add `API_FOOTBALL_KEY` under **Environment Variables** for the environments you will use.
3. Redeploy after setting the key. Vercel will provide the public website URL; `/tips/` opens the match section and can be shared or added to a TV channel's Tips area.
4. If the TV platform accepts embedded pages, use the deployed URL in its website/embed field. Whether an iframe can be displayed depends on the TV platform.

Never put an actual API key in browser code or commit it to GitHub. `.env.example` is only a placeholder.

## Data behavior

- Fixtures, live scores, standings and match predictions are requested from API-FOOTBALL through `api/football.js`; the key remains server-side.
- The site shows a short refresh interval, the Africa/Dar_es_Salaam timezone and a visible status message.
- A provider error or missing key is shown in the page, with demo samples clearly labeled rather than represented as live data.
- Analysis percentages are provider predictions when present. They are estimates, not guaranteed results or betting advice.
- API availability, coverage, season support and request limits depend on the API provider and account plan.


## Direct navigation

Vercel rewrites clean paths to the single-page app: `/home`, `/live`, `/matches`, `/leagues`, `/analysis`, `/tips`, `/news` and `/profile`. Match analysis can be shared with `?league=...&match=...`. News and account-specific profile features remain clear placeholders until verified providers and a secure account system are connected.
