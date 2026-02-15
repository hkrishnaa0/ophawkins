import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Entry = {
  id: string;
  device_id: string;
  photo_url: string;
  title?: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
};

export type Vote = {
  id: string;
  entry_id: string;
  voter_device_id: string;
  weight: number;
  created_at: string;
};

export type Config = {
  id: number;
  submission_deadline?: string;
  voting_start?: string;
  voting_end?: string;
  organizer_codes: string[];
};
