# Skill Exchange Platform

A responsive full-stack web application where anyone can preview community skills before logging in, verify their account via Email + Password or Google Sign-In, share their own skills, search for skill-sharing partners, and connect through built-in in-app messaging.

## Project Structure

- `server/` — Express API, `bcryptjs` + JWT `httpOnly` cookie authentication, `requireAuth` guards, session revocation on logout, and JSON file persistence (`server/data/db.json`).
- `client/` — React + Vite responsive frontend with warm, hopeful UI, pre-login public discovery, protected member routes, partner search, and in-app messaging.

## Quick Start

1. Install dependencies in both root and client:
   ```bash
   npm install
   npm install --prefix client
   ```
2. (Optional) Copy `.env.example` to `.env` and add your `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` if you want live Google OAuth (otherwise a local Demo Google Sign-In works out of the box).
3. Start both backend (`http://localhost:4000`) and frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
