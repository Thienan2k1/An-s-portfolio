# An Bui's portfolio

A static site with a chameleon that changes colour with every section.

## Change the content

- Words and projects: `src/content.mjs`
- Pictures: add a `.webp` to `static/img/`, then run `npm run images`
- The chat: greeting and buttons in `src/content.mjs`, rules in `api/chat/gemini.js`, fixed replies in `api/chat/replies.js`
- Look and motion: `static/style.css` and `static/app.js`

Every push to `main` builds the site and deploys it.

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

To read the questions and answers, open the project in Neon, then **Tables > chat_messages**. `status` says whether a question was answered, refused, over the limit or failed, and `error` says why Gemini failed. The chat creates this table on the first question.

Good to know:

- Google does not allow the free tier for visitors in the EEA, Switzerland or the UK, so `static/chat.js` hides the chat from browsers set to a European time zone. With a paid key, delete that check.
- On the free tier, Google may use the questions to improve its products. The note under the chat tells visitors.
- Limits per visitor and per day are at the top of `api/chat/store.js`.
- To try another model, add the setting `GEMINI_MODEL`. The default is `gemini-3.5-flash-lite`; when it fails, the chat tries `gemini-3.1-flash-lite`.

`npm test` checks the answers, refusals and limits without either service.

## Third-party parts

GSAP ([standard license](https://gsap.com/standard-license)), Lenis (MIT), the Neon serverless driver (MIT), and the fonts Anton and Lexend (SIL Open Font License).
