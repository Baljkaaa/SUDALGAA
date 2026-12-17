# CogPlay (React + Vite)

Use the **MN** / **ENG** buttons at the top of the app to switch between Mongolian and English. Your selection is saved in this browser.

## Run locally in VS Code
1. Install Node 18+ from nodejs.org.
2. In the project folder: `npm install` then `npm start` (or `npm run dev`), then open the URL it prints.
   Locally the app saves to this browser only. The `/api` server function runs on Vercel (or `vercel dev`).

## Deploy
1. Push to GitHub: `git init`, `git add .`, `git commit -m "CogPlay"`, create an empty repo, `git remote add origin <url>`, `git push -u origin main`.
2. vercel.com -> Add New Project -> import the repo (Vite is detected automatically).
3. Storage tab -> add an Upstash Redis database and connect it to the project.
4. Settings -> Environment Variables -> add `ADMIN_KEY` (long random string). Redeploy.
5. Open the site, go to Compare or Data and enter the key to load all sessions.
