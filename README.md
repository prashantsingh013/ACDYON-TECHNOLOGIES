# Acdyon Job Ingestion Hub 🚀

A modern, high-performance job board and automated background ingestion platform built with a Sentinel-style cyber-tech user interface, SQLite storage, crawlers, and circuit breakers.

---

## 🛠️ Tech Stack & Architecture

* **Frontend**: React 19, TypeScript, Vite, Vanilla CSS.
* **Backend**: Node.js, Express, Zod (runtime validations).
* **Database**: Native SQLite (`node:sqlite` DatabaseSync) in Write-Ahead Logging (WAL) mode for concurrent writes.
* **Testing**: Vitest (Backend test coverage for crawler engines and breakers).

---

## ⚡ Key Features

1. **Automated Ingestion Engine**:
   * Outbound cron jobs fetch listings from external providers (e.g. Arbeitnow) every hour.
   * Compares titles, companies, and links to generate cryptographic SHA-256 content hashes, filtering out duplicate listings.
   * Raw JSON payloads are archived in the `raw_payloads` table to monitor schema shifts.
   
2. **Circuit Breakers & Fault Tolerance**:
   * Track consecutive connection errors. If a provider fails repeatedly (threshold: 3), the circuit breaker transitions to **OPEN**, pausing requests to avoid flooding.
   * After a cooldown period, it transitions to **HALF_OPEN** to test provider status with a canary request, resetting to **CLOSED** on success.
   * Implements exponential backoff retries.

3. **Sentinel Cyber-Tech UI**:
   * **Clipped Tech Corners**: Cards, panels, input fields, and buttons have chamfered cyberpunk corners using custom CSS `clip-path` polygon cuts.
   * **Grid Intersection Markers**: Decorative `+` crosshair indicators embedded at structural corners.
   * **Neon Cyan Glows**: Vivid glowing accents (`#00d2ff`) highlight selected cards, active nav items, and focus inputs.
   * **Company Initials Badges**: Colorful avatar placeholders generated deterministically based on company initials.
   * **Light/Dark Mode Toggler**: Switch themes seamlessly; values are persisted in `localStorage`.
   * **Interactive Schematic Backdrop**: A custom technical blueprint background illustrating career paths, mock JSON models, and ingestion systems.

4. **Humanized Notepad & Fit Tips**:
   * **Personal Job Diary**: Auto-saves interview prep notes and salary expectations directly to the local SQLite database.
   * **Interview Prep Tips**: Dynamically suggests specific interview focus topics depending on languages/frameworks found in the job description.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have **Node.js** (v18+ recommended) installed.

### 1. Install Dependencies
Install packages for the workspace root, backend server, and frontend client:
```bash
npm run install:all
```

### 2. Configure Environment
Create a local `.env` file by copying the template:
```bash
copy .env.example .env
```
*(No modifications are strictly required; defaults are preconfigured for local databases and ports).*

### 3. Run Development Servers
Start both the backend server and the frontend client concurrently:
```bash
npm run dev
```
* **Frontend Web App**: [http://localhost:5173/](http://localhost:5173/)
* **Backend API Server**: [http://localhost:5000/](http://localhost:5000/)

### 4. Run Tests
Verify backend crawler and circuit breaker status:
```bash
npm run test:backend
```

### 5. Production Build
Bundle both client and server code for production:
```bash
npm run build
```
