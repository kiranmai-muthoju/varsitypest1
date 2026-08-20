# Varsity Pest 1 — Website

A single-page marketing site for Varsity Pest 1. Plain HTML, CSS and JavaScript.
**No build step, no dependencies, no install.** Double-click `index.html` and it works.

```
index.html            the whole page
assets/css/styles.css all styling (colors live in the :root block at the top)
assets/js/main.js     nav, scroll reveals, form handling
assets/img/           logo + favicon (SVG)
robots.txt            search engine directives
sitemap.xml           one-URL sitemap
```

---

## ⚠️ Before you publish — required

Search `index.html` for `CONFIRM`, `REPLACE` and `SAMPLE`. Each marks something I filled
in with an assumption or a placeholder that needs your sign-off.

### 1. Reviews section — removed before launch

The placeholder review cards were deleted before the first deploy, so nothing fake is
live. The styling (`.grid--rev`, `.rev` in styles.css) and the `#i-star` sprite icon are
still in place, so adding a real reviews section back is mostly markup.

To recover the original block and fill it with genuine reviews:

```bash
git log --oneline           # find the first commit
git show <commit>:index.html > /tmp/original.html
```

Then paste in real Google/Facebook review text with a first name and city. **Never
publish invented reviews as genuine** — for a licensed business that is an FTC problem.

### 2. Confirm these assumptions

I inferred these from the 832 area code and your Texas TDA license. Correct anything wrong:

| Item | What I assumed | Where |
|---|---|---|
| Service area | Houston + 14 surrounding cities | `#areas` section **and** the `areaServed` list in the JSON-LD in `<head>` |
| Hours | Mon–Fri 7–7, Sat 8–4, Sun closed | `#contact` sidebar **and** `openingHoursSpecification` in the JSON-LD |
| Same-day service | Advertised in the hero, trust strip and FAQ | search `same-day` |
| Free re-treatment | Promised in the Quarterly plan and FAQ | search `re-treat` |
| "We stand by it" | Trust strip claim | search `We Stand By It` |

If you edit the city list or hours, **update both places** — the visible HTML and the
JSON-LD structured data. Google reads the JSON-LD.

### 3. Prices

Every plan says "Call for pricing" on purpose — I did not invent dollar figures. If you
want prices shown, replace the `.plan__price` text in each of the three plan cards.

---

## Swapping in your real logo

The current shield is a hand-built SVG interpretation of your business card, not your
original artwork. When you have the real file (PNG with transparency, or ideally SVG):

1. Drop it in `assets/img/` as `logo-mark.svg` (or `.png`) — overwriting the placeholder
   means no code changes at all.
2. If the filename differs, update these three spots:
   - `index.html` — the header `<img class="brand__mark" src="...">`
   - `index.html` — the footer `<img class="brand__mark" src="...">`
   - `index.html` `<head>` — `<link rel="apple-touch-icon" href="...">`

The wordmark next to the shield ("VARSITY PEST **1**") is live HTML text in the Barlow
Condensed webfont, not an image — so it stays crisp and readable to search engines. If
your real logo already includes the wordmark, delete the `<span class="brand__txt">`
block in the header and footer so it isn't duplicated.

`assets/img/logo.svg` is the full lockup, used only for social sharing previews.

---

## Changing colors

Everything is driven by CSS custom properties at the top of `assets/css/styles.css`:

```css
--green:      #3FBE2F;  /* brand bright green */
--green-deep: #1F7A14;  /* green TEXT on light backgrounds */
--ink:        #0B0F0D;  /* near-black */
```

**One rule to keep:** bright `--green` on white is a 2.44:1 contrast ratio, which fails
WCAG AA and is genuinely hard to read. Use it only for button fills, icons, borders, and
text on the dark background. Any green *text* on a light background must use
`--green-deep` (5.45:1, passes). Every text/background pair currently on the site passes AA.

---

## How the quote form works

The form does **not** send email by itself. On submit it validates the required fields,
composes a plain-text summary, and opens the visitor's own mail app with a pre-filled
message to `varsitypest1@gmail.com`. A copy of the message is also shown on the page with
a "Copy message" button, so a visitor whose mail app doesn't open still has a path.

**This loses leads.** Anyone on a phone browser or webmail without a configured mail
client gets nothing useful. Calls and texts will be your main channel — which is why the
phone number is in the header, the hero, the sticky mobile bar and the footer.

### Upgrading to real form delivery (~10 minutes, free)

When you want submissions to land in your inbox directly:

1. Sign up at <https://web3forms.com> using `varsitypest1@gmail.com` — it's free and needs
   no server. Copy your access key.
2. In `assets/js/main.js`, find the `form.addEventListener('submit', ...)` handler and
   replace the `mailto:` block with:

```js
var ACCESS_KEY = 'paste-your-key-here';

fetch('https://api.web3forms.com/submit', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({
    access_key: ACCESS_KEY,
    subject: subject,
    from_name: 'varsitypest1.com',
    name: val('f-name'),
    phone: val('f-phone'),
    email: val('f-email'),
    address: val('f-city'),
    pest: val('f-pest'),
    message: val('f-msg')
  })
})
  .then(function (r) { return r.json(); })
  .then(function () {
    form.reset();
    preview.textContent = 'Thanks — we got it. We will be in touch shortly.';
    panel.hidden = false;
  })
  .catch(function () {
    window.location.href = href;   // fall back to mailto
  });
```

3. Add a honeypot field to the form to cut spam:
   `<input type="checkbox" name="botcheck" style="display:none">`

---

## Publishing

Any static host works. Point `varsitypest1.com` at whichever you pick.

**Netlify (easiest):** go to <https://app.netlify.com/drop> and drag this whole folder
onto the page. You get a live URL immediately, then add your domain under
Site settings → Domain management.

**Cloudflare Pages / Vercel / GitHub Pages:** all work the same way — upload the folder or
connect a Git repo. There is no build command; the output directory is the folder itself.

**Traditional shared hosting:** upload the contents of this folder to `public_html/` via FTP.

### After it's live

- Set up a free **Google Business Profile** — for a local pest control firm this drives more
  calls than the website itself. Use the exact same business name, phone and service areas.
- Submit `https://www.varsitypest1.com/sitemap.xml` in Google Search Console.
- Ask happy customers for Google reviews, then paste the real ones into the Reviews section.

---

## Browser support

Modern Chrome, Edge, Firefox and Safari, plus iOS/Android. The layout uses CSS Grid and
custom properties. Scroll animations are skipped automatically for visitors who have
"reduce motion" enabled, and everything still reads fine if JavaScript fails to load.
