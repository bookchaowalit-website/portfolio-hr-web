# Requirements and acceptance criteria: portfolio-hr-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from `PRODUCT.md`, the code and the behaviour that the
tests already hold; it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom and what it must not claim: `PRODUCT.md`.

Tests in `e2e/` run in a browser; `npm test` starts them through `tests/browser-workflows.test.ts`.

## Acceptance criteria

### AC-01 Profile page

- **Given / when:** A visitor opens `/`.
- **Then:** The page shows the person's name, role and photo, then contact information, work experience, education, skills and the contact call to action.
- **Checked by:**
  - `e2e/hr.e2e.ts`: "the page shows the profile sections in order and the skip link reaches the content"
  - `tests/home.test.tsx`: "renders every section heading"

### AC-02 Contact goes through LinkedIn

- **Given / when:** A visitor looks for a way to get in touch.
- **Then:** Phone and email say to send a LinkedIn message, and the page has no `mailto:` or `tel:` link.
- **Checked by:**
  - `tests/home.test.tsx`: "routes contact through LinkedIn and publishes no mail or phone links"
  - `e2e/hr.e2e.ts`: "contact: no phone number or email is printed, people are sent to LinkedIn"

### AC-03 LinkedIn buttons

- **Given / when:** A visitor presses one of the four contact buttons.
- **Then:** The LinkedIn profile opens in a new tab that cannot reach back to this page.
- **Checked by:**
  - `e2e/hr.e2e.ts`: "the LinkedIn buttons open the profile in a new tab that cannot reach back to this page"

### AC-04 No phone number or email address published

- **Given / when:** A change is made to the repository.
- **Then:** No tracked text file that ships holds a phone number or email address that the scanner recognises. Images, fonts, the `tests/` folder, the lock file and the licence are not scanned (`e2e/` is), and older commits are outside this check.
- **Checked by:**
  - `tests/no-contact-details.test.ts`: "contains no third-party phone numbers or email addresses"
  - `tests/no-contact-details.test.ts`: "finds Thai and international phone numbers and email addresses in fixture text"
- **Not caught by a test:** contact details inside an image, and other personal data such as a messaging handle. Review those by hand.

### AC-05 Nothing is asked of the visitor

- **Given / when:** A visitor looks for a way to send data.
- **Then:** The site has no form and no server route, and asks the visitor for nothing. With a Sentry address set, errors are reported as AC-10 says.
- **Checked by:** no automated test yet; look at it by hand before a release.
- **Not caught by a test:** a form or route added later. Look for one in the review.

### AC-06 Contact cards on narrow phones

- **Given / when:** The page is opened at 320, 375 or 390 pixels wide.
- **Then:** The paragraph text in the contact cards does not overflow sideways.
- **Checked by:**
  - `e2e/hr.e2e.ts`: "every contact card keeps its text inside the card"

### AC-07 Unknown address

- **Given / when:** A visitor opens an address that does not exist.
- **Then:** The answer is status 404 with a "Page not found" page that leads back to the profile.
- **Checked by:**
  - `e2e/hr.e2e.ts`: "security headers, a real 404 page and a way back"
  - `e2e/hr.e2e.ts`: "it renders without errors or sideways scrolling"

### AC-08 Framing and referrer

- **Given / when:** A browser loads a page of this site.
- **Then:** The headers stop content type guessing, send only the origin to other sites (nothing from HTTPS to HTTP), and let only the site's own address, bookchaowalit.com and its subdomains show the site in a frame.
- **Checked by:**
  - `e2e/hr.e2e.ts`: "security headers, a real 404 page and a way back"

### AC-09 Skip link

- **Given / when:** A visitor uses the keyboard.
- **Then:** The first Tab reaches "Skip to main content", and Enter follows it to `#main`.
- **Checked by:**
  - `e2e/hr.e2e.ts`: "the page shows the profile sections in order and the skip link reaches the content"
- **Not caught by a test:** reaching and pressing each contact button by keyboard. Do it by hand before a release.

### AC-10 Request and user fields are removed from error reports

- **Given / when:** The page or the server fails.
- **Then:** With no Sentry address, reporting is switched off. With one: User, request data, breadcrumbs and extra context are removed from each error, and query strings of addresses in its text are cut. Free text is not searched for personal data. The SDK's own session and delivery reports do not pass this filter. Errors raised inside the SDK itself skip it too. Local variables in exception stack frames are also removed.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"
  - `tests/sentry.test.ts`: "scrubEvent removes local variables from stack frames"

### AC-11 Query strings are cut from error reports

- **Given / when:** An error carries an address with a `?` or `#` part.
- **Then:** Addresses in the message and in stack file names lose their query (an empty `?` or `#` at the end may stay). A word in free text that is only `?word` or `#word`, with no `=`, stays. A server error keeps the request method and route. Of the contexts only those about the platform (system, runtime, browser, device, app) are kept, unchanged.
- **Checked by:**
  - `tests/sentry.test.ts`: "drops the request path that captureRequestError adds and strips query strings"
  - `tests/sentry.test.ts`: "strips query strings from URLs in the exception message, frames and debug images"
  - `tests/sentry.test.ts`: "strips queries from the top-level message, logentry and fingerprint of a thrown string"
  - `tests/sentry.test.ts`: "strips a query glued to a bare word with no scheme or leading slash"

## Done when

1. `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass, and so does CI on the pull request.
2. Every criterion above still holds. A change of behaviour changes its criterion and its test in the same pull request.
3. After the merge the live address in `PRODUCT.md` answers 200 and shows the change.
