# JobPilot

## Setup
**1. Firebase (free)**: create a project at console.firebase.google.com. Enable Authentication > Google. Create Firestore (asia-south1, production mode). Paste `firestore.rules` into Rules and Publish. Add a Web app and copy its config.

**2. Google APIs** (console.cloud.google.com, same project): enable **Gmail API** and **Google Calendar API**. In Google Auth Platform, keep the app in Testing, add your email as a test user, and add scopes `gmail.readonly` and `calendar.events`.

**3. Free AI keys** (at least one): console.groq.com, cloud.cerebras.ai, openrouter.ai.

**4. Vercel**: push to GitHub, import at vercel.com (preset Vite), add these variables, deploy.

| Variable | Value |
|---|---|
| VITE_FB_API_KEY, VITE_FB_AUTH_DOMAIN, VITE_FB_PROJECT_ID, VITE_FB_APP_ID | Firebase web config |
| ALLOWED_EMAIL | your Gmail (only you can use the AI) |
| GROQ_API_KEY / CEREBRAS_API_KEY | your keys |
| OPENROUTER_API_KEY + OPENROUTER_MODEL | key and a model ID ending `:free` |
| GROQ_MODEL, CEREBRAS_MODEL (optional) | use if a default model is retired |

Then add your `*.vercel.app` domain in Firebase > Authentication > Settings > Authorized domains.

**Local run:** put the variables in `.env.local`, then `npm install` and `npx vercel dev` (plain `npm run dev` has no AI).

**5. Extension**: Chrome > `chrome://extensions` > Developer mode > Load unpacked > pick the `extension` folder.

## Daily use
1. **Profile**: fill truthfully and save. Put real tool names in Skills and Experience.
2. **Jobs**: pick Greenhouse or Lever and type the company slug (from `boards.greenhouse.io/<slug>` or `jobs.lever.co/<slug>`). For other sites, go to step 3.
3. **Resume**: paste the JD, Tailor. Read every line, then Save as PDF. Edits you make are used in the PDF but not saved to the Tracker.
4. **Apply**: open the job, open the extension, paste the profile (Profile > Copy), Fill this page, attach the PDF. Repeat on each Workday page. After applying, set the status in Tracker.
5. **Sync**: click Sync Gmail. Confirmed future interviews go to Calendar (1 hour). Verify the time.

## Know the limits
- The ATS score is this app's own measure: 80 keyword coverage, 12 headings, 8 contact details. Company systems differ. Synonyms are not matched.
- The truth check catches unsupported JD keywords, percentages and "N+" figures, not every wrong sentence.
- Autofill covers basic text fields. Dropdowns, work history, questions and file upload are manual. It is untested on live portals. Try with auto-submit off first. Some portals ban automation.
- Email and profile text are sent to the AI provider you use.
- Sync checks the latest 10 matching emails from 14 days. It does not handle reschedules or cancellations.

## If something fails
- 403 from AI: ALLOWED_EMAIL mismatch. 502: keys missing, model retired or free limit reached.
- Google "access blocked": add yourself as a test user.
