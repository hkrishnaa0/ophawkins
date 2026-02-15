# Operation Hawkins 2.0 - Setup Instructions

## Quick Start

### 1. Set up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once created, go to **Project Settings** > **API**
3. Copy your **Project URL** and **anon/public** key
4. Go to **SQL Editor** in the left sidebar
5. Copy the entire contents of `supabase-schema.sql` from this project
6. Paste it into the SQL Editor and click **Run**
7. Go to **Storage** in the left sidebar
8. The `photos` bucket should already be created by the SQL script
9. If not, create a new public bucket called `photos`

### 2. Configure Environment Variables

Edit `.env.local` and replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url-from-step-3
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-from-step-3
ORGANIZER_TOKEN=create-a-secret-password-for-organizers
```

### 3. Install and Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Using the Application

### For Participants (Operatives)

1. Visit `http://localhost:3000` (The Lab)
2. Deploy an asset (Upload a photo with optional codename)
3. Wait for clearance from the Lab
4. Visit `http://localhost:3000/vote` to identify targets
5. Note: Only **one vote per device** is permitted for the entire operation.

### For Organizers (Command Center)

1. Visit `http://localhost:3000/organizer?token=YOUR_TOKEN`
2. Review subjects in the Analysis queue
3. **Clear** or **Void** entries
4. **Inject Vote** on cleared subjects (Counts as 3 impacts)
5. View the **Classified Leaderboard** at `/leaderboard?token=YOUR_TOKEN`
6. Configure mission timing at `/organizer/config?token=YOUR_TOKEN`

## Features

- **The Upside Down UI**: Red neon aesthetic with Space Grotesk font.
- **One Vote Total**: Participants get exactly one vote for the whole operation.
- **Classified Leaderboard**: Rankings are hidden from the public and kept for Lab Access only.
- **Weighted Impact**: Organizers have 3x voting weight.
- **Mission Controls**: Deadline management for deployment and voting.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ORGANIZER_TOKEN`.
5. Deploy

## Architecture

- **Frontend**: Next.js 15 with React and TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Authentication**: URL token for organizers, device ID for participants

## Security Notes

- Device-based limiting can be bypassed (incognito mode, different browsers)
- Suitable for informal college competitions
- For production, consider implementing proper authentication
- The organizer token should be kept secret and changed regularly
