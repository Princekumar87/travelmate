# TravelMate – Travel Planning & Travel Buddy Platform

A complete, production-quality full-stack MERN + Socket.IO web application where travellers can explore destinations, create group travel itineraries, join trips, reserve spots atomically, and coordinate in real time.

## Quick Start

### 1. Backend Setup
```bash
cd server
cp .env.example .env
# Edit .env and provide your MONGO_URI and JWT_SECRET
npm install
npm run seed
npm run dev
```

### 2. Frontend Setup
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

### Demo Credentials (created by `npm run seed`)
- **Admin / Host:** `rahul@travelmate.com` / `Password123!`
- **Traveller:** `priya@travelmate.com` / `Password123!`
