# Udhari Khata - Setup Instructions

## Step 1: Fix your Supabase password in server/.env

Open `server/.env` and replace `[YOUR-PASSWORD]` with your real Supabase database password:

```
DATABASE_URL="postgresql://postgres:YOUR_REAL_PASSWORD@db.iojzkahjjqqpqrnodfxn.supabase.co:5432/postgres"
```

> Find your password: supabase.com → Project Settings → Database → Connection string

---

## Step 2: Run database migration (only once)

```bash
cd server
npx prisma migrate dev --name init
```

---

## Step 3: Start the backend server

```bash
cd server
node index.js
```

Server runs on: http://localhost:5000

---

## Step 4: Update your IP in the frontend

Open `src/services/api.js` and update `API_URL`:

- **Android Emulator:** `http://10.0.2.2:5000/api` (already set)
- **Real Android Phone:** Change to your computer's local IP, e.g. `http://192.168.1.100:5000/api`
  - Find your IP: Run `ipconfig` in Command Prompt → look for "IPv4 Address"

---

## Step 5: Start the Expo app

```bash
# From the UdhariApp root folder
npx expo start
```

Then scan the QR code with **Expo Go** app on your Android phone.

---

## App Features

- **Home Screen:** See all customers, search, and total pending amount
- **Add Customer:** Tap "Add Customer" button → Enter name, phone, village
- **Customer Detail:** Tap any customer → See balance and transaction history
  - **Udhar Diya (🔴):** Record credit given → balance goes UP
  - **Payment Mila (🟢):** Record payment received → balance goes DOWN
