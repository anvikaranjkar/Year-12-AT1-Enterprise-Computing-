# Connect your Enterprise Study Studio to Supabase

Project ID: `scdcscznhoxgotrwzhln`  
Project URL: `https://scdcscznhoxgotrwzhln.supabase.co`

The integration is included in this ZIP. Your project ID identifies the project, but does not configure its database or give the website an API key. Complete the steps below to enable real cloud saves.

## 1. Create the private progress table

Open your project in Supabase. Go to **SQL Editor**, create a new query, paste the entire contents of **supabase-setup.sql**, and run it.

The script creates one dedicated table, `enterprise_progress`, and a save function. It enables Row Level Security, permits signed-in users to read only their own row, and uses the signed-in user ID inside the save function. Anonymous visitors have no access. Direct browser inserts, updates and deletes are not granted; saves go through the version-checked function.

This script does not create or modify tables for your other apps. It can be rerun for this app's own table, policies and function. Leave the Supabase Data API enabled for the `public` schema.

Optionally run **supabase-verify.sql** afterwards to check that the expected table, privileges, RLS policies and function settings are installed. This checks configuration; it does not replace the sign-in and two-device test below.

## 2. Add your publishable key

The 3.1.0 package already includes the public project key configured on your deployed Enterprise website. Replace it only if you rotate that key or deliberately change configuration.

In your project's **Connect** dialog or **Settings → API Keys**, copy the **publishable key**, beginning `sb_publishable_`.

Open **supabase-config.js** and paste it between the empty quotes:

```js
window.ENTERPRISE_SUPABASE={
 projectId:'scdcscznhoxgotrwzhln',
 url:'https://scdcscznhoxgotrwzhln.supabase.co',
 publishableKey:'sb_publishable_PASTE_YOUR_ACTUAL_KEY_HERE'
};
```

The publishable key is public browser configuration. User authentication and database permissions protect the progress records. A secret key (`sb_secret_…`), `service_role` key, database password or connection string must never go in this file or website.

You can instead paste the public key into **Account & sync → Project setup**. That sets it on the current browser only, so you would need to repeat it on other devices. Editing the configuration file before deployment is simpler for everyday use.

## 3. Set up Email sign-in and your website URL

In **Authentication**, enable the **Email** provider and allow signups if you want to create the account through the site. The app uses email and password, with email confirmation when your project requires it.

In **Authentication → URL Configuration**:

- Set **Site URL** to your production Vercel address, such as `https://your-enterprise-app.vercel.app`.
- Add that same address, including the path you actually use, to **Redirect URLs**. The app's confirmation return URL is the current origin and pathname without the hash.
- If testing through a local server, also add its exact URL, for example `http://localhost:8000/`.

Keep the normal confirmation-link email template. This build supports the usual browser implicit confirmation flow. If your project has a custom PKCE-only template or custom confirmation route, restore the normal confirmation link for this app or adapt that route separately.

Confirmation emails depend on your project's email delivery configuration. If the email does not arrive, check Supabase Auth logs and email/SMTP settings. A project administrator can also create/confirm the intended user through Supabase's supported user-management tools. This ZIP does not disable confirmation or bypass authentication.

## 4. Deploy and bring across your existing work

Before replacing the old site, use **Resources & setup → Export progress backup**. Keep your existing Vercel domain to retain the same browser's offline copy.

Upload this ZIP's extracted files to your repository, with `index.html` at its root, and redeploy on Vercel. Framework: **Other**. Build command: empty. Output directory: `.`. No server environment variables or npm installation are required.

Open **Account & sync**, create your study account, confirm the email if requested, then sign in.

- If there is no cloud record yet, choose **Use this device's progress** to upload the available local copy, or **Start this account fresh**.
- If the account already has cloud progress, it loads that account's copy. Your earlier offline work remains separately available through **Export previous offline progress**.
- Wait for **Saved to Supabase** before moving to another device. The key input becomes empty after saving; the setup panel separately confirms whether the public key is configured. Sign in there with the same email.

To restore an old backup into your signed-in account, open **Account & sync → Import your progress**. Choose your Enterprise-Progress JSON file, review the preview and confirm the destination account. Import replaces the current workspace; it does not merge copies. The app keeps an exportable copy from before the latest import. **Resources & setup → Import progress** uses the same import process. Signed-in imports upload when connected, and a newer conflicting cloud revision still requires a copy choice.

**Last cloud save** is the time study data was actually written to the server. **Last checked with Supabase** is the latest successful check during this browser session. Checking unchanged work updates the check time without inventing a new save time. Pending local changes are shown explicitly. Failed requests do not advance the successful-check time.

## What is saved

The private progress snapshot includes your personal notes and drafts, categories, highlights, booklets, learned modules, study-plan checks, spreadsheet cells/formulas/settings, quiz records, flashcards, written responses, mistake log, mock attempts and theme.

The static course library and large reference PDFs are not copied into the database. Passwords and sign-in tokens are stored separately from study backups. Email/password requests go directly to the configured Supabase project over HTTPS.

The app keeps a separate offline guest copy and separate account/device caches. Signing out restores the offline guest workspace. Each browser tab keeps its own pending copy to reduce the risk of overlapping edits. Signing in as a different user does not automatically move the previous user's account progress.

## Offline use and conflicts

Changes save on this device first. When connected and signed in, they are uploaded after a short pause. The app checks for newer cloud work while the page is visible and when the connection or window focus returns. New cloud data is held back during an active spreadsheet, quiz, mock or focused input so it does not interrupt the work.

If two copies were edited before syncing, automatic replacement stops. **Account & sync** offers exports of the device and cloud copies, followed by explicit choices. The copies are not merged automatically. Download either copy you want to retain before choosing a replacement.

Keep progress exports as an additional backup. Browser storage can be cleared or run out of space; an account deletion in Supabase cascades to that user's cloud progress row.

## Check the connection

1. Sign in and save a small note. Wait for **Saved to Supabase**.
2. Open the site in another browser/device and sign in with the same email. Confirm the note appears.
3. Edit the note there, then return to the first device and sync.
4. Turn the network off, make another note, reconnect, and confirm it uploads.
5. For an isolation check, use a second test account: it should not display or retrieve the first account's private notes.

Automated tests in this ZIP simulate the Auth and Data API, including offline recovery, token refresh, pending writes, concurrent devices, account changes and copy conflicts. A successful public Auth settings check does not verify private table access. Test a signed-in save and a second-device load to verify your actual account and RLS configuration.

## Official references

- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/database/functions
