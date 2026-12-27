# ProjectHub

**Discover. Showcase. Collaborate.**

ProjectHub is a responsive student project showcase and collaboration platform built with **React**, **Vite**, **JavaScript**, **CSS**, **React Router**, and **Firebase** (Authentication, Cloud Firestore, and Storage).

It supports projects across every student discipline: software, web, apps, UI/UX design, graphic & creative design, AI/ML, IoT & hardware, electronics & robotics, research, and other innovative ideas.

---

## 1. Run Locally on Your Computer

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed in the terminal (usually `http://localhost:5173`).

> **Note:** Without a `.env` file, ProjectHub automatically runs in **Local Demo Mode** using browser `localStorage` so you can test all 19 pages immediately.

---

## 2. Connect Firebase (Required for Live Accounts & Cloud Database)

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a free project.
2. Enable these three services:
   - **Authentication** → Sign-in method → enable **Email/Password**
   - **Cloud Firestore** → Create database (start in production mode)
   - **Firebase Storage** → Get started
3. In **Project Settings → General → Your apps**, click the web icon (`</>`) to register a web app and copy your config values.
4. Copy `.env.example` to a new file named `.env` in the project root and paste your values:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

5. Restart `npm.cmd run dev`. The yellow Demo Mode banner disappears automatically once Firebase is connected.

> **Security:** Never commit `.env` to GitHub (it is already listed in `.gitignore`).

---

## 3. Deploy Security Rules & Indexes (Firestore + Storage)

This project already includes production-ready rules and composite indexes:
- `firestore.rules` — protects profiles, projects, bookmarks, collaboration posts/requests, notifications, and feedback
- `firestore.indexes.json` — indexes used by collaboration requests and unread notifications
- `storage.rules` — allows image uploads only by signed-in users (JPEG/PNG/WebP/GIF, max 5 MB)

Install the Firebase CLI once and deploy them:

```powershell
npm.cmd install -g firebase-tools
firebase login
Copy-Item .firebaserc.example .firebaserc
# Edit .firebaserc and replace YOUR_FIREBASE_PROJECT_ID with your real Firebase Project ID
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## 4. Host ProjectHub Online

### Option A: Firebase Hosting (Recommended)
```powershell
npm.cmd run build
firebase deploy --only hosting
```
Firebase prints your live `https://<your-project>.web.app` link!

### Option B: Vercel or Netlify (via GitHub)
Both `vercel.json` and `netlify.toml` (plus `public/_redirects`) are pre-configured for SPA routing and security headers.
1. Push this project to a GitHub repository.
2. Import the repository into Vercel or Netlify.
3. Add the 6 `VITE_FIREBASE_*` environment variables in the host's Environment Variables settings.
4. Deploy (build command: `npm run build`, output directory: `dist`).

---

## 5. Useful Commands

| Command | Purpose |
| --- | --- |
| `npm.cmd run dev` | Start local development server |
| `npm.cmd run build` | Build production files into `dist/` |
| `npm.cmd run preview` | Preview the production build locally |
| `npm.cmd run lint` | Run `oxlint` code checks |
