# Operation Hawkins 2.0

A specialized asset deployment and impact analysis system (photo competition) built with Next.js and Supabase.

## Visual Profile
- **Theme**: The Upside Down (Neon Red / Spooky)
- **Typography**: Space Grotesk
- **UI**: High-contrast, emoji-free, red neon accents

## Operational Features
- **Deployment**: Subjects can submit one visual asset per device.
- **Analysis**: Command Center clears subjects for public viewing.
- **Impact Identification (Voting)**: Operatives get **one single vote** for the entire operation.
- **Weighted Input**: Command Center votes carry 3x impact weight.
- **Classified Data**: Leaderboards are restricted to Command Center access.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Backend**: Supabase (Database + Storage)
- **Styling**: Tailwind CSS
- **Font**: Google Fonts (Space Grotesk)

## Access Points
- **Mission Control**: `/`
- **Target Selection**: `/vote`
- **Command Center**: `/organizer?token=YOUR_TOKEN`
- **Classified Rankings**: `/leaderboard?token=YOUR_TOKEN`
