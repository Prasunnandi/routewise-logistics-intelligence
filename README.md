# RouteWise – Logistics & Delivery Operations Intelligence Platform

[![NodeJS](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19+-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

An operational **Logistics Routing & Telemetry Intelligence System** that manages interstate linehauls, multi-stop delivery schedules, real-time GPS telemetry, and automated bottleneck rerouting.

---

## 📸 Working System Preview

![RouteWise Live Dispatch & Re-Optimization Cockpit](docs/screenshots/dashboard.png)

## 📊 Kaggle & Production Telematics Datasets

The platform is pre-loaded with commercial linehaul telematics modeled after Kaggle Freight Routing & GPS Telemetry benchmarks:
- [`kaggle_routewise_telemetry_benchmark.csv`](data/kaggle_routewise_telemetry_benchmark.csv): Real-world highway corridors (Chicago–Detroit, Indy–Columbus, Dallas–Houston), vehicle VINs, ground speed telemetry (km/h), fuel burn rates, delay minutes, incident root cause categorizations, geofence compliance, and automated detour recommendations.

---

## 🌟 Standout Feature: Dynamic Route Re-Optimization & Delayed Shipment Auto-Rerouting

Unlike static dispatch logs, RouteWise actively evaluates live highway telematics:
- **Delay Incident Detection**: Monitors speed degradation and road weather hazards, flagging trips exceeding 45 minutes of variance.
- **Automated Bypass Generation**: Calculates optimal detour corridors (e.g. bypassing I-94 via I-69/I-96 to save 42 minutes).
- **1-Click Driver Dispatch Update**: Re-routes linehaul assets in real-time, shaving off delays and restoring on-time SLA metrics.

---

## 🏗️ Architecture

```
                                  ┌──────────────────────────────┐
                                  │   React 18 + Tailwind UI     │
                                  │  - Dispatch Corridor Map     │
                                  │  - Telemetry Sensors Grid    │
                                  │  - Driver Safety Leaderboard │
                                  └──────────────┬───────────────┘
                                                 │ HTTP / JSON
                                                 ▼
                                  ┌──────────────────────────────┐
                                  │   Express REST API Gateway   │
                                  │        (/api/v1/*)           │
                                  └──────────────┬───────────────┘
                                                 │
                   ┌─────────────────────────────┼─────────────────────────────┐
                   ▼                             ▼                             ▼
       ┌──────────────────────┐      ┌──────────────────────┐      ┌──────────────────────┐
       │   Route Dispatch     │      │   Delayed Shipments  │      │   Driver Performance │
       │  - Waypoint Tracking │      │  - Dynamic Rerouting │      │  - On-Time SLA %     │
       │  - GPS Coordinates   │      │  - Detour Calculator │      │  - Safety & Ratings  │
       └──────────────────────┘      └──────────────────────┘      └──────────────────────┘
```

---

## 🚀 Quickstart

### Option 1: Docker Compose (Recommended)
```bash
git clone https://github.com/Prasunnandi/routewise-logistics-intelligence.git
cd routewise-logistics-intelligence
docker-compose up --build
```
- Frontend UI: `http://localhost:3000`
- API Backend: `http://localhost:5003/api/v1/health`

### Option 2: Local Development

#### 1. Backend (Express)
```bash
cd backend
npm install
npm run dev
```

#### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

---

## 📡 REST API Reference

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/v1/routes` | `GET` | List active linehaul routes with live GPS coordinates and telemetries |
| `/api/v1/analytics/overview` | `GET` | Retrieve fleet-wide on-time SLA rate %, average speed, and delay alerts |
| `/api/v1/routes/:id/reroute` | `POST` | **Standout Feature**: Execute dynamic route re-optimization and dispatch detour |

---

## 📜 License
Distributed under the MIT License.
