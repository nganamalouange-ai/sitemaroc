# Noura, the offline Morocco travel buddy

The site-wide chat is a lightweight, rule-based guide built into `chat.js`. It matches questions against a small curated set of Morocco travel topics and replies locally in the browser. It does not use a language model, contact an AI provider, or send chat messages to a server. No API key, account, package install, or internet connection is needed for the chatbot.

Open any site page directly, or optionally serve the website locally with Node.js 20 or newer:

```powershell
npm start
```

Then visit <http://127.0.0.1:3000>. The Node server only serves the website files; the chatbot runs entirely in the browser. To add or adjust the topics it knows about, edit the `topics` list in `chat.js`.

Noura is a cheerful, original, anime-inspired character—not a general-purpose or generative AI. Her knowledge is limited to the curated topics and does not include live schedules, prices, visa rules, weather, or safety updates. Check current visa, travel, event, and safety details with the relevant official sources and your own government's travel advice.
