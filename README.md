# Live Music Venue CMS

**CMS-driven live music venue website with event, artist, media, and message management.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-Media_Storage-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://www.cloudflare.com/developer-platform/r2/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)
[![Status](https://img.shields.io/badge/Status-Archived-gray?style=for-the-badge)]()

---

> *Built for a live music venue that needed to manage its own events, artists, homepage media, and customer messages without editing code.*

## The Problem

Small and mid-sized venues often run their digital presence through manual updates: social media posts, WhatsApp messages, static landing pages, and developer-dependent website changes.

For a venue with live music programming, that creates real operational friction:

- Events change frequently and need to be published quickly
- Artist profiles and visuals must stay up to date
- Hero media needs to be replaced without redeploying the site
- Contact messages should be collected in one admin area
- Media uploads need reliable external storage instead of living inside the app server

This project was built to solve that workflow for a live music venue in Istanbul.

## What Happened

The project was developed for a real event business, but the company later shut down and the production site was taken offline.

The repository remains as a full-stack portfolio project showing how the venue website and CMS were structured: public marketing pages, admin panels, event/artist CRUD, PostgreSQL persistence, and Cloudflare R2-compatible media uploads.

## Overview

Live Music Venue CMS is a full-stack venue website and content management system. The frontend presents the public site for visitors, while the admin panel lets operators manage homepage content, artists, events, event details, messages, and uploaded media.

The backend exposes a FastAPI REST API with SQLAlchemy models, Alembic migrations, PostgreSQL support, JWT-ready admin flows, and Cloudflare R2/S3-compatible file storage.

## Project Status

Archived portfolio release. The original business closed and the production site was taken offline; this public version excludes private environment values, client data, and uploaded production media.

## Features

- **Public venue website** - Home, about, events, event detail, artists, and contact pages
- **Admin panel** - CMS interface for managing content without touching code
- **Event management** - Create, update, list, and delete live music events
- **Artist management** - Maintain artist profiles, images, and related metadata
- **Hero media management** - Manage homepage visual assets for marketing campaigns
- **Contact messages** - Store and review visitor messages from the website
- **Media uploads** - Upload and delete assets through Cloudflare R2-compatible storage
- **PostgreSQL persistence** - Relational schema with SQLAlchemy and Alembic migrations
- **Dockerized services** - Frontend, backend, and database services defined through Docker Compose

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 6 |
| Styling | Tailwind CSS, custom responsive components |
| Routing | React Router 7 |
| UI/UX | Framer Motion, React Icons, toast notifications |
| Backend | FastAPI, Uvicorn, Gunicorn |
| Database | PostgreSQL 14, SQLAlchemy, Alembic |
| Storage | Cloudflare R2 / S3-compatible uploads via boto3 |
| Infrastructure | Docker, Docker Compose, Railway-ready configuration |

## Getting Started

### Backend

```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend API: [http://localhost:8000](http://localhost:8000)

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend app: [http://localhost:3001](http://localhost:3001)

### Docker Compose

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:8082 |
| Backend API | http://localhost:8001 |
| PostgreSQL | localhost:5433 |

## Environment

The repository includes example environment files:

- `backend/.env.example`
- `frontend/.env.example`

Real `.env` files are intentionally ignored. Configure database, API, frontend, CORS, and Cloudflare R2 values locally before running the full app.

## Project Structure

```text
live-music-venue-cms/
|-- backend/
|   |-- app/
|   |   |-- core/
|   |   |-- crud/
|   |   |-- db/
|   |   |-- models/
|   |   |-- routers/
|   |   `-- schemas/
|   |-- alembic/
|   `-- requirements.txt
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- types/
|   |   `-- utils/
|   `-- package.json
|-- docker-compose.yml
|-- README.md
`-- LICENSE
```

## Current Status

This project is **archived** because the business it was built for closed.

Implemented:

- Public marketing website
- Admin CMS pages
- Event, artist, hero media, and message management
- PostgreSQL-backed FastAPI API
- Cloudflare R2-compatible media upload flow
- Docker Compose development setup

Not production-ready without further work:

- Replace archived deployment URLs with a new production domain
- Configure fresh storage/database credentials
- Review auth and permissions before public admin use
- Add automated tests for API and CMS workflows
- Replace demo/client content with a new venue brand

## License

[MIT License](./LICENSE)

