'use server'

import { createClient } from '@supabase/supabase-js';

export async function verifyOrganizerToken(token: string | null): Promise<boolean> {
  if (!token) return false;
  const validToken = process.env.ORGANIZER_TOKEN || 'admin123';
  return token === validToken;
}

export async function resetAllEntries(token: string | null): Promise<{ success: boolean; error?: string }> {
  try {
    // Verify token
    const isValid = await verifyOrganizerToken(token);
    if (!isValid) {
      return { success: false, error: 'Invalid token' };
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    
    if (!supabaseServiceKey) {
      return { success: false, error: 'Service role key not configured' };
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Get all photo URLs to delete from storage
    const { data: entries } = await supabase
      .from('entries')
      .select('photo_url');

    if (entries && entries.length > 0) {
      // Extract file paths from URLs
      const filePaths = entries.map(entry => {
        const url = entry.photo_url;
        const matches = url.match(/\/photos\/(.+)$/);
        return matches ? matches[1] : null;
      }).filter(Boolean) as string[];

      // Delete all files from storage
      if (filePaths.length > 0) {
        await supabase.storage
          .from('photos')
          .remove(filePaths);
      }
    }

    // 2. Delete all votes (will cascade from entries, but being explicit)
    await supabase
      .from('votes')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

    // 3. Delete all entries
    await supabase
      .from('entries')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

    return { success: true };
  } catch (error) {
    console.error('Reset error:', error);
    return { success: false, error: String(error) };
  }
}
