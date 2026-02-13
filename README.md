🚀 Smart Bookmark App

A real-time bookmark manager built with Next.js (App Router), Supabase (Auth + Postgres + Realtime + RLS), and Tailwind CSS.

Users can sign in with Google, manage private bookmarks, and see real-time updates across browser tabs.

🌐 Live Demo

🔗 https://smart-bookmark-app-gules-nu.vercel.app

(You can log in using any Google account)

🛠 Tech Stack

Next.js 16 (App Router)

Supabase

Google OAuth Authentication

PostgreSQL Database

Row Level Security (RLS)

Realtime subscriptions

Tailwind CSS

Vercel (Deployment)

✅ Features Implemented
🔐 1. Google OAuth Authentication

Users can sign in only via Google.

No email/password authentication implemented.

OAuth handled via Supabase Auth.

📌 2. Add Bookmark

Users can add a bookmark (Title + URL).

Basic URL validation implemented:

Auto-adds https:// if missing.

Rejects invalid domains (must contain a valid hostname with a dot).

🔒 3. Private User Data (RLS)

Bookmarks are private to each user.

Implemented using Supabase Row Level Security:

alter table bookmarks enable row level security;

create policy "Users can manage their own bookmarks"
on bookmarks
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);


This ensures:

User A cannot see User B’s bookmarks.

Users can only insert/delete their own data.

Multi-user isolation was tested using separate Google accounts.

⚡ 4. Realtime Updates

Supabase Realtime used with postgres_changes.

Changes in one tab instantly appear in another tab.

Optimistic UI updates used to instantly reflect changes locally.

🗑 5. Delete Bookmark

Users can delete their own bookmarks.

Local state updated immediately.

Other tabs sync via Realtime.

🗄 Database Design
create table bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  url text not null,
  created_at timestamptz default now()
);

create index on bookmarks (user_id);


Design decisions:

user_id references auth.users(id) for integrity.

on delete cascade ensures bookmarks are removed if a user is deleted.

Indexed user_id for faster queries.

🧠 Problems Faced & Solutions
1️⃣ OAuth Redirect Issues (Production)

Problem:
Login worked locally but failed after deployment.

Solution:

Updated Supabase Site URL

Added production URL in Supabase redirect list

Ensured Google OAuth redirect URI pointed only to Supabase callback.

2️⃣ Realtime Not Updating Same Tab

Problem:
Changes appeared in other tabs but not immediately in the same tab.

Solution:
Implemented optimistic UI updates after insert/delete instead of relying solely on realtime events.

3️⃣ RLS Blocking Inserts

Problem:
After enabling RLS, insert operations failed.

Solution:
Created proper policy using:

auth.uid() = user_id

4️⃣ Invalid URLs Being Accepted

Problem:
Users could enter random strings as URLs.

Solution:
Added client-side validation using:

new URL() constructor

Basic hostname check

🚀 Deployment

Deployed on Vercel (Hobby Plan).

Environment variables configured:

NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY


Production authentication configured via:

Supabase URL Configuration

Google Cloud OAuth settings

📦 How to Run Locally
git clone https://github.com/FarooqJI-Byte/smart-bookmark-app.git
cd smart-bookmark-app
npm install


Create .env.local:

NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key


Then:

npm run dev

🎯 Final Notes

This project focuses on:

Correct authentication flow

Secure per-user data isolation

Real-time data sync

Clean architecture

Production-ready deployment

No unnecessary libraries were added.
All requirements were implemented using the specified stack.
Thank You.