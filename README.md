# lnk. — deploy in 15 minutes

## Step 1 — Supabase (your database)

1. Go to supabase.com → New project
2. Pick a name, set a password, choose a region, hit Create
3. Wait ~2 minutes for it to spin up
4. Go to **SQL Editor** (left sidebar) → New query
5. Copy everything from `supabase-schema.sql` → paste it → Run
6. Go to **Project Settings** → **API**
7. Copy your **Project URL** and **anon public** key — you'll need these in Step 3

## Step 2 — GitHub (your code)

1. Go to github.com → New repository → name it `lnk` → Create
2. On your computer, open a terminal in this folder and run:
   ```
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/YOURUSERNAME/lnk.git
   git push -u origin main
   ```

## Step 3 — Vercel (your host)

1. Go to vercel.com → Add New Project → Import your `lnk` GitHub repo
2. Before hitting Deploy, click **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` → your Supabase Project URL from Step 1
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your Supabase anon key from Step 1
3. Hit **Deploy**
4. In ~2 minutes your app is live at `yourproject.vercel.app`

## Step 4 — Supabase auth settings

1. Back in Supabase → **Authentication** → **URL Configuration**
2. Set Site URL to your Vercel URL: `https://yourproject.vercel.app`
3. Add to Redirect URLs: `https://yourproject.vercel.app/**`

## Done. Share your Vercel URL with testers.

---

## Local development (optional)

```bash
cp .env.local.example .env.local
# fill in your Supabase keys in .env.local
npm install
npm run dev
# open http://localhost:3000
```
