# MD Ali Catering Service

One-page website. Plain HTML, CSS and JavaScript, no build step. Hosted on GitHub Pages.

    index.html            page content
    css/styles.css        all styles, colours at the top under "tokens"
    js/main.js            pot animation, dish picker, cooking story, enquiry form
    assets/images/        brand, food, kitchen, events, decor, place
    assets/videos/        short muted clips: name.mp4, a lighter name-phone.mp4, and a name.webp poster
    assets/fonts/         self-hosted fonts
    assets/CREDITS.md     where stock pictures came from

Preview: `python3 -m http.server 8000`, then open http://localhost:8000

**Change a dish:** edit its row in the `#menu` section of `index.html`. The picker and WhatsApp message read from the same row.

**Search:** the page is hidden from Google during client review. After approval, change the `robots` tag in `index.html` to `index, follow, max-image-preview:large`. If the domain changes, update the canonical, `og:` and JSON-LD addresses in `index.html`, and `sitemap.xml`. If the menu changes, update `hasMenu` in the JSON-LD too.

Full-size originals live in `raw/`, which is not committed.
