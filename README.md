# FixItNow Frontend

Find a local technician, choose a visit time and pay for an accepted booking. This is the Assignment 5 client for the [FixItNow API](https://github.com/sabithossen4/Fixitnow_Backend).

## Production

[Open FixItNow](https://fixitnow-b7a5.vercel.app) · [Sign in](https://fixitnow-b7a5.vercel.app/auth/login) · [Browse services](https://fixitnow-b7a5.vercel.app/services)

The production frontend runs on Vercel with the Render API and Stripe sandbox. The payment screen is for test transactions only. No real card details should be entered. The [integration guide](API_INTEGRATION.md) lists the required backend modules and deployment checks.

## Run locally

Use Node.js 22 LTS or newer and npm. From the repository root run `npm ci`. Copy `.env.example` to `.env.local` and set the following variables.

| Variable | Purpose |
| --- | --- |
| API_BASE_URL | Server-only upstream base. Defaults to https://fixitnow-backend-35hi.onrender.com/api/v1. Use http://localhost:5000/api/v1 for a local API. |
| NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY | Stripe sandbox publishable key beginning with pk_test_ from the same account used by the API. Set before building. |

Run `npm run dev` and open http://localhost:3000. For production verification run `npm run typecheck`, `npm run build` and `npm start`. For Vercel import the repository root with the Next.js preset, set both variables and deploy. Rebuild after changing the publishable key. Keep database credentials, signing secrets, Stripe secret keys and passwords out of this project.

## Using the app

- Search services or technicians by category, name, location, rating and price. Prices are in BDT and visits use Bangladesh time.
- Register a technician, create a professional profile, publish a service and add future time slots. Manage requests in the technician dashboard.
- Register a customer in a separate browser session. Select a service and slot, enter the visit address and request a booking. Once accepted, open Bookings → Pay now → Continue to Stripe.
- In Stripe test mode use 4242 4242 4242 4242 for success or 4000 0000 0000 0002 for a decline with a future expiry and any three-digit CVC. Cancelling checkout leaves the booking available for retry. Booking cancellation is separate and does not issue an automatic refund.
- After payment, start and complete the job as the technician. The customer can then submit one review. Payment history is in the customer dashboard.
- Sign in as sabithossen.dev@gmail.com with the administrator password supplied privately. Review paid volume, manage accounts and categories, and inspect bookings. Admin registration is unavailable.

## Architecture

Next.js App Router and TypeScript provide page routing and server-side session checks. Tailwind CSS and shared components provide responsive forms, navigation, status badges, dialogs and tables. TanStack Query caches API results and refreshes booking status. Stripe Elements collects card details directly. See [the API integration map](API_INTEGRATION.md) for route contracts, errors and backend requirements.
