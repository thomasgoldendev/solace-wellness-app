# Solace

Cross-platform habit tracking and wellness app built with **Expo (React Native)**, **TypeScript**, and **Supabase**.

## Features

- **Habit Tracking** — Create, edit, archive, and search daily, weekly, monthly, or weekday-scheduled habits with categories and haptic check-ins.
- **Streaks & Analytics** — Derived streaks, habit strength scores, badges, a 13-week heatmap, and a 7-day Wellness Score.
- **AI Wellness Coach** — Personalized coaching insights powered by Anthropic Claude through a server-side Supabase Edge Function (API keys never ship in the client).
- **Accounts & Cloud Sync** — Email/password and Google OAuth authentication with encrypted token storage (Keychain / Keystore) and Postgres Row-Level Security (RLS).
- **Reminders & Themes** — Local scheduled notifications per habit, offline-first caching, light/dark themes, and full JSON data export + in-app account deletion.

## Tech Stack

- **Mobile / Web:** Expo SDK 56 · React Native · TypeScript · Zustand · `react-native-svg`
- **Backend:** Supabase (Auth, PostgreSQL + RLS, Deno Edge Functions) · Anthropic Claude API
- **Observability & Builds:** Sentry · Jest · ESLint · EAS Build

## Getting Started

```bash
npm install
npm start          # Expo dev server (iOS / Android / Web)
```

### Environment Variables

Copy `.env.example` to `.env` and configure your Supabase project:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
EXPO_PUBLIC_SENTRY_DSN=
```

Without Supabase credentials configured, the app runs in local demo mode.

### Backend Setup

1. Run `supabase/schema.sql` in the Supabase SQL Editor to create tables (`habits`, `profiles`, `ai_usage`) and RLS policies.
2. Enable Google OAuth under **Authentication → Providers** if needed (`solace://auth/callback`).
3. Deploy the Edge Functions and set the server-side Anthropic secret:

```bash
npx supabase functions deploy ai-insight --project-ref <your-project-ref>
npx supabase functions deploy delete-account --project-ref <your-project-ref>
npx supabase secrets set ANTHROPIC_API_KEY=<YOUR_ANTHROPIC_API_KEY>
```

## Scripts

```bash
npm run typecheck  # TypeScript check
npm run lint       # ESLint
npm test           # Jest unit tests
npm run format     # Prettier
```

## Project Structure

```text
App.tsx                 App shell, auth/onboarding gate, tab navigation
src/
  theme.ts useColors.ts Light/dark color palettes and theme hook
  store.ts              Persisted Zustand state store
  streaks.ts            Derived streak, strength, and badge calculations
  supabase.ts auth.tsx  Supabase client and AuthProvider
  sync.ts ai.ts         Cloud sync and AI insight client
  reminders.ts export.ts Local notifications and JSON export
  SolaceMark.tsx ui.tsx Brand SVG mark and shared UI primitives
  screens/              Home, Habits, HabitDetail, Health, Progress, Profile,
                        Auth, Onboarding, Paywall, SetNewPassword
supabase/
  schema.sql            Database schema and Row-Level Security policies
  functions/            Deno Edge Functions (ai-insight, delete-account)
scripts/                SVG-to-PNG icon and store asset generators
docs/                   Static legal pages (index, privacy, terms)
```

## Builds (EAS)

```bash
npm install -g eas-cli && eas login
eas build --profile preview --platform android
eas build --profile production --platform all
```

## Legal & Disclaimer

See [PRIVACY.md](./PRIVACY.md) and [TERMS.md](./TERMS.md).

> Solace provides general wellness information only and is **not medical advice**.
