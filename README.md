# Free AI Video Generator

A free web app and Android app that turn one prompt into a 5-second video. Both clients call the same API. The API renders with Replicate model `prunaai/p-video`, the same model the shorts studio uses.

The site is free to open. Each render spends the Replicate account on the server, so every device gets 3 clips per day by default. Sexual and nude prompts are refused, and the model safety filter stays on.

## Run the web app

```powershell
copy apps\web\.env.example apps\web\.env.local
```

Put your Replicate token in `apps/web/.env.local`. Then:

```powershell
npm install --prefix apps/web
npm run dev --prefix apps/web
```

Open http://127.0.0.1:8030.

`VIDEO_MODEL` defaults to `prunaai/p-video`. `DAILY_CLIP_LIMIT` defaults to 3. Set `WATERMARK=0` to skip the corner mark. The mark is added only when `ffmpeg` is on PATH or `FFMPEG_PATH` points at it.

## Run the Android app

Start the web server first. In a second terminal:

```powershell
cd apps\mobile
npm start
```

Press `a` for an Android emulator, or scan the QR code with Expo Go. On a phone, set the server field to your computer LAN address, for example `http://192.168.1.20:8030`. `127.0.0.1` points at the phone itself.

The app allows local HTTP so a development server works. Use HTTPS before a store release.

## What is included

- Web generator, template prompts, and topic pages for Shorts, Reels, anime, Hindi stories, and WhatsApp status clips.
- Privacy, terms, about, and contact pages.
- A PWA manifest so the site can be added to a home screen.
- An Expo Android app that uses the same generate and status endpoints.
- A saved MP4 with an optional `AI Video Generator` watermark.

AdSense and AdMob are not wired in. They need separate Google accounts, and the AdMob native SDK does not run inside Expo Go. Add them when you are ready to publish, and keep using Google test ad ids until the store release.
