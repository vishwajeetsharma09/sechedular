# Database Setup Instructions

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for it to be ready (usually 2-3 minutes)

## Step 2: Get Your Credentials

1. Go to Settings > API in your Supabase dashboard
2. Copy your Project URL and anon public key
3. Update `.env.local` with your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

## Step 3: Run Database Schema

1. Go to SQL Editor in your Supabase dashboard
2. Copy and paste the entire contents of `supabase-schema.sql`
3. Click "Run" to execute the SQL

## Step 4: Enable Email Authentication

1. Go to Authentication > Settings
2. Make sure "Enable email confirmations" is turned OFF for testing
3. Or turn it ON if you want email confirmations

## Step 5: Test the Setup

1. Start the development server: `npm run dev`
2. Go to `http://localhost:3000/test` to test the connection
3. Try signing up with a test email
4. If successful, go to `http://localhost:3000` to use the app

## Troubleshooting

- If you get "Invalid login credentials", make sure your Supabase project is set up correctly
- If you get database errors, make sure you ran the SQL schema
- Check the browser console for detailed error messages
