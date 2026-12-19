# Ask about me: backend

A Cloudflare Worker using Workers AI. It runs on the Workers Free plan and needs no API key.

## Deploy

1. Create a free Cloudflare account.
2. From this folder: `npx wrangler login`, then `npx wrangler deploy`.
3. Put the printed `https://ask-about-me.<you>.workers.dev` URL in `ENDPOINT` at the top of `../ask.js`.

Until `ENDPOINT` is set, the site uses its prepared answers only.

## How it answers

The model only picks an id from `../answers.json`; the site shows that answer. Model text is never displayed.

To change an answer, edit `answers.json`. Redeploy the Worker if you add, remove or re-word a question.

## Limits

- 5 questions a minute per visitor (approximate).
- Questions up to 300 characters.
- The free daily allocation is the overall cap. When it runs out, the site matches questions by keyword.

The origin check stops other websites from using the Worker in a browser, but not scripts that fake the header.

## Test

`npm test`
