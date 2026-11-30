# Alder & Paws Veterinary Hospital

A Vercel-ready website for a companion-animal hospital. The public files use HTML, CSS, and vanilla JavaScript. The Vercel function uses JavaScript and the Firebase Auth and Realtime Database REST APIs. No install command or frontend build is required.

## Preview the design

From the project folder, serve the static files with `python3 -m http.server 8080 --directory public` and open [localhost:8080](http://localhost:8080). The static preview serves the website and booking form. Saving requires the Vercel function and a configured Firebase project. Use `vercel dev` with the environment variables below for a local preview that can write to a staging database.

## Set up Firebase

1. Create a Firebase project and a Realtime Database. Copy the exact HTTPS database URL shown in the Firebase console. Use a dedicated database for this site, or merge the `appointments` rule with your existing rules and review any inherited permissions.
2. Enable the Email/Password sign-in provider. Create a dedicated Firebase Authentication user for the Vercel function using a dedicated email and a strong password. Copy its UID. The function uses this ordinary Firebase user with narrowly scoped database permissions.
3. Open [database.rules.json](database.rules.json), replace both occurrences of `REPLACE_WITH_BOOKING_USER_UID` with that UID, and publish the edited rules under Realtime Database → Rules. The database is closed by default. The booking user can create one record per UUID and retrieve a known record for safe retries. It cannot list appointments, overwrite an existing record, or delete records. Other users have no appointment access under the supplied rules.
4. Copy the Web API key from Firebase Project Settings. This identifies the Firebase project for its Auth API. Keep the booking password in Vercel’s sensitive environment variables.

## Deploy on Vercel

1. Import the extracted project root that contains `vercel.json`. Use the **Other** framework preset. The static output is `public` and `api/bookings.js` is the only Vercel Function. Select a supported Node.js runtime with built-in `fetch`.
2. Add these environment variables in Vercel. Use a dedicated Firebase project or database for previews so practice requests stay separate from real appointments.

   | Variable | Value |
   | --- | --- |
   | `FIREBASE_DATABASE_URL` | Exact root URL of the Firebase Realtime Database |
   | `FIREBASE_WEB_API_KEY` | Firebase project Web API key |
   | `FIREBASE_BOOKING_EMAIL` | Dedicated Firebase Authentication user |
   | `FIREBASE_BOOKING_PASSWORD` | Dedicated user password, stored as a sensitive value |

3. Deploy or redeploy after updating the environment. In Vercel Firewall, set a rate limit for POST requests to `/api/bookings`. Set a limit appropriate for the clinic’s expected traffic and test a retry behind the rule.
4. Submit a test request with synthetic details on the deployed URL. Verify that the on-screen reference matches the UUID under `appointments` in Firebase and the record has `status: pending`. Repeat the same payload and UUID to verify a single stored request. Verify that an unsigned database request is denied.
5. Assign a clinic staff member with authorized Firebase console access to review pending requests, contact owners, and manage status changes and data retention. Preferred times are request windows. The front desk confirms availability with the pet owner using the contact details supplied on the form.

## Edit the clinic and site content

- `public/assets/data.js` contains clinic name, address, phone, email, hours, map query, social contacts, timezone, booking schedule, and editable service, article, and team content. Enter WhatsApp as an international phone number and social profiles as full HTTPS URLs. Set the phone display label and the callable phone number together.
- `public/index.html` contains search-indexable text, visual sections and samples. When replacing the clinic name or changing the content catalog, update its static text and metadata as well. The form options and interactive detail panels use the shared data file. When editing service or veterinarian IDs, update the matching article/card attributes where applicable and the allowable values in `database.rules.json`.
- Set `isSample` to `false` after replacing sample clinic information. Replace illustrative team and facilities images and update the image descriptions and testimonial text before launching under a real clinic name. The current images were generated for this concept.
- Once the production domain is assigned, set an absolute URL for `og:image` and add `og:url` and a canonical URL in `public/index.html`.
- Booking dates use the clinic’s configured time zone. The sample schedule accepts preferred half-hour times Monday to Saturday from 9:00 AM through 5:30 PM Philippine time and dates up to 90 days ahead.

## Booking behavior

The form validates inputs, lets the pet owner review and edit, then submits a UUID-backed request to the Vercel Function. The function checks allowed fields, services, and appointment times before making a conditional Firebase write. A retry with the same UUID and details returns the existing receipt. Only a database acknowledgment or a verified existing record can produce a receipt. Saved requests live under `/appointments/{uuid}`. The function has no public listing or record lookup endpoint.

Official setup references

- [Firebase Authentication REST API](https://firebase.google.com/docs/reference/rest/auth/)
- [Firebase Realtime Database rules](https://firebase.google.com/docs/database/security)
- [Firebase conditional writes](https://firebase.google.com/docs/database/rest/save-data)
- [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json)
- [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

## Verification performed

- Chromium interaction and layout checks at 320, 390, 412, 768, 1024, 1100, and 1440 CSS pixels, including iPhone and Android viewport emulation.
- Automated axe checks for the homepage and booking dialog at phone and desktop widths.
- Firebase Auth and Realtime Database emulator tests for successful writes, repeated and concurrent requests, invalid dates, invalid payloads, and denied reads, updates, and deletes.
- A browser-to-emulator booking test deliberately dropped the first receipt, retried the request, and verified that the same reference was recovered.

A live Vercel deployment and a production Firebase database still require the setup above.
