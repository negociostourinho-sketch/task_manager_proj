# Next.js Task Manager — Ready-to-deploy scaffold

This repository contains a ready-to-copy scaffold for a Next.js + TypeScript task manager:
- NextAuth (credentials)
- Prisma + PostgreSQL
- Supabase Storage (uploads) support (or S3 if you prefer)
- Recharts + Tailwind CSS
- API routes: projects, tasks, messages, upload, attachments refresh

## Quick start (development)

1. Copy files into your project directory.
2. Create `.env.local` based on `.env.example`.
3. Install dependencies: `npm install`
4. Initialize Prisma: `npx prisma migrate dev --name init`
5. Seed DB: `npx prisma db seed`
6. Run dev: `npm run dev`

## Notes
- Keep `SUPABASE_SERVICE_ROLE_KEY` secret and used only on the server.
- Adjust CORS, S3 vs Supabase choice and NextAuth secrets for production.
