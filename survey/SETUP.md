# Unified ReSISTANCE survey setup

The survey uses Google Apps Script HTML Service and a private Google Sheet. The Apps Script serves the survey page itself, so the form uses the supported google.script.run client/server interface.

## 1. Create the Apps Script project

1. Open https://script.google.com/ while signed in to the Google account that should own the response data.
2. Create a new project named **Unified ReSISTANCE AMR Survey**.
3. Replace Code.gs with the contents of this repository's survey/Code.gs.
4. Add an HTML file named **Survey** and paste the contents of survey/Survey.html.

## 2. Create the private response spreadsheet

1. In the Apps Script editor, select setupSurvey() and click Run.
2. Approve the Google Sheets permission.
3. Open the execution log. The function logs the response spreadsheet URL.
4. Keep that spreadsheet restricted to you and trusted collaborators. Do not publish individual response rows.

The spreadsheet ID is stored in Apps Script Script Properties, not in this public repository.

## 3. Deploy the survey

1. Select Deploy → New deployment.
2. Choose Web app.
3. Set Execute as to your account.
4. Set access to Anyone so participants do not need to sign in.
5. Deploy and copy the web-app URL ending in /exec.

If your Google Workspace administrator prevents public web-app deployment, use a personal Google account or ask the administrator about an approved route. Do not make the response spreadsheet public.

## 4. Connect the website

Open research/index.html and replace:

PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE

with the deployed web-app URL. Commit the change. The research page will then link to the live survey and request the completed-submission count.

## Privacy and research limitations

- The form does not ask for names, email addresses, phone numbers, school names, exact birth dates or precise location.
- No cookies, local-storage identifiers, sign-in requirement or one-response-per-device restriction are used. Repeat submissions from shared devices are technically possible.
- The server records a submission timestamp and answers in the private spreadsheet. Google and hosting providers may process technical connection data under their own policies; do not promise absolute anonymity.
- A completed submission is counted after its row is written successfully. Incomplete attempts are not counted.
- The survey is voluntary and is not a clinical study. Because school students and minors may participate, obtain required school approval and any applicable parent/guardian consent before collecting real responses.
- The final question measures participants' self-reported perception of whether the survey helped them; it is not an objective pre/post test of learning.
- Report findings as descriptive results from voluntary respondents, not representative estimates of all students or the general public.

## Before inviting participants

Use clearly labelled test submissions, verify the count and spreadsheet permissions, then delete test rows before the real survey begins. Confirm the school's approval and participant information/consent process before sharing the live link.
