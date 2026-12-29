---
title: Auth
description: Local auto-login, required accounts, cookies, and runner Bearer tokens.
---

## Modes

`VIOCODE_AUTH_MODE` has two effective values:

| Mode | Behavior |
| --- | --- |
| `local` | Default for `npm run dev`. A request without a valid session is treated as the local owner. |
| `required` | Docker default. Missing or invalid session returns `401` with `Sign in required.` |

Any value other than `required` is treated as `local`, unless `VIOCODE_HOSTED` is on. Hosted mode forces required auth.

The UI sign-in paths are `/login` and `/signin`. Sign-up paths are `/signup` and `/register`.

## Local owner

The local owner has id `local`, email `local@viocode.local`, handle `local`, and display name `You`. The server creates this account on startup if needed, except in hosted mode. Register and login still work in local mode.

If `VIOCODE_ALLOW_SIGNUP=0`, `POST /api/auth/register` returns `403` with `signup_closed`. Existing users can still sign in.

## Passwords and sessions

- Passwords use `crypto.scrypt` with a 16-byte salt and a 64-byte key. Verification uses `timingSafeEqual`.
- Register requires a password of 8 to 200 characters.
- Login accepts email or handle in the `email` field.
- Browser sessions use the HTTP-only cookie `viocode_session` with `SameSite=Lax` and a 30-day lifetime. The cookie is marked `Secure` when the public URL is https, or when a trusted proxy reports `X-Forwarded-Proto: https`.
- Session tokens are 32 random bytes. The database stores a SHA-256 hash, never the raw token.
- HTTP auth checks `Authorization: Bearer` first, then the cookie.

## Runner tokens

`POST /api/auth/tokens` mints a Bearer session scoped to the current organization. Runners must use a session of kind `bearer`. A browser cookie is not accepted on `/ws/runner`.

Personal settings shows a copyable install command that includes the token when one is available. In required mode, generate a token from Personal settings or `/api/auth/tokens`.

The optional `label` field on token creation is accepted by the schema and ignored by storage.

## Public paths

Auth middleware skips `/api/health` and `/api/auth/*`. Handlers for `/api/auth/me`, `/api/auth/tokens`, and `/api/auth/logout` still enforce a user. `GET /api/auth/status` is public and returns `authMode`, `hosted`, `allowSignup`, and `publicUrl`. `/runner/*` is outside `/api` and is unauthenticated.

Hosted mode rate-limits register, login, and invite joins. See [Hosted deployment](/docs/hosted/).

## Account roles

User accounts have role `owner` or `member`. The first registered non-local user is `owner`. This account role is separate from organization membership roles. Organization owners and admins manage members, providers, and agents. See [Settings](/docs/settings/).

## CORS

When a request includes `Origin`, the server allows credentials and headers `content-type`, `authorization`, and `x-viocode-org`. In hosted mode the origin must match `VIOCODE_PUBLIC_URL`. Otherwise the origin must match the request host, or be localhost.
