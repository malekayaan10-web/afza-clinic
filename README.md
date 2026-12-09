# 🏥 Afza Clinic — MERN Appointment Booking

A full-stack doctor clinic website where patients request an appointment slot, doctors get **real-time notifications**, accept or decline it, and the patient is **notified instantly** to visit the clinic at the booked time.

Built with the **MERN stack** (MongoDB · Express · React · Node) + Socket.IO for live notifications and Framer Motion for animations.

🌐 **Want it live on the internet and installable as a phone app?** See [DEPLOY.md](DEPLOY.md) — free hosting (Vercel + Render + MongoDB Atlas) and PWA setup are included.

---

## ✨ Features

| Feature | Details |
| --- | --- |
| 🔐 Authentication | Register / login as **patient** or **doctor**, JWT-protected API |
| 📅 Slot booking | Patient picks a doctor, date and available time slot (double-booking prevented) |
| 🔔 Doctor notification | Socket.IO + bell dropdown + toast the moment a request arrives |
| ✅ Accept / decline | Doctor accepts or rejects; patient is notified instantly |
| 🔔 Patient notification | Patient gets real-time toast + notification with the confirmation |
| 📍 Clinic visit | Accepted appointments show the clinic address and exact visit time |
| 🎨 Blue UI | Pleasant blue gradient theme, floating blobs, animated cards & micro-interactions |
| 🩺 Branding | Custom "Afza Clinic" heart + pulse SVG logo |

---

## 🚀 Quick start

### ⚡ Easiest: one-click launcher

Double-click **`START.bat`** in this folder. It installs anything missing, starts the backend and website in two separate windows, and opens **http://localhost:3000** in your browser. Keep those two windows open while using the site.

### Manual start (if you prefer)

#### 1. Start the backend

```bash
cd afza-clinic/server
npm install
npm start
```

Server runs on **http://localhost:5000**.

> No MongoDB? No problem. Without a `MONGO_URI`, the server automatically uses an **in-memory store** so you can try everything immediately (data resets on restart).

**To persist data with MongoDB (optional):**
```bash
cd server
copy .env.example .env
```
Then edit `server/.env` and set:
```
MONGO_URI=mongodb://127.0.0.1:27017/afza-clinic
JWT_SECRET=some-long-random-secret
```

#### 2. Start the frontend

```bash
cd afza-clinic/client
npm install
npm run dev
```

Open **http://localhost:3000**.

#### 3. Try the flow

Log in with the seeded demo accounts (also available as one-click buttons on the login page):

- **Doctor:** `doctor@afzaclinic.com` / `doctor123`
- **Patient:** `patient@afzaclinic.com` / `patient123`

1. Log in as the **patient** → Book an appointment → pick a slot → send request.
2. Log in as the **doctor** in another browser/incognito tab → a toast + bell notification appears → **Accept**.
3. Switch back to the patient tab → instant confirmation toast with the clinic address and visit time.

---

## 📁 Project structure

```
afza-clinic/
├── server/
│   ├── server.js              # Express + Socket.IO entry point
│   ├── store.js               # MongoDB models + in-memory fallback
│   ├── realtime.js            # Socket.IO notification hub
│   ├── middleware/auth.js     # JWT auth + role guard
│   ├── routes/
│   │   ├── auth.js            # register / login / me
│   │   ├── users.js           # public doctor list
│   │   ├── appointments.js    # booking, slots, accept/reject
│   │   └── notifications.js   # notification inbox
│   └── .env.example
└── client/
    ├── src/
    │   ├── App.jsx            # routes + layout
    │   ├── api.js             # axios client with JWT interceptor
    │   ├── context/           # AuthContext + SocketContext (notifications/toasts)
    │   ├── components/        # Logo, Navbar, Footer, NotificationBell, Toasts
    │   ├── pages/             # Home, Login, Register, Booking, Dashboards, 404
    │   └── index.css          # full blue theme + animations
    └── vite.config.js         # /api & /socket.io proxy to backend
```

---

## 📡 API reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | – | Create account (role: patient/doctor) |
| POST | `/api/auth/login` | – | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Current user |
| GET | `/api/users/doctors` | – | List doctors |
| GET | `/api/appointments/slots?doctorId=&date=` | ✅ | Available slots |
| POST | `/api/appointments` | patient | Create booking request |
| GET | `/api/appointments/mine` | ✅ | My appointments |
| PATCH | `/api/appointments/:id/status` | doctor | Accept / reject |
| DELETE | `/api/appointments/:id` | ✅ | Cancel |
| GET | `/api/notifications` | ✅ | Notification inbox + unread count |
| PATCH | `/api/notifications/read-all` | ✅ | Mark all read |

---

## 📝 Notes

- Appointments are **in-clinic visits** — no video calls. The clinic address (`CLINIC_ADDRESS` in `server/routes/appointments.js`) is shown in the confirmation notification and on the patient's dashboard.
- Change `JWT_SECRET` before deploying to production.
- For production: run `npm run build` in `client/` and serve the `dist/` folder, with the API on the same domain.

Crafted with care for **Afza Clinic** 💙
