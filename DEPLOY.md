# 🌐 Make Afza Clinic live for free — no credit card needed

The app is deployed on **two free services**:

```
Browser / Phone  ──►  Vercel  (React website + /api serverless function)
                          │
                          ▼
                   MongoDB Atlas (free M0 database)
```

No Render, no card required. Vercel and Atlas both have free plans without card verification.

> Live notifications use HTTP polling every ~4 seconds instead of WebSockets, because serverless functions can't hold a socket open. The user experience is the same: bell + toast appear within seconds.

---

## ✅ Step 1 — Code is already on GitHub

Your repo: **https://github.com/malekayaan10-web/afza-clinic**

Nothing to do here. To push future changes:

```bash
cd C:\xampp\htdocs\example\DOCTOR\afza-clinic
git add . && git commit -m "update" && git push
```

---

## Step 2 — MongoDB Atlas (your cluster is already active)

1. **Database Access** (left menu) → **Add New Database User**
   - Authentication: **Password**
   - Set a username + password → **Add User**
2. **Network Access** (left menu) → **Add IP Address**
   - Choose **Allow Access from Anywhere** → `0.0.0.0/0` → Confirm
   - ⚠️ Your own IP (`149.22.84.150/32`) won't work — Vercel connects from its own IPs.
3. **Connect** (green button on cluster) → **Connect your application**
   - Driver: **Node.js**, version **6.x or later**
   - Copy the URI and edit it:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/afza-clinic?retryWrites=true&w=majority&appName=Cluster0
   ```
   - Replace `USER` / `PASSWORD`, and put `afza-clinic` before the `?`.

Keep this string private — you'll paste it into Vercel in the next step.

---

## Step 3 — Deploy on Vercel (free)

1. Go to **https://vercel.com/new** and sign up with GitHub.
2. **Import** the repo `malekayaan10-web/afza-clinic`.
3. Settings:
   - **Root Directory:** leave as the repo root (default `./`) — important, the API function lives at `api/index.js`
   - **Framework Preset:** Vite (or leave auto-detected)
   - Build settings come from `vercel.json` automatically:
     - Build Command: `cd client && npm install && npm run build`
     - Output Directory: `client/dist`
4. **Environment Variables** → add:

   | Key | Value |
   | --- | --- |
   | `MONGO_URI` | the Atlas URI from Step 2 |
   | `JWT_SECRET` | any long random string, e.g. `afza-live-9f3a7c21b8e4` |

   No frontend env vars are needed — the website calls `/api` on the same domain.
5. Click **Deploy**. Wait ~1–3 minutes.
6. You'll get a URL like `https://afza-clinic-abc123.vercel.app`.
7. Test it: open `https://.../api/health` → you should see `{"ok":true,"service":"Afza Clinic API"}`.

If you change env vars later: **Deployments → Redeploy** (env vars are baked in at build time).

---

## Step 4 — Test the live flow

1. Open the live URL → log in as doctor: `doctor@afzaclinic.com` / `doctor123`
2. In an incognito window, log in as patient: `patient@afzaclinic.com` / `patient123`
3. Patient books a slot → within ~4 seconds the doctor sees a toast + bell notification.
4. Doctor clicks **Accept** → within ~4 seconds the patient sees the confirmation with the clinic address and visit time.

---

## Step 5 — Install it as an app 📱

- **Android/Chrome:** open the live URL → tap **Install app** in the navbar (or Chrome menu → Install app).
- **iPhone/Safari:** Share → **Add to Home Screen**.

It opens full-screen with the Afza Clinic icon and works offline for previously loaded pages.

---

## Optional: custom domain

Vercel → Project → **Settings → Domains** → add your domain. Free SSL is included. Update the DNS records Vercel shows you.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Network error" on live site | Check `MONGO_URI` in Vercel env vars; redeploy after changing it. |
| MongoDB connection fails | Atlas Network Access must include `0.0.0.0/0`; URI password must be correct. |
| Notifications are slow | They're checked every 4 seconds — wait a moment. |
| Old UI after changes | Hard refresh (Ctrl+Shift+R); the service worker auto-updates. |
| First load is slow | Vercel cold start on the free plan — a few seconds only. |

---

## Local development still works

Double-click `START.bat` → http://localhost:3000. Local mode uses the Vite proxy to `localhost:5000` and the in-memory store unless `server/.env` has a `MONGO_URI`.
