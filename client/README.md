# Travel Budget Planner

A React and TypeScript trip planner with a draggable Three.js globe, a live cost breakdown and saved budgets. The browser app runs independently of the optional server in this repository.

## Run locally

Use Node.js 24. From the repository root, run the following commands in a terminal.

```sh
cd client
npm ci
npm run dev
```

If PowerShell blocks npm scripts, use `npm.cmd ci` and `npm.cmd run dev` in the client folder. Open the local address shown by Vite.

## Check and deploy

From `client`, run `npm test` and `npm run build`. Use `npm run preview` to check the generated site. On Vercel the app root is `client` and Vite outputs `dist`. The interface uses hash routes so deep links work with static hosting.

## What the estimate includes

- Pick origin, destination, month, days and travelers. A five-day trip includes four nights.
- Compare different months, room prices, travel modes and group budgets. Check local schedules before relying on an estimate.
- All calculations use INR internally. The other display currencies use fixed conversion rates. Sample fares and seasonal prices are estimates, not live booking offers. Type a quote to override a fare or room rate.
- Saved plans, preferences, favorites and the current draft stay in browser storage. Older saved trip summaries remain readable. Printing and JSON export are available from a saved plan.
- Built-in places work without a search API. Additional city queries use Open-Meteo geocoding. The app does not require an API key.

## Rendering

The globe loads separately from the planner, pauses offscreen and follows the device's reduced motion setting. The same scene is available as a static fallback without WebGL. The atlas uses Natural Earth geography from world-atlas. Image sources are in [credits](public/credits.txt).
