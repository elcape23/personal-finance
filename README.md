# Personal Finance

A mobile-first wallet for spending, bills and payment methods. The [Wallet Finance POC](https://claude.ai/artifact/32PSgk8H5m87yxrPcsmqNt) is the source of truth for how it looks and behaves. The expenses live in a Notion database: the app reads them from there and saves changes back.

## Set up

1. In Notion, open the expenses database, then ••• → Connections, and add the app's connection.
2. Put the connection's token in `.env.local` as `NOTION_TOKEN=…`.
3. Run `npm install`, then `npm run set-login` once for each person. It can also save the settings to Vercel.
4. Run `npm run dev` and open http://localhost:3000.

Adding a transaction or marking a bill as paid changes the real Notion data, also when running locally.

## Where things are

- `src/app/(app)`: one folder per screen, all behind the login
- `src/app/login`: the sign-in screen
- `src/components`: shared UI, the bar chart and the sheets
- `src/app/globals.css`: design tokens (colors for light and dark, text sizes, corners) and motion
- `src/lib/notion.ts`: the only place that talks to Notion
- `src/lib/data.ts`: what the screens read, cached
- `src/lib/actions.ts`: signing in, adding a transaction and paying a bill
- `src/lib/session.ts`: who is signed in
- `src/lib/spending.ts`: periods, groupings and comparisons
