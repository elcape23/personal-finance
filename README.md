# Personal Finance

A mobile-first wallet for spending, bills and payment methods. The [Wallet Finance POC](https://claude.ai/artifact/32PSgk8H5m87yxrPcsmqNt) is the source of truth for how it looks and behaves. Everything runs on sample data.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

- `src/app`: one folder per screen
- `src/components`: shared UI, the bar chart and the pay sheet
- `src/app/globals.css`: design tokens (colors for light and dark, text sizes, corners) and motion
- `src/lib/data.ts`: the only place pages read data from; replace its functions to connect real data
- `src/lib/dates.ts`: `TODAY` is pinned to 3 December 2026 to match the sample data
- `src/lib/spending.ts`: periods, groupings and comparisons
