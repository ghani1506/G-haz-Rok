# Nebula Core — single-repo Vercel AI app

A GitHub-ready project that deploys as **one Vercel app**:
- static frontend from `public/`
- serverless API routes from `api/`
- chat via OpenAI
- image generation via OpenAI
- video generation via Runway

## Project structure

```text
.
├─ api/
│  ├─ chat.js
│  ├─ image.js
│  ├─ video.js
│  └─ _lib/
├─ public/
│  ├─ index.html
│  ├─ styles.css
│  └─ script.js
├─ .env.example
├─ package.json
└─ vercel.json
```

## 1) Put it on GitHub

Create a new repo and upload everything in this folder.

## 2) Import the repo into Vercel

1. In Vercel, click **Add New → Project**.
2. Import your GitHub repo.
3. Vercel will detect the project automatically.
4. Deploy.

## 3) Add environment variables in Vercel

Set these in **Project Settings → Environment Variables**:

- `OPENAI_API_KEY`
- `RUNWAY_API_KEY`
- `OPENAI_CHAT_MODEL` optional, default `gpt-5.4-mini`
- `OPENAI_IMAGE_MODEL` optional, default `gpt-image-1.5`
- `RUNWAY_VIDEO_MODEL` optional, default `gen4.5`
- `RUNWAY_VIDEO_RATIO` optional, default `1280:720`
- `RUNWAY_VIDEO_DURATION` optional, default `5`
- `APP_NAME` optional

## 4) Redeploy after adding keys

After the variables are saved, redeploy the project so the functions pick them up.

## Local development

```bash
npm install
npm run dev
```

Then open the local Vercel dev URL.

## Notes

- `api/video.js` waits for Runway to finish and then returns the output URL.
- Video generation can take much longer than chat or image generation.
- API keys stay on the server only.
- The frontend stores prompt history and rendered messages in browser localStorage.

## Brand and legal note

This is an original interface inspired by futuristic AI products. Do not market it as the official Grok or SuperGrok product unless you have the rights to do so.
