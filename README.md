# An Bui's portfolio

A static site with a chameleon that changes colour with every section.

## Change the content

- Words and projects: `src/content.mjs`
- Pictures: add a `.webp` to `static/img/`, then run `npm run images`
- Look and motion: `static/style.css` and `static/app.js`

Every push to `main` builds the site and deploys it.

## Run it on your computer

Needs Node 20 or newer. There is nothing to install.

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

## Third-party parts

GSAP ([standard license](https://gsap.com/standard-license)), Lenis (MIT), and the fonts Anton and Bricolage Grotesque (SIL Open Font License).
