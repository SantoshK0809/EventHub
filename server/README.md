# EventHub Backend

Backend API foundation for **EventHub** (Event Management and Registration Platform), built with Node.js, Express, MongoDB, and Mongoose using CommonJS modules.

## Folder Structure

```text
server/
├── src/
│   ├── config/         # Environment validation, MongoDB connection, Cloudinary setup
│   ├── constants/      # Application-wide constants
│   ├── controllers/    # Route controllers (ready for feature modules)
│   ├── middlewares/    # Async wrapper, validation, 404, centralized error handler
│   ├── models/         # Mongoose schemas (ready for feature modules)
│   ├── routes/         # Versioned API router (/api/v1)
│   ├── services/       # Business logic layer (ready for feature modules)
│   ├── utils/          # ApiError and ApiResponse utilities
│   ├── validators/     # Zod request schemas (ready for feature modules)
│   ├── app.js          # Express app setup and middleware pipeline
│   └── server.js       # Database connection, HTTP server startup, graceful shutdown
├── .env.example
├── .gitignore
├── eslint.config.js
└── package.json
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your environment values:
   ```bash
   cp .env.example .env
   ```
3. Ensure MongoDB is running and `MONGODB_URI` points to it.

## Scripts

- `npm run dev` — Start development server with `nodemon`
- `npm start` — Start production server with `node`
- `npm run lint` — Run ESLint on `src/`

## Health Check

- `GET http://localhost:5000/api/v1/health`
