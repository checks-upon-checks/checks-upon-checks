# Toolshelf (made up)

This is not a real product. It is a small made-up app, written for practising a code review, and it is not safe to use.
Never run it, deploy it or copy code from it.

Neighbours lend each other tools. A lender lists a tool; a borrower signs in with a code sent by email, books the tool
and pays a deposit by card. The deposit becomes credit on the borrower's account.

- Node.js, one HTTP server, no framework. It starts at `src/server.js`.
- Data is in PostgreSQL. There are no row-level rules in the database: the code decides who may read what.
- A payment company sends a signed message to `/webhooks/payments` when a deposit is paid.
- A scheduler outside the app calls `/jobs/reminders` once a day.
