# DriveWise – Vehicle Fuel & Expense Tracker

DriveWise is a production-ready full tank mileage tracker that helps motorists log fuel fill-ups (manual entry or screenshot upload + OCR), every running expense, and servicing reminders. It calculates km/L, rupee-per-kilometre, cost breakdowns, and pushes maintenance alerts for any number of vehicles.

## ✨ Highlights

- **Supabase Auth + secure profiles** – email/mobile login, signup, and password reset. Each user owns their Supabase row-level secured data.
- **Vehicle garage** – add bikes, cars, or fleets with odometer baselines, fuel type, and last servicing cost.
- **Fuel log engine** – upload pump screenshots or PDFs for OCR via `tesseract.js`, capture density, enforce “Full Tank” validation, and store signed receipt URLs in Supabase Storage.
- **Expense + maintenance tracking** – log servicing, tolls, parking, insurance, and misc costs with odometer references.
- **Analytics dashboards** – lifetime mileage cards, reminder banners, mileage & cost charts, daily spending bars, timeline feeds, and 7–180 day custom reports.
- **Reminder engine** – configure time-based (N months) and odometer-based (N km) servicing reminders per vehicle.
- **Backup & restore** – export JSON backups, CSV summaries, or import data to instantly sync a new device.

## 🧱 Tech Stack

| Layer        | Stack                                                                 |
|--------------|-----------------------------------------------------------------------|
| Frontend     | React 18, TypeScript, Vite, Tailwind CSS, React Router, React Hook Form, Zod |
| Auth & DB    | Supabase (PostgreSQL + Row Level Security + Storage)                  |
| Charts       | Recharts                                                              |
| OCR          | `tesseract.js` (in-browser extraction of odometer + litre values)     |
| Toasts / UX  | React Hot Toast, custom modal + form components                       |

## 📂 Project Structure

```
src/
  components/
    dashboard/      # summary cards, charts, timeline
    forms/          # vehicle, fuel, expense, reminder modals
    layouts/        # auth + app shells
    ui/             # reusable button/card/input primitives
  context/          # Supabase auth provider
  hooks/            # useVehicles + useVehicleData data hooks
  pages/            # login/signup, dashboard, reports, vehicles, export, settings
  services/         # Supabase CRUD + snapshot builder
  types/            # domain models (vehicles, fuel logs, reminders)
  utils/            # calculations, OCR helper
supabase/
  schema.sql        # complete PostgreSQL / Supabase DDL
```

## 🛢 Database Schema & API

All tables plus indexes/policies live in [`supabase/schema.sql`](supabase/schema.sql). Run the file inside Supabase SQL editor to create:

- `profiles` – mirrors `auth.users`, tracks onboarding completion.
- `vehicles` – vehicle metadata (type, fuel, odometer, servicing cost).
- `fuel_logs` – full/partial tank entries with density, screenshot URL, OCR source.
- `expense_logs` – maintenance + misc costs with categories.
- `reminder_settings` – user-defined time/km intervals + last servicing snapshot.
- `export_audits` – optional logging of backup actions.

Row Level Security should restrict each table to `auth.uid() = user_id`. Create Supabase Storage bucket `drivewise-uploads` (private) for receipt uploads.

### Service Layer

`src/services/trackerService.ts` exposes the “API routes” used by the frontend:

- `fetchVehicles`, `upsertVehicle`, `deleteVehicle`
- `fetchVehicleBundle` (vehicles + fuel logs + expenses + reminders)
- `recordFuelLog`, `recordExpenseLog`, `uploadReceiptImage`
- `upsertReminderSetting`
- `buildDashboardSnapshot` (calculations via `utils/calculations.ts`)
- `exportUserData`, `importUserData`

These functions map 1:1 to Supabase queries, giving the project a clear backend boundary even while using Supabase directly.

## 🚀 Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables** – create `.env` (never commit) with your Supabase project details:
   ```bash
   VITE_SUPABASE_URL=https://<project>.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Provision Supabase**
   - Run `supabase/schema.sql` in the SQL editor.
   - Enable Row Level Security on all tables (included in script if desired).
   - Create storage bucket `drivewise-uploads` (private) for receipts. Grant authenticated users upload + signed URL permissions.

4. **Run locally**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:5173`, sign up, complete onboarding, and add your first vehicle.

5. **Build / preview**
   ```bash
   npm run build && npm run preview
   ```

## 📊 UI & Feature Overview

| Screen            | Highlights                                                                 |
|-------------------|-----------------------------------------------------------------------------|
| Onboarding        | Motivational hero, fuel density info, optimisation guide, “Add Vehicle” CTA |
| Dashboard         | Vehicle selector, lifetime stat cards, reminder banners, timeline, charts, quick actions |
| Fuel Log Modal    | Manual fields + OCR upload, density capture, Full Tank validation, secured storage |
| Expense Modal     | Maintenance/toll/parking/insurance logging                                  |
| Reminder Modal    | Time & kilometre intervals, last service odometer/date inputs                |
| Reports           | Custom date range, presets (7–180d), mileage line chart, daily spend bars, table exports |
| Vehicles          | Garage overview, edit/delete, quick jump to dashboard                       |
| Export            | JSON backups, CSV summary, import/restore with merge                         |
| Settings          | Profile info, password reset trigger, reminder guidance                     |

## 🔐 Deployment Notes

- Deploy the Vite build to Netlify, Vercel, Render, or any static host. Copy the Supabase env variables into the hosting provider.
- In Supabase **Authentication → URL Configuration**, add your deployed domain for email magic-link and password-reset redirects.
- Receipts live in Supabase Storage; ensure you configure access policies to allow uploads + signed URLs for authenticated users only.

## 🧪 Scripts

| Command           | Description                         |
|-------------------|-------------------------------------|
| `npm run dev`     | Start Vite dev server               |
| `npm run build`   | Production build                    |
| `npm run preview` | Preview production bundle locally   |
| `npm run lint`    | Run ESLint                          |

## ⚠️ Notes

- OCR uses `tesseract.js` inside the browser; high-quality screenshots yield better autofill accuracy. Users can always correct values manually.
- Mileage requires two consecutive **full tank** entries. Partial top-ups are logged but skipped from the mileage trend.
- Export/import merges data by primary key, so you can move entire histories between Supabase projects or devices safely.

Happy hypermiling! 🏎️💨
