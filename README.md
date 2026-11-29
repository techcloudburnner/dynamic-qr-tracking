# LocalReach

A dynamic QR and Code-128 management workspace for Custom Logic Innovation. Built with Next.js App Router, React, PostgreSQL, and Drizzle ORM.

## What works

- Create and edit clients and sticker campaigns across water bottles, tea cups, clothing tags, PVC inserts, and custom media.
- Generate a permanent `/r/{item-code}` tracking link. Updating its destination does not change the printed QR or barcode.
- Create active, paused, or scheduled campaigns. Scheduled links become available at their launch time.
- Track total and estimated unique scans, device types, timestamps, and approximate cities when trusted hosting headers are available.
- Export labeled or unlabeled QR and Code-128 images as SVG or 300-DPI PNG. QR PNG exports are 1200 pixels wide.
- Search and filter QR codes, sort by scans, paginate, copy links, and export campaign CSV reports.
- View daily trends, medium distribution, device breakdowns, top campaigns, and the latest scan activity.
- Give clients private read-only reports at `/share/{token}`. Reports refresh every five seconds; the admin workspace refreshes every eight seconds.
- Save workspace details and notification preferences to PostgreSQL.

## Local setup

1. Set `DATABASE_URL` in `.env` to a PostgreSQL connection string.
2. Install dependencies with `npm install`.
3. Apply the schema with `npx drizzle-kit push` after PostgreSQL is available.
4. Use `npm run dev` for development, or `npm run build` for a production build.

The platform-managed preview starts the production server and checks `/api/health` automatically.

### Optional environment variables

- `NEXT_PUBLIC_APP_URL`: the canonical public application origin, for example `https://qr.yourdomain.com`. Keep this domain stable after printing stickers. If omitted, exports use the request origin and browser previews use the current origin.
- `TRACKING_SALT`: a stable, private salt for one-way visitor hashes. Set a unique value before deployment. Changing it changes estimated unique-visitor identities.

## Sample data

The first workspace load initializes 12 example clients, 24 campaigns, and sample scan history. This is demonstrative data, not actual customer traffic. Initialization is protected by a database transaction and advisory lock. New campaigns, edits, and real scans are persisted normally. Deleting a campaign also removes its scan logs; the demo is not reseeded after deletion.

## Tracking details

`GET /r/{code}` checks campaign availability, records a scan with one database insert, and responds with an uncached HTTP 302 redirect. Known bots, HEAD requests, paused campaigns, and not-yet-launched campaigns are not counted. Testing a tracking link in an ordinary browser counts as a scan.

Unique counts are estimates based on a one-way hash of IP and user-agent information. Raw IP addresses are not stored. Shared devices, changing networks, and privacy tools affect the estimate. Approximate locations require a hosting provider that supplies trusted geolocation headers; otherwise the city is `Unknown`.

## Deployment notes

This implementation is an owner-workspace preview, not an authenticated multi-tenant platform. Add authentication and authorization around the dashboard and management APIs before exposing administrative access on a public production deployment. Public tracking routes and tokenized read-only client reports should remain accessible. A report token is a bearer link: anyone with it can view that client's aggregate report.

Use HTTPS, a stable public domain, database backups, a private tracking salt, trusted proxy headers, and rate limits for a public rollout. Do not print localhost links; print using your deployed application domain.

## Validation

The project is validated using Next.js route type generation, TypeScript without emit, a production build, and the platform healthcheck. Browser smoke testing covers QR creation, dynamic destination changes, scan and unique counting, paused and scheduled behavior, PNG/SVG exports, read-only reports, navigation, and mobile overflow.
