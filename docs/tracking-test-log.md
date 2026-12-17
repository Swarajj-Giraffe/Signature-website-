# dataLayer test log

Run 17 Dec 2026 with Playwright (Chromium) against `astro dev` and the static build. `?debug=events` on.

| # | Action | Expected | Result |
|---|---|---|---|
| 1 | Click the sticky "Request a sample" on /products/8-5in-ambient-tortilla/ | `sample_cta_click` with product | `{"event":"sample_cta_click","page_path":"/products/8-5in-ambient-tortilla/","cta_location":"sticky","product":"8-5in-ambient-tortilla"}` ✅ |
| 2 | Click BigBasket on /where-to-buy/ | `marketplace_click` | `{"event":"marketplace_click","page_path":"/where-to-buy/","marketplace":"BigBasket","product":"all"}` ✅ |
| 3 | Open /request-a-sample/?products=8-5in-ambient-tortilla,chapati-35g&country=… | Products ticked, country filled | Both products ticked ✅ |
| 4 | Submit with required fields empty | Inline errors, **no** `generate_lead` | 4 inline errors (name, company, email, business type); no event ✅ |
| 5 | Fill required fields, click submit twice quickly | Server receives 1 lead; exactly 1 `generate_lead`; no personal data | Server log: 1 lead. `{"event":"generate_lead","page_path":"/request-a-sample/","form_name":"sample_request","business_type":"Importer","country":"India","products":"thepla"}`. Count 1. Name/email/phone in payload: none ✅ |
| 6 | Same page with JavaScript off | Browser checks required fields; form posts to /api/sample/ and redirects to /request-a-sample/thanks/ | Required attributes present; endpoint answers 303 ✅ (no `generate_lead` without JS, as GTM cannot run either) |

`whatsapp_click` and `phone_click` are wired, but their buttons only render once the WhatsApp number and phone are approved in `src/data/facts.ts`.
