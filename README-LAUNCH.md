# Agent Sunrise V7.1 deployment

This package is designed for GitHub to Vercel.

V7 keeps the Johannesburg skyline safe in two ways:

1. The hero has an embedded Johannesburg poster inside the HTML as a fallback.
2. The full hero video and poster are also included in the `assets/` folder for the live site.

## Upload to GitHub

Upload every file and folder inside this package to the root of the existing Agent Sunrise GitHub repository.

Important items include:

- `index.html`
- `contact.html`
- `404.html`
- `assets/`
- `api/`

Once committed, the connected Vercel project should redeploy automatically.

## Sunrise conversational AI

V7 includes a server side Sunrise chat endpoint at:

`/api/sunrise-chat.js`

The OpenAI API key stays on Vercel and is never placed in the browser code.

In Vercel go to Project, Settings, Environment Variables and add:

`OPENAI_API_KEY` = your OpenAI API key

Optional:

`OPENAI_MODEL` = the model used by Sunrise. If omitted, the function uses `gpt-5.6-luna`.

After adding or changing an environment variable, redeploy the project.

Without the key, the chat still has a built in conversational fallback so the interface remains usable. With the key active, Sunrise can hold a much more natural conversation and answer questions across Agent Sunrise services including Future Web, AI automation, voice agents, custom applications, business systems, booking flows, connected business stacks and new business setup.

## Handoff to the team

Sunrise is deliberately not designed to push WhatsApp or email into every reply. It keeps the conversation going while someone is exploring.

When the visitor asks to speak to someone, wants pricing or a quote, wants to proceed, or has explained a real project clearly enough, Sunrise presents:

- Continue on WhatsApp
- Continue by email
- Contact details

The WhatsApp and email links carry a short summary of the visitor's recent conversation so they do not need to start again.

## Current contact details

Email: info@agentsunrise.co.za

WhatsApp: +27 73 894 3757

Landline: +27 10 157 9070

## V7 changes

- More conversational Sunrise chat experience
- Broader service knowledge across the full Agent Sunrise offer
- Follow up questions based on the visitor's problem
- Less scripted sales behaviour
- Handoff only when it makes sense
- Conversation context passed into WhatsApp and email
- Full hero video and poster restored to the production package
- Embedded Johannesburg poster retained as a safety fallback


## V7.1 contact link fix

Homepage Contact links now scroll directly to the contact section instead of trying to open `/contact`, which could fail in the standalone HTML preview. A `vercel.json` rewrite is also included so the dedicated `/contact` URL resolves to `contact.html` on Vercel.
