# Prashanth Rapelli

Public portfolio at [prashanthrapelli.online](https://prashanthrapelli.online/).
The entry point is index.html. The active scripts, styles, illustrations and
local Inter font live under portfolio/. The React source under src/ is inactive.

## Local checks

Use Node 22 and run npm ci, npm run build and npm run preview.
For direct static hosting, serve the repository root with python3 -m http.server 8080.
Keep both CNAME files in sync. The build rewrites public asset references.

The #founders cases are fictional business simulations. The links in each
case credit the method only. Inputs, thresholds and results are illustrative.
The calculations run locally in portfolio/scenarios.js.

* #dispatch defaults to ₹1.884M net monthly savings and 4.8% late.
  Set additional delays to 3 and check that the decision changes to hold.
* #adoption defaults to 1,080 additional active teams at day 30. Reducing
  activation lift to four points puts the pilot over budget.
* #automation defaults to ₹1.773M in monthly cost equivalents. At 55%
  lasting resolution the recommendation switches to drafts only.
* Check the reset button, the model explanation, the 90-day plan and the
  enquiry topic for each example. With scripts disabled all cases should remain readable.
* Check #delivery, #orgmanager and #support on mobile and desktop.
  Older #capacity and #attribution links lead to the cases and work sections.
  Check that changing the topic preserves an edited message.
  Intercept FormSubmit requests during testing to avoid sending mail.

## Hiring portfolio

The #experience section shows selected roles and their responsibilities.
The #review project is an independent sample, with 12 synthetic aggregate
records in portfolio/review.js. Its charts and CSV/SQLite exports use the same
rows. To reproduce, run the downloaded query in SQLite 3.25 or later. Week 4
across all queues should show 1,200 completions, 89.5% on time, 5.5% rework,
₹125 per case, 208 open cases and 126 late completions. Check that each queue's
closing backlog becomes next week's opening count. Never put client data here.

## Executive profile

The live page uses portfolio/bridge.svg for its hero and public/preview.jpg
for link previews. Print the leadership record from #experience to get a
one-page profile. The CEO brief at #brief is a hypothetical allocation of
up to ₹36M. portfolio/brief.js compares annual operating profit for
three choices subject to a 15% minimum margin. Test annual demand of ₹80M,
₹120M and ₹180M. The expected decisions are hold, pilot automation and
hire in stages respectively. The baseline is ₹1.2 billion revenue and ₹180M
 operating profit. No figures from the brief belong in the career record.

## Navigation and sharing

The Projects link goes to #projects, with keyboard-accessible dialogs and a
service review at #review. The #brief chart and financial table share the
same computed operating margins. The chart spans 13.5–16%, with 15% at
60% of the scale. The contact form selects a topic from the relevant case
and preserves edited messages. Mock FormSubmit for any submission tests.

The downloadable profile is a print rendering of index.html. After career
edits, use Chromium with A4, CSS page size preferred, background graphics
on, headers and footers off, print scale 100%, and save the profile to
public/downloads/Prashanth_Rapelli_Executive_Profile.pdf. Verify the page
count, links and preview. The social preview is public/preview.jpg.

## Working scorecard and independent analysis

Run `node tests/scorecard.test.mjs`. This checks all 524,288 missing-data
patterns for #evidence. Try both incomplete samples, verify the score is
pending and check the CSV contains all 19 measures including the open row.
The sample is synthetic. No employee records are included.

The #analysis toggle evaluates the incremental orders or monthly users
at either quarter's outcome per unit, then assigns the residual to the
rate change. Both views must sum to $512M and 14.4M respectively.
Source links to the two companies' public disclosures are in index.html.

## Budget example and public profile

The #budget dialog illustrates a decision made on first-month collections.
It uses fictional cohorts. After marketing and delivery costs, A leaves
₹150,000 at 65% collection and ties B at ₹260,000 at 76%. At 77%, A
leaves ₹10,000 more. Check the slider by keyboard and on mobile. These
are cash comparisons before overhead, refunds and taxes.

The public profile is a short, first-person selection of roles and work
samples. Exclude employer data, client counts and personal phone numbers.
Refresh both Prashanth_Rapelli_Executive_Profile.pdf and the legacy
Prashanth_Rapelli_Resume.pdf link with the same public print export.
