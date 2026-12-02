# Experience-Based Testing: Booking Feature

**Application:** `airbnb-clone-ts` (Vite dev server on `localhost:5173`, `json-server` API on `localhost:3001`)
**Feature under test:** Creating and viewing a booking (`/bookings/add` and `/bookings`)
**Browser:** Google Chrome, driven by a Playwright script (`evidence/booking-tests.mjs`) so each step is repeatable.
**Source reviewed:** `AddBooking.tsx`, `Bookings.tsx`, `BookingContext.tsx`, `RentalContext.tsx`, `Home.tsx`.

## Step 1: Error Guessing

1. **Bookings may be lost on page refresh.** Similar sites store reservations on a server. This app might only keep them in memory.
2. **The form may accept invalid input**, such as zero or negative guests, a blank guest count, or a date in the past.
3. **The rental dropdown may be empty or may not match what is displayed**, for example if the rental list is only loaded on another page.

## Step 2: Exploratory Testing

**Charter:** Explore the Add Booking form and Bookings list to find out whether a user can book a rental with valid and invalid inputs and see the correct booking afterward.

| What I Tried | What Happened | What I Decided to Try Next |
| --- | --- | --- |
| Opened Home, clicked Add Booking, left the rental dropdown on its first option (Cozy Cabin), entered 2030-06-01 and 2 guests, submitted, then opened Bookings. | Dropdown listed 10 rentals. Bookings showed `Rental: Date: 2030-06-01 Guests: 2`. **The rental name was blank** even though "Cozy Cabin" was displayed in the dropdown. | Choose a rental explicitly to see whether the name is saved. |
| Selected "Luxury Villa" explicitly, date 2030-06-02, submitted. | Booking shown as `Rental: Luxury Villa Date: 2030-06-02 Guests: 1`. Both bookings appear in the list. | Submit with the date empty. |
| Submitted with an empty date. | Browser blocked the submit (required field). No booking created. | Try odd guest counts. |
| Guests = 0, -3, 2.5. | Browser validation blocked all three. No booking created. | Try a blank and a very large guest count. |
| Guests left blank. | **Booking was created** with an empty guest count: `Guests:`. | Try a very large count and a past date. |
| Guests = 1000. | Booking created with 1000 guests. No upper limit. | Past date. |
| Date = 2000-01-01. | Booking created for a date in the past. | Check the rental list when opening the form directly. |
| Opened `/bookings/add` directly by URL. | Rental dropdown had **0 options**. Rentals only load when Home is visited first. | Check persistence and feedback. |
| Created a booking, then reloaded the Bookings page. | Booking list was empty. Bookings are lost on refresh. | Submit twice, check feedback after submit. |
| Clicked Confirm Booking twice in a row. | Two identical bookings were created. | Look at what the user sees after submitting. |
| Submitted a valid booking and watched the page. | Page stays on the form with the old values. **No confirmation message and no redirect.** | Stop; record future ideas below. |

**Ideas for future sessions:** search box behavior on Home; rental cards (no "Book" button linking a card to the form); API-down behavior on Home (page showed no rental cards and no error message); keyboard-only use of the form; mobile layout; booking the same rental on the same date.

## Step 3: Checklist-Based Testing

| Check | Result | Notes |
| --- | --- | --- |
| Rental dropdown lists all rentals after visiting Home first. | Passed | 10 rentals shown. |
| Rental dropdown lists rentals when Add Booking is opened directly by URL. | Failed | 0 options. Rentals are only fetched on Home. |
| A booking made with the default dropdown selection saves the rental name. | Failed | Rental saved as blank. State starts as `""` and is never set unless the user changes the dropdown. |
| A booking made with an explicitly selected rental saves that rental name. | Passed | "Luxury Villa" saved correctly. |
| Empty date is rejected. | Passed | Blocked by the `required` attribute. |
| Guests of 0, negative, or decimal are rejected. | Passed | Blocked by browser validation (`min="1"`, step). |
| Blank guest count is rejected. | Failed | Booking created with empty guests. |
| Date in the past is rejected. | Failed | 2000-01-01 accepted. |
| Unreasonably large guest count is rejected. | Failed | 1000 accepted. |
| Submitting shows a confirmation to the user. | Failed | No message, no redirect. |
| Bookings remain after a page refresh. | Failed | List empty after reload. |
| Bookings page shows a helpful message when there are no bookings. | Failed | Page is completely blank. |
| Double-clicking submit does not create duplicates. | Failed | Two identical bookings created. |

## Step 4: Acceptance Testing

| Given, When, Then | Result | Notes |
| --- | --- | --- |
| Given I am on the Add Booking form, when I choose "Luxury Villa", enter a future date and 2 guests, and click Confirm Booking, then a booking for Luxury Villa with that date and 2 guests appears on the Bookings page. | Passed | Worked when the rental was explicitly selected (tested with 1 guest and date 2030-06-02; the same code path handles 2 guests, which was tested on the default rental). |
| Given I am on the Add Booking form and I leave the rental on the first option shown (Cozy Cabin), when I submit a valid date and guest count, then the Bookings page lists "Cozy Cabin". | Failed | Bookings page shows `Rental:` with no name. |
| Given I have just clicked Confirm Booking with valid details, when the booking is saved, then I see a confirmation message or am taken to my bookings. | Failed | Form stays unchanged, no feedback. |
| Given I have made a booking, when I refresh the page or return later, then my booking is still listed. | Failed | List is empty after refresh. |
| Given I open the Add Booking page by its URL, when the page loads, then I can choose from the available rentals. | Failed | Dropdown is empty. |

## Summary of Defects Found

1. Default rental selection saves a blank rental name (`AddBooking.tsx` initial state `rental: ""`).
2. Rental list is empty unless Home was visited first (rentals fetched only in `Home.tsx`).
3. No confirmation after submit, and double submit creates duplicates.
4. Bookings are stored only in React state, so they vanish on refresh.
5. Missing validation: blank guest count, past dates, no upper guest limit.
6. Empty Bookings page has no message.

## How to Reproduce

```bash
cd airbnb-clone-ts
npm install
npx json-server --watch db.json --port 3001 &
npm run dev &
# in another directory: npm i playwright-core, then
node evidence/booking-tests.mjs   # requires Google Chrome installed
```

## AI Transparency

An AI assistant (Kiro) wrote the Playwright script, ran it against the app, and drafted this report from the script's output and a review of the source code. Results above come from that run.
