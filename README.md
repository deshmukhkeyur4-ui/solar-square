# SolarSquare Support — Demo Chat Assistant

A front-end-only demo of a customer support chat assistant for a rooftop
solar company. It asks users what's going on with their solar system and
matches their question against a fixed knowledge base covering the topics
real solar customers commonly ask about — installation, subsidy, EMI,
maintenance, inverter faults, net metering, warranty, relocation, and more.

No backend, no database, no API keys. It's plain HTML/CSS/JS, so it runs
anywhere a static file can be served — including directly on Vercel with
zero configuration.

## What it does

- Chat-style UI with a welcome message and tappable topic chips
- Keyword-matching engine (`script.js`) that scores your message against
  ~18 support topics and returns the best-matching canned answer
- A friendly fallback + "talk to a human" escalation path when nothing matches
- Small typing-indicator delay to feel like a live assistant
- Fully responsive, keyboard-accessible, respects reduced-motion preferences

## Running locally

No build step needed. Either:

- Open `index.html` directly in a browser, or
- Serve it locally: `npx serve .` (or any static server) and visit the printed URL

## Deploying on Vercel

1. Push this folder to a new GitHub repository
2. Go to [vercel.com](https://vercel.com) → sign in with GitHub
3. **Add New Project** → select this repo
4. Vercel will detect it as a static site — no framework, no build command needed
5. Click **Deploy**
6. You'll get a live URL like `https://your-repo-name.vercel.app`

## Customizing the knowledge base

Open `script.js` and edit the `KB` array. Each entry looks like:

```js
{
  id: "inverter",
  chip: "Inverter fault",          // shown as a quick-reply button
  keywords: ["inverter", "red light", "blinking"],  // matched against user text
  response: "..."                  // the answer shown to the user
}
```

Add, remove, or rewrite entries freely — no other code needs to change.

## Disclaimer

This is a demo built for a submission/assignment. It is not affiliated with
or endorsed by any real solar company, and the answers are illustrative,
not official guidance — always confirm real account, billing, or safety
questions with an actual support team.
