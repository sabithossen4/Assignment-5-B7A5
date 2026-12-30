# FixItNow API integration

The browser calls the same-origin /api route. The Next.js handler forwards requests to [Render](https://fixitnow-backend-35hi.onrender.com/api/v1) or API_BASE_URL. See the [Postman collection](https://github.com/sabithossen4/Fixitnow_Backend/blob/main/postman/FixItNow.postman_collection.json) for the original backend.

| UI | Upstream method and path | Data or action |
| --- | --- | --- |
| Shell, Auth, proxy.ts | POST /auth/register, POST /auth/login, GET /auth/me | name, email, password and role at registration. Login uses email and password. The server stores the JWT in a two-hour HttpOnly SameSite=Lax cookie, secure on HTTPS. POST /api/logout expires it locally. |
| Home, Discovery | GET /categories, GET /services, GET /technicians | q, type, location, minPrice, maxPrice, rating. Sort results by rating or price locally. |
| Profile, Technician reviews | GET /technicians/:id | User, bio, skills, services, future availability and ratings. |
| Profile | POST /bookings | serviceId, availabilitySlotId, address, optional notes |
| Customer | PATCH /users/me | name, phone, address, image |
| Customer, Jobs, Payment | GET /bookings, GET /bookings/:id, PATCH /bookings/:id/cancel | Booking list, checkout eligibility and cancellation with an empty object |
| Payment, Outcome | POST /payments/create, POST /payments/confirm | Send bookingId for an accepted booking. Mount Elements with the returned client secret. Confirm with Stripe.js. Success, failure and cancel pages send paymentId to verify the actual state with Stripe via the API. Only COMPLETED means paid. |
| Customer, Jobs | GET /payments, POST /reviews | Payment history and completed booking review with bookingId, rating and optional comment |
| Technician | GET and PUT /technician/profile | location, experience, skills, optional bio and HTTPS image |
| Technician | GET and POST /technician/services, PATCH /technician/services/:id | title, description, categoryId, price, isActive |
| Technician | GET and PUT /technician/availability, PATCH /technician/availability/:id | Create startTime and endTime with UTC offset. Toggle isAvailable for unbooked future slots. |
| Technician, Jobs | GET /technician/bookings, PATCH /technician/bookings/:id | status follows REQUESTED → ACCEPTED or DECLINED, then PAID → IN_PROGRESS → COMPLETED |
| Admin | GET /admin/users, PATCH /admin/users/:id | Search and paginate non-admin accounts locally. Set status to BANNED or ACTIVE. |
| Admin | GET /admin/categories, POST /admin/categories, PATCH /admin/categories/:id | name, description, isActive |
| Admin | GET /admin/bookings | Monitor recent jobs and sum PAID, IN_PROGRESS and COMPLETED totals. Cancelled jobs are excluded. This measures paid job volume, not net settlement. |

## Production smoke tests

Use https://fixitnow-b7a5.vercel.app as the browser origin. Verify guest redirects, all three account roles and the booking lifecycle in separate sessions. Start with a future time slot and an active service. After acceptance, test a cancelled checkout, a declined test card and a successful Stripe sandbox payment. Check that the payments table has one completed payment for the successful booking, starting the job prevents cancellation, and only one review is accepted after completion.

To validate the scheduler release, save an HTTPS photo on a technician profile, block an empty future slot, verify that the public profile shows the disabled time, then reopen it. An occupied slot must reject reopening. A 404 on PATCH /technician/availability/:id indicates the route is missing on the deployed API. A 400 when adding image to an otherwise valid profile may indicate the original strict profile schema is still running.

## Verification and errors

The route guard verifies identity with /auth/me for protected pages. Role mismatches redirect to the signed-in dashboard. The backend enforces permission and ownership on each request. Mutations require the same origin and X-Fixit header. The API client unwraps data, shows field errors from errorDetails and reports failures via inline alerts or status messages. Queries refresh after mutations. A conflicting booking or duplicate review is rejected by the API. The browser remembers submitted review IDs on this device because the booking list omits review details.

Profile image updates, blocking and reopening available slots, and displaying booked slots as disabled require the corresponding technician, availability and catalog modules on the backend. The original catalog omits unavailable times. No customer details are required for public slot display.
