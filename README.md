# Beglaryan Back

Node.js backend for the Beglaryan medical center website and admin panel.

## Stack

- Express
- TypeScript
- Prisma 7
- SQLite

## Features

- JWT auth with `admin` and `superadmin` roles
- Public API for pages, menu, services, news, reviews, and site settings
- Admin CRUD API for template blocks and multilingual content
- Image uploads stored in `media/`
- Three content languages: Armenian, English, Russian

## Setup

1. Copy `example.config` to `config.json` and adjust values if needed.
2. Install dependencies:

```bash
npm install
```

3. Create the database and seed demo content:

```bash
npm run setup
```

4. Start the server:

```bash
npm run dev
```

The API will be available at `http://localhost:8000`.

## Default superadmin

If you use the example config, the initial credentials are:

- Username: `admin`
- Password: `admin12345`

Change them in `config.json` before production use.
