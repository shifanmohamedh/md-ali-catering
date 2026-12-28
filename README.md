# MD Ali Catering Service

One-page website. Plain HTML, CSS and JavaScript, no build step. Hosted on Vercel and GitHub Pages.

    index.html            page content
    css/styles.css        all styles, colours at the top under "tokens"
    js/main.js            pot animation, dish picker, cooking story, enquiry form
    assets/images/        brand, food, kitchen, events, extras, decor, place
    assets/videos/        short muted clips: name.mp4, a lighter name-phone.mp4, and a name.webp poster
    assets/fonts/         self-hosted fonts
    assets/CREDITS.md     where stock pictures came from

Preview: `python3 -m http.server 8000`, then open http://localhost:8000

**Change a dish:** edit its row in the `#menu` section of `index.html`. The picker and WhatsApp message read from the same row.

**Change a price:** update the price panel, the dish row, the FAQ answer and the JSON-LD `offers`, all in `index.html`.

**Extra services:** edit the `#extras` list in `index.html`. Each service has its own animation in `css/styles.css`.

**Deploy to Vercel:** `vercel link` once (project `md-ali-catering`), then `vercel deploy --prod`. `vercel.json` sets caching and security headers; `.vercelignore` keeps notes and local files out.

**Search:** the page is hidden from Google during client review. After approval, change the `robots` tag in `index.html` to `index, follow, max-image-preview:large`. If the domain changes, update the canonical, `og:` and JSON-LD addresses in `index.html`, and `sitemap.xml`. If the menu changes, update `hasMenu` in the JSON-LD too.
