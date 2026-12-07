This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Project Setup

Copy the environment template and configure PostgreSQL and the Better Auth
secret before running the application:

```bash
cp .env.example .env
```

Set `DATABASE_URL` in `.env` to your PostgreSQL connection string and replace
`BETTER_AUTH_SECRET` with a random secret of at least 32 characters. Generate
one with `openssl rand -base64 32`.

Generate Prisma Client, then create and apply the initial database migration:

```bash
npm install
npm run db:generate
npm run db:migrate -- --name init
npm run dev
```

The app uses Better Auth for email/password login, with Prisma and PostgreSQL
for users, accounts, sessions, and verification records. Public registration
is disabled; administrators create accounts in `/superadmin`.

## Account roles

Apply the migrations, then create the first administrator using the interactive
bootstrap command. It asks for the administrator's name, email, and password;
the password is not echoed:

```bash
npm run db:deploy
npm run db:bootstrap-admin
npm run dev
```

The bootstrap command only works when no administrator credential account
exists. New accounts default to the `USER` role and start disabled. An
administrator can create accounts and enable or disable them at `/superadmin`.
Disabling an account also revokes its active sessions, and the last enabled
administrator cannot be disabled. Administrators can edit names and emails,
reset passwords, and change account roles. Password resets revoke the user's
active sessions. The account list is paginated with 10 users per page.
All enabled users, regardless of role, can use the left navigation to access
the dashboard and the Admin Files sections.

To promote an existing account manually, open Prisma Studio with
`npm run db:studio`, set its credential `Account.role` to `ADMIN`, and set the
corresponding `User.isEnabled` field to `true`. New accounts are always created
with the `USER` role; administrator role changes happen only in account
management.

Use `npm run db:deploy` to apply committed migrations in production and
`npm run db:studio` to inspect the database.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
