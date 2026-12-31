# An Bui's portfolio

A static site with a chameleon that changes colour with every section.

## Change the content

- Words and projects: `src/content.mjs`
- Pictures: add a `.webp` to `static/img/`, then run `npm run images`
- The chat: greeting and buttons in `src/content.mjs`, rules in `api/chat/gemini.js`, fixed replies in `api/chat/replies.js`
- The message form: words in `src/content.mjs`, sending in `api/contact/index.js`
- What a visitor may need (An ad concept, Ad visuals, A designer) and the three projects each one starts with: `NEEDS` in `src/content.mjs`
- The three skins that go with them: the top of `static/style.css`. The five colours of each project's own page: `camo` in `src/content.mjs`
- Look and motion: `static/style.css` (the base), `static/pages.css` (page by page), `static/app.js` and `static/lines.js` (the moving lines)

Every push to `main` builds the site and deploys it. A pull request gets a preview address of its own (the live address with `-` and the number of the pull request), and the live site stays as it is.

## Run it on your computer

Needs Node 20 or newer. The pages need nothing installed. For the chat, run `npm install --prefix api` once and set the two settings below in your terminal.

```
npm start
```

Then open http://localhost:4173.

## Connect Azure (once)

1. In the [Azure portal](https://portal.azure.com/#create/Microsoft.StaticApp), create a Static Web App. Choose the Free plan and, under deployment details, the source **Other**.
2. Open the new app, choose **Manage deployment token**, and copy the token.
3. In this repository, open **Settings > Secrets and variables > Actions**, choose **New repository secret**, name it `AZURE_STATIC_WEB_APPS_API_TOKEN`, and paste the token.
4. Open **Actions > Deploy to Azure Static Web Apps** and choose **Run workflow**.

The site's address is on the app's overview page in Azure.

## Set up the chat (once, free)

The chat answers questions about An only, from the words in `src/content.mjs`. It runs as an Azure function in `api/`, asks Google Gemini, and saves every question and answer in a Neon Postgres database.

1. Create a [Gemini API key](https://aistudio.google.com/apikey). Leave billing off, so it can never cost money.
2. Create a free [Neon](https://console.neon.tech) project and copy its connection string from **Connect**.
3. In the Azure portal, open the Static Web App, then **Environment variables**, and add `GEMINI_API_KEY` and `DATABASE_URL` with those values. Never put them in this repository.
4. In the same place, add `REFEREES`: the email addresses of An's two lecturers, separated by a comma. The chat gives them to visitors who ask for a referral. Without it, the chat says to ask An.

To read the questions and answers, open the project in Neon, then **Tables > chat_messages**. `status` says whether a question was answered, refused, over the limit or failed, and `error` says why Gemini failed. The chat creates this table on the first question.

Good to know:

- Google does not allow the free tier for visitors in the EEA, Switzerland or the UK, so `static/chat.js` hides the chat from browsers set to a European time zone. With a paid key, delete that check.
- On the free tier, Google may use the questions to improve its products. The note under the chat tells visitors.
- Limits per visitor and per day are at the top of `api/chat/store.js`.
- To try another model, add the setting `GEMINI_MODEL`. The default is `gemini-3.5-flash-lite`; when it fails, the chat tries `gemini-3.1-flash-lite`.

`npm test` checks the answers, refusals and limits without either service.

## Set up the message form (once, free)

The form at the bottom of every page emails An at the address in `src/content.mjs`, and answering that email answers the visitor. Every message is also saved in the chat's Neon database.

1. Create a free [Resend](https://resend.com/signup) account **with that same address**. Without a domain of its own, Resend only delivers to the account's own address. Add no card: the free plan stops at 100 emails a day.
2. Create an [API key](https://resend.com/api-keys) with **Sending access**.
3. In the Azure portal, open the Static Web App, then **Environment variables**, and add `RESEND_API_KEY`. `DATABASE_URL` is already there for the chat.

To read the messages, open Neon, then **Tables > contact_messages**. `status` says whether a message was sent, over the limit, from a robot or failed, and `error` says why. Limits are at the top of `api/contact/store.js`.

## Third-party parts

GSAP ([standard license](https://gsap.com/standard-license)), Lenis (MIT), the Neon serverless driver (MIT), and the fonts Anton and Lexend (SIL Open Font License).
