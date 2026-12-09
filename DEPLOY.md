# 🌐 Make Afza Clinic live (free) + installable app

Your project has three parts:

```
Browser / Phone  →  Vercel (React frontend + PWA)
                 ↓ API + Socket.IO
              Render (Node backend)
                 ↓
        MongoDB Atlas (free database)
```

All three have free tiers. Total cost: **₹0**.

---

## Step 1 — Put the code on GitHub

✅ The local Git repo is **already initialized and committed** on branch `main` — you only need to push it.

1. Create an empty repo named `afza-clinic` on github.com (don't add a README).
2. In a terminal:

```bash
cd C:\xampp\htdocs\example\DOCTOR\afza-clinic
git remote add origin https://github.com/<YOUR-USERNAME>/afza-clinic.git
git push -u origin main
```

Replace `<YOUR-USERNAME>` with your GitHub username. `node_modules`, `dist` and `.env` are already ignored by `.gitignore`.

After any code change later, push it with:
```bash
git add . && git commit -m "update" && git push
```

---

## Step 2 — Database (MongoDB Atlas, free)

1. Go to **https://www.mongodb.com/atlas** → sign up → **Create an M0 Free cluster**.
2. **Database Access** → Add a database user (username + password). Save the password.
3. **Network Access** → Add IP Address → `0.0.0.0/0` (allows Render to connect).
4. **Database** → Connect → "Connect your application" → copy the URI. It looks like:
   ```
   mongodb+srv://USER:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your real password and add the database name before `?`:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/afza-clinic?retryWrites=true&w=majority
   ```
   Keep this string handy — you'll paste it into Render.

---

## Step 3 — Backend on Render (free)

1. Go to **https://render.com** → sign up → **New + → Web Service**.
2. Connect your GitHub repo `afza-clinic`.
3. Settings:
   - **Root Directory:** `server`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. **Environment Variables** → Add:
   | Key | Value |
   | --- | --- |
   | `MONGO_URI` | the Atlas URI from Step 2 |
   | `JWT_SECRET` | any long random string, e.g. `afza-live-9f3a7c21b8e4` |
5. Click **Create Web Service**. Wait for "Live".
6. Copy your backend URL, e.g. `https://afza-clinic-api.onrender.com`.
7. Test it: open `https://afza-clinic-api.onrender.com/api/health` — you should see `{"ok":true,...}`.

> On Render's free plan the server sleeps after inactivity; the first visit after a while takes ~30–60 seconds. That's normal.

---

## Step 4 — Frontend on Vercel (free)

1. Go to **https://vercel.com** → sign up → **Add New → Project**.
2. Import the same GitHub repo.
3. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite (auto-detected)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. **Environment Variables** → Add **before deploying**:
   | Key | Value |
   | --- | --- |
   | `VITE_API_URL` | `https://afza-clinic-api.onrender.com/api` |
   | `VITE_SOCKET_URL` | `https://afza-clinic-api.onrender.com` |
   
   (Use your real Render URL; no trailing `/api` on the socket one.)
5. Click **Deploy**. You'll get a URL like `https://afza-clinic-abc123.vercel.app`.
6. Open it — register/login and test the booking flow.

> If you change env vars later, **Redeploy** (env vars are baked in at build time).

---

## Step 5 — Install it as an app on your phone 📱

The site is now a **PWA** (installable web app):

- **Android / Chrome:** open the live URL → tap the **Install app** button in the navbar, or Chrome menu → **Install app / Add to Home screen**.
- **iPhone / Safari:** open the URL → Share button → **Add to Home Screen**.

It then opens full-screen like a normal app, with its own Afza Clinic icon, and works offline for previously loaded pages. Real-time notifications still need an internet connection.

---

## Step 6 — Test the live flow

1. Open the live site → register as **doctor** (or use `doctor@afzaclinic.com` / `doctor123`).
2. In another browser/incognito window, register/login as **patient**.
3. Patient books a slot → doctor gets a live toast + bell notification.
4. Doctor clicks **Accept** → patient gets a confirmation with the clinic address and visit time.

---

## Optional: your own domain

Buy a domain (e.g. from Namecheap/GoDaddy) and add it in **Vercel → Project → Settings → Domains**. Vercel provides free SSL automatically. Then use `https://yourdomain.com` everywhere instead of the Vercel URL. If you do that, update `VITE_API_URL` / `VITE_SOCKET_URL` only if you also point an API subdomain at Render (not required).

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Network error" on live site | Check `VITE_API_URL` is set correctly and Render service is not sleeping. Redeploy after changing env vars. |
| Notifications don't arrive | Check `VITE_SOCKET_URL` (backend URL **without** `/api`) and that Render is awake. |
| CORS error | Backend already allows all origins — make sure you're using the https backend URL. |
| Old UI after changes | Hard refresh (Ctrl+Shift+R). The service worker auto-updates on next load. |
| MongoDB connection fails | Check Atlas Network Access allows `0.0.0.0/0` and the URI password is URL-encoded. |
| First load is slow | Render free tier cold start — wait ~30–60 s. |

---

## Local development still works

Nothing changed for local use:

```bash
afza-clinic\START.bat        # opens http://localhost:3000
```

`VITE_API_URL` / `VITE_SOCKET_URL` are only used when set; locally the Vite proxy handles everything.
