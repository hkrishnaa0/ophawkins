'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase, Entry } from '@/lib/supabase';
import { verifyOrganizerToken } from '@/lib/actions';
import { useAlert } from '@/components/AlertProvider';

type LeaderboardEntry = Entry & { vote_count: number; rank: number };

export default function LeaderboardContent() {
  const { showAlert } = useAlert();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkToken() {
      const isValid = await verifyOrganizerToken(token);
      if (!isValid) {
        showAlert('Access denied! Admin token required.', 'error');
        window.location.href = '/';
        return;
      }
      loadLeaderboard();
    }
    checkToken();

    // Set up realtime subscriptions
    const votesChannel = supabase
      .channel('leaderboard-votes')
      .on(
        'postgres_changes' as any,
        { event: '*', schema: 'public', table: 'votes' },
        () => {
          loadLeaderboard();
        }
      )
      .subscribe();

    const entriesChannel = supabase
      .channel('leaderboard-entries')
      .on(
        'postgres_changes' as any,
        { event: '*', schema: 'public', table: 'entries' },
        () => {
          loadLeaderboard();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(votesChannel);
      supabase.removeChannel(entriesChannel);
    };
  }, [token, showAlert]);

  const loadLeaderboard = async () => {
    try {
      // Get all approved entries
      const { data: entriesData, error: entriesError } = await supabase
        .from('entries')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (entriesError) throw entriesError;

      // Get all votes
      const { data: votesData, error: votesError } = await supabase
        .from('votes')
        .select('*');

      if (votesError) throw votesError;

      // Calculate vote counts and rank
      const entriesWithVotes = (entriesData || []).map((entry: Entry) => {
        const entryVotes = (votesData || []).filter((v: any) => v.entry_id === entry.id);
        const totalVotes = entryVotes.reduce((sum: number, v: any) => sum + v.weight, 0);

        return {
          ...entry,
          vote_count: totalVotes
        };
      });

      // Sort by vote count and assign ranks
      entriesWithVotes.sort((a, b) => b.vote_count - a.vote_count);
      
      const rankedEntries = entriesWithVotes.map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));

      setEntries(rankedEntries);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050000] text-white flex items-center justify-center">
        <p className="text-xl font-mono">LOADING ENCRYPTED DATA...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050000] text-white p-4 selection:bg-red-600">
      <div className="max-w-4xl mx-auto py-12">
        <div className="mb-12 text-center">
          <h1 className="text-7xl font-title font-black mb-2 tracking-tighter text-red-600 text-glow">OPERATION HAWKINS 2.0</h1>
          <p className="text-red-900 font-bold tracking-[0.3em] text-sm uppercase font-mono">Classified Rankings</p>
          <div className="mt-6 px-4 py-1 border border-red-500 bg-red-600/10 inline-block rounded">
            <span className="text-red-500 text-[10px] font-black tracking-widest uppercase font-mono">LAB ACCESS ONLY</span>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-20 border border-red-900/30 bg-black/40 rounded">
            <p className="text-red-900 font-bold tracking-widest text-xs uppercase">No subjects registered in the database.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center bg-black/60 border border-red-900/20 rounded-lg p-6 transition-all duration-500 ${
                  entry.rank <= 3 ? 'border-red-600/50 shadow-[0_0_20px_rgba(255,0,0,0.1)]' : ''
                }`}
              >
                <div className={`w-14 h-14 flex items-center justify-center rounded font-black text-2xl mr-6 ${
                  entry.rank === 1 ? 'bg-red-600 text-black shadow-[0_0_20px_#ff0000]' :
                  entry.rank === 2 ? 'bg-red-800 text-black' :
                  entry.rank === 3 ? 'bg-red-950 text-red-500 border border-red-800' :
                  'bg-black border border-red-900 text-red-900'
                }`}>
                  {entry.rank}
                </div>
                
                <div className="relative w-20 h-20 mr-6">
                  <div className="absolute inset-0 bg-red-600/20 mix-blend-color rounded"></div>
                  <img
                    src={entry.photo_url}
                    alt={entry.title || 'Entry'}
                    className="w-full h-full object-cover rounded border border-red-900/30"
                  />
                </div>
                
                <div className="flex-1">
                  {entry.title && <h3 className="text-xl font-bold text-red-100 uppercase italic tracking-tight">{entry.title}</h3>}
                  <p className="text-[10px] text-red-900 font-black tracking-widest uppercase mt-1">Subject ID: {entry.id.slice(0, 12)}</p>
                </div>
                
                <div className="text-right">
                  <span className={`text-4xl font-black italic tracking-tighter ${
                    entry.rank === 1 ? 'text-red-600 text-glow' :
                    'text-red-900'
                  }`}>
                    {entry.vote_count}
                  </span>
                  <p className="text-[10px] text-red-950 font-black tracking-[0.2em] uppercase">Impact Factor</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-16 text-center">
          <a href={`/organizer?token=${token}`} className="text-red-900 hover:text-red-500 transition-colors font-bold tracking-widest text-xs uppercase">
            ← BACK TO LAB INTERFACE
          </a>
        </div>
      </div>
    </div>
  );
}
