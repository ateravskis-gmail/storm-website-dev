# Event admin

Set the server-only `EVENTS_ADMIN_PASSWORD` environment variable to a strong shared password before using `/admin/events`. The admin area stays locked if the variable is absent. Do not use a `NEXT_PUBLIC_` variable. Changing the password invalidates existing access cookies.

Webinar listings are stored in Neon. Featured images are stored in Vercel Blob. Visitors register on Zoom; Zoom sends confirmation and reminder emails.

For local development, put `EVENTS_ADMIN_PASSWORD`, `DATABASE_URL`, and `BLOB_READ_WRITE_TOKEN` in `.env.local` and restart the server. The admin routes are marked noindex.
