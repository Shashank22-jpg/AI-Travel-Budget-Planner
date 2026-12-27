# Travel Budget Planner

A React and TypeScript trip planner with an animated Three.js landscape, a live cost breakdown and saved budgets. The browser app runs independently of the optional server in this repository.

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

- Pick origin, destination, departure date, days and travelers. A five-day trip includes four nights.
- Compare different months, room prices, travel modes and group budgets. Check local schedules before relying on an estimate.
- All calculations use INR internally. Converted totals use public Frankfurter reference rates with a dated local fallback.
- Saved plans, preferences, favorites and the current draft stay in browser storage. Older saved trip summaries remain readable. Printing and JSON export are available from a saved plan.
- Built-in places work without a search API. Additional city queries use Open-Meteo geocoding. The app does not require an API key.

## Prices and booking

- The Train fares page at `#/trains` shows published fare examples for direct services. The source pages in `src/data/fares.ts` supply one-way INR fares per person, with separate records for each direction. ConfirmTkt searches use the selected stations and travel date. redBus lists minimum fares across operators. Always confirm the service, date, price and availability with the provider.
- A return defaults to the outward fare. Select another published class where available or enter the final group total in INR. The latter includes all fees and replaces the whole travel calculation. Dates, route, journey type and group size affect which totals can be reused.
- Hotel and activity sources are linked in `src/data/listings.ts`. Room rates respect the recorded stay period and occupancy. Ticket prices apply to every traveler. Foreign prices convert to INR when added. Enter the provider’s final hotel total to account for taxes and fees.
- To refresh the reference data, verify each service, class, station pair and provider price against the linked page. Update the check date with the records, test each route and run the test suite. No partner feed or automatic reservation is involved.
- When a published price is unavailable, the planner labels its own estimate. Additional costs such as food and local transport are adjustable.

## Rendering

The globe loads separately from the planner, pauses offscreen and follows the device's reduced motion setting. A static globe is available without WebGL. The atlas uses Natural Earth geography from world-atlas. Image sources are in [credits](public/credits.txt).
