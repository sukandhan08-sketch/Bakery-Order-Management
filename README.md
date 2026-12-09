# Bakery Order Management System

CIA practical starter: React + Express + MongoDB + JWT + bcrypt.

## Requirements
Node.js 18+ and MongoDB (local or Atlas).

## Run backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and set `MONGO_URI` and a long private `JWT_SECRET`, then:
```bash
npm run dev
```
Backend runs at http://localhost:5000.

## Run frontend (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173.

## Create an admin for the practical
Register a normal account first. In MongoDB Compass, open database `bakery_db`, collection `users`, and change that account's `role` from `customer` to `admin`. Log out and log in again. Do not expose public admin registration.

## Main APIs
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me` (token)
- GET `/api/products`, GET `/api/products/:id`
- POST/PUT/DELETE `/api/products` (admin; PUT/DELETE include `/:id`)
- POST `/api/orders` (login)
- GET `/api/orders/my` (login)
- GET `/api/orders` (admin)
- PUT `/api/orders/:id` (admin)
- DELETE `/api/orders/:id` (owner/admin, pending orders)

## Example Postman data
Register: `{"name":"Test User","email":"test@example.com","password":"secret123"}`
Login: `{"email":"test@example.com","password":"secret123"}`
Add product (admin token): `{"name":"Chocolate Cake","description":"Fresh chocolate cake","price":450,"category":"Cake","stock":10}`
Place order (login token): `{"address":"Your delivery address","items":[{"productId":"PRODUCT_ID","quantity":1}]}`

This is an educational starter. For production, add stricter schema validation, rate limiting, transaction-safe stock updates, and secure token storage. Never commit `.env` or secrets to GitHub.
