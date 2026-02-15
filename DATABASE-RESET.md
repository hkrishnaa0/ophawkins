# Complete Database Reset Instructions

## Option 1: Reset from Organizer Dashboard (Recommended)

1. Log into the Organizer Dashboard:
   ```
   http://localhost:3000/organizer?token=YOUR_TOKEN
   ```

2. Scroll to the bottom to find the **DANGER ZONE** panel

3. Click **INITIATE RESET**

4. Type `RESET ALL DATA` exactly in the confirmation box

5. Click **CONFIRM RESET**

This will:
- Delete all entries from the database
- Delete all votes
- Remove all uploaded photos from Supabase Storage

---

## Option 2: Manual Database Reset via Supabase Dashboard

If you want to completely wipe the database and start fresh:

### Step 1: Delete All Data

Go to your Supabase project → **SQL Editor** and run:

```sql
-- Delete all votes
DELETE FROM votes;

-- Delete all entries  
DELETE FROM entries;

-- Reset config (optional)
UPDATE config SET 
  submission_deadline = NULL,
  voting_start = NULL,
  voting_end = NULL
WHERE id = 1;
```

### Step 2: Delete All Photos from Storage

Go to **Storage** → **photos** bucket → Select all files → Delete

---

## Option 3: Complete Database Teardown

If you want to completely remove all tables and start over:

### Step 1: In Supabase SQL Editor, run:

```sql
-- Drop all tables (this will remove everything)
DROP TABLE IF EXISTS votes CASCADE;
DROP TABLE IF EXISTS entries CASCADE;
DROP TABLE IF EXISTS config CASCADE;
```

### Step 2: Remove Storage Manually

**IMPORTANT**: You cannot delete storage buckets or files via SQL. You must:

1. Go to **Storage** in Supabase Dashboard
2. Click on the **photos** bucket
3. Select all files and delete them
4. Then delete the bucket itself (or empty it)

### Step 3: Re-run the schema

After dropping everything and clearing storage, go back and paste the entire `supabase-schema.sql` file to recreate the database structure.

**Note**: If the photos bucket still exists, comment out line 35 in the schema:
```sql
-- insert into storage.buckets (id, name, public) values ('photos', 'photos', true);
```

---

## Important Notes

⚠️ **WARNING**: All reset operations are **PERMANENT** and **IRREVERSIBLE**

- Always backup your data before resetting
- The Organizer Dashboard reset requires the correct `ORGANIZER_TOKEN`
- Manual resets via Supabase require project admin access
- Storage files cannot be recovered after deletion

---

## Environment Variable Required

For the reset function to work, you need to add your **Service Role Key** to `.env.local`:

```env
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

You can find this in Supabase Dashboard → Project Settings → API → `service_role` key (secret)

⚠️ **NEVER commit this key to version control!**
