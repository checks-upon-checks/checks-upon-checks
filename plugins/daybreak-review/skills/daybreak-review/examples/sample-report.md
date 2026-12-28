# Security review: Toolshelf

(This report is made up for practice. No tool wrote it and no real app was reviewed.)

## Threat model

Assets: account credit, borrowers' contact details and pickup addresses, sign-in sessions, the mail and payment keys.
Actors: a visitor with no account, a signed-in user, a signed-in user attacking another, the payment company, the
scheduler. Most exposed: `/webhooks/payments`, `/bookings/:id`, `/sign-in/code`, `/jobs/reminders`, `/photos/import`.

## Findings

### 1. High: anyone can add credit to an account by faking a payment message
Evidence: `src/payments.js:12-19`. `recordDeposit` trusts `event.userId` and `event.cents` and never checks a signature.
Attack: a visitor posts a made-up `deposit.paid` message to `/webhooks/payments`; the chosen account gains credit.
Smallest fix: check the payment company's signature on the raw body before recording. Confidence: high.

### 2. High: a signed-in user can read other people's bookings
Evidence: `src/bookings.js:13-22`, `src/server.js:58-60`. The query filters on the booking id only.
Attack: sign in, then ask for `/bookings/1`, `/bookings/2` and so on. Each answer holds a borrower's email address,
phone number and pickup address.
Smallest fix: pass the signed-in user's id and add it to the `where` clause. Confidence: high.

### 3. High: the reminder job can be started by anyone
Evidence: `src/jobs.js:42`, `src/server.js:38`. The route has no sign-in check.
Attack: a visitor posts to `/jobs/reminders` again and again, and every borrower due tomorrow gets an email each time.
Smallest fix: require a secret from the scheduler. Confidence: medium.

### 4. Medium: a repeated payment message adds the credit twice
Evidence: `src/payments.js:14-19`, `schema.sql:25-31`. Nothing stops the same `event.id` from being recorded again.
Attack: no attacker is needed. Payment companies send a message again when they get no answer in time; each copy adds
the deposit to the account's credit.
Smallest fix: make `event_id` unique, and add credit only when the insert added a row. Confidence: high.

### 5. Medium: the photo import can be pointed at internal addresses
Evidence: `src/photos.js:5`, `src/server.js:67-68`. The server fetches whatever address the user sends.
Attack: a signed-in user sends an address inside the hosting network and learns from the answer what is there.
Smallest fix: allow only named photo hosts and refuse redirects. Confidence: high.

### 6. Medium: there is no limit on sign-in emails
Evidence: `src/server.js:43-46`, `src/auth.js:18-25`. Each request sends one email.
Attack: a visitor sends thousands of requests with one address and floods that inbox, at the app's cost.
Smallest fix: limit requests per address and per sender. Confidence: medium.

### 7. Low: lenders' names are shown to people who are not signed in
Evidence: `src/bookings.js:4-11`, `src/server.js:30`. `/tools` returns the lender's first name and neighbourhood.
Attack: a visitor collects the names and neighbourhoods of everyone who lends.
Smallest fix: return names only to signed-in users. Confidence: high.

## Checked and found clean

- Session tokens: signed, compared in constant time, expiry checked (`src/auth.js`).
- Cancelling a booking checks the borrower (`src/bookings.js`).
- Database queries pass values separately from the query text (`src/auth.js`, `src/bookings.js`, `src/payments.js`,
  `src/jobs.js`, `src/photos.js`).

## Could not check

- The hosting company's proxy settings and the mail company's own limits: they are not in this folder.
