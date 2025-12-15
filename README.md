# Acebook

A full‑stack MERN application for creating and viewing posts. This repository contains a React frontend and a Node/Express backend that communicate over HTTP. The app includes user signup/login, JWT authentication, and basic post creation & retrieval.

This README explains how to run the project locally, where to find important files, and common troubleshooting steps.

## Features

- User signup and login
- JWT-based authentication
- Create and view posts
- Separate frontend (React + Vite) and backend (Node + Express + MongoDB)
- Add and remove friends, send friend requests
- Ready to run locally for development

## Tech stack

- Frontend: React (Vite)
- Backend: Node.js, Express
- Database: MongoDB
- Authentication: JWT
- Password restoration management: bcrypt, nodemailer

## Repository structure

- frontend/ — React app (Vite)
- api/ — Backend API (Express + Mongoose)

## Prerequisites

- Git
- Node.js (use NVM recommended, Node 20+ tested)
- npm (bundled with Node)
- MongoDB Community Server 6.0+
- Tailwind.css
- packages in package.json

## Install Node Version Manager (NVM) (macOS example)

```bash
brew install nvm
nvm install 20
nvm use 20
```

## Install MongoDB (macOS)

```bash
brew tap mongodb/brew
brew install mongodb-community@6.0
brew services start mongodb-community@6.0
```

## Local setup

1. Fork / clone the repository and change into it:
   ```bash
   git clone https://github.com/Shemz-ux/acebook-dolphin
   ```

2. Install dependencies for both apps:
   ```bash
   cd frontend
   npm install

   cd ../api
   npm install
   ```

3. Create the environment files (see below).

## Environment variables

Create these files and values locally — do NOT commit them.

Frontend: frontend/.env
```
VITE_BACKEND_URL="http://localhost:3000"
```

Backend: api/.env
```
MONGODB_URL="mongodb://0.0.0.0/acebook"
NODE_ENV="development"
JWT_SECRET="secret"
SMTP_HOST="smtp.gmail.com"
SMTP_USER=your-gmail-account
SMTP_PASS=your-gmail-app-password
FROM_EMAIL=your-gmail-account
```

Security note: Use strong secrets in production and store them securely (CI secrets / environment variables).

## Running the apps (development)

Start the backend API (terminal 1):
```bash
cd api
npm install
npm run seed
npm run dev
```
Default: http://localhost:3000

Start the frontend (terminal 2):
```bash
cd frontend
npm install
npm run dev


