'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase, Entry } from '@/lib/supabase';
import { getDeviceId } from '@/lib/utils';
import { useAlert } from '@/components/AlertProvider';

type EntryWithVotes = Entry & { vote_count: number };

export const dynamic = 'force-dynamic';

export default function VotePage() {
  const { showAlert } = useAlert();
  const [entries, setEntries] = useState<EntryWithVotes[]>([]);
  const [deviceId, setDeviceId] = useState('');
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedFor, setVotedFor] = useState<string | null>(null);

  useEffect(() => {
    const id = getDeviceId();
    setDeviceId(id);
    loadEntries(id);

    // Set up realtime subscription
    const votesChannel = supabase
      .channel('public-votes')
      .on(
        'postgres_changes' as any,
        { event: '*', schema: 'public', table: 'votes' },
        () => {
          loadEntries(id);
        }
      )
      .subscribe();

    const entriesChannel = supabase
      .channel('public-entries')
      .on(
        'postgres_changes' as any,
        { event: '*', schema: 'public', table: 'entries' },
        () => {
          loadEntries(id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(votesChannel);
      supabase.removeChannel(entriesChannel);
    };
  }, []);

  const loadEntries = async (id: string) => {
    try {
      // Check if user has already voted
      const { data: existingVotes, error: voteCheckError } = await supabase
        .from('votes')
        .select('entry_id')
        .eq('voter_device_id', id);

      if (voteCheckError) throw voteCheckError;

      if (existingVotes && existingVotes.length > 0) {
        setHasVoted(true);
        setVotedFor(existingVotes[0].entry_id);
      }

      // Get approved entries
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

      // Calculate vote counts
      const entriesWithVotes = (entriesData || []).map((entry: Entry) => {
        const entryVotes = (votesData || []).filter((v: any) => v.entry_id === entry.id);
        const totalVotes = entryVotes.reduce((sum: number, v: any) => sum + v.weight, 0);

        return {
          ...entry,
          vote_count: totalVotes
        };
      });

      setEntries(entriesWithVotes);
    } catch (error) {
      console.error('Error loading entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (entryId: string) => {
    if (!deviceId || hasVoted) return;

    try {
      const { error } = await supabase
        .from('votes')
        .insert({
          entry_id: entryId,
          voter_device_id: deviceId,
          weight: 1
        });

      if (error) {
        if (error.code === '23505') {
          showAlert('You have already voted!', 'warning');
        } else {
          throw error;
        }
      } else {
        setHasVoted(true);
        setVotedFor(entryId);
        showAlert('Vote recorded!', 'success');
        loadEntries(deviceId);
      }
    } catch (error) {
      console.error('Error voting:', error);
      showAlert('Error recording vote. Please try again.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="min-h-screen bg-[#050000] text-white flex items-center justify-center p-4 selection:bg-red-600">
        <div className="max-w-md w-full text-center border-2 border-red-900/50 bg-black/40 p-12 rounded-lg shadow-[0_0_50px_rgba(153,0,0,0.2)]">
          <h1 className="text-5xl font-title font-black mb-6 tracking-tighter text-red-600 text-glow">OPERATION HAWKINS 2.0</h1>
          <div className="mb-8 px-4 py-2 border border-red-900/30 bg-red-950/10 rounded inline-block">
            <span className="text-red-800 font-bold tracking-widest text-xs uppercase font-mono">EMPTY DATABASE</span>
          </div>
          <p className="text-red-400/60 mb-8 uppercase tracking-widest text-xs font-bold">No subjects registered. Initiate deployment sequence.</p>
          <Link href="/" className="retro-button inline-block px-8 py-4 rounded text-sm">
            DEPLOY ASSET
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050000] text-white p-4 selection:bg-red-600">
      <div className="max-w-7xl mx-auto py-12">
        <div className="mb-12 text-center">
          <h1 className="text-8xl font-title font-black mb-2 tracking-tighter text-red-600 text-glow">OPERATION HAWKINS 2.0</h1>
          <p className="text-red-900 font-bold tracking-[0.3em] text-sm uppercase font-mono">Choose Your Subject</p>
          {hasVoted && (
            <div className="mt-6 px-4 py-2 border border-red-500 bg-red-600/10 inline-block rounded">
              <span className="text-red-500 font-bold tracking-widest text-xs uppercase">VOTE SEALED</span>
            </div>
          )}
        </div>

        {/* Voting Status Panel */}
        <div className="mb-12 p-6 border border-red-900/30 bg-black/40 rounded shadow-inner text-center">
          <p className="text-red-800 font-bold tracking-widest text-xs uppercase">
            {hasVoted 
              ? "Your choice has been recorded. The portal is closed." 
              : "SELECT ONE SUBJECT. ONE VOTE PER OPERATIVE. NO REVERSALS."}
          </p>
        </div>

        {/* Entries Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className={`bg-black/60 border border-red-900/20 rounded-lg overflow-hidden transition-all duration-500 group ${
                votedFor === entry.id ? 'border-red-600 shadow-[0_0_30px_rgba(255,0,0,0.2)]' : 'hover:border-red-800'
              }`}
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <div className="absolute inset-0 bg-red-900/10 mix-blend-color group-hover:bg-transparent transition-all duration-700"></div>
                <img
                  src={entry.photo_url}
                  alt={entry.title || 'Entry'}
                  className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                {entry.title && (
                  <h3 className="text-lg font-bold mb-3 tracking-tight text-red-100 uppercase italic">
                    {entry.title}
                  </h3>
                )}
                <div className="flex items-center justify-between border-t border-red-900/30 pt-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-red-900 font-black tracking-widest uppercase">Vote Count</span>
                    <span className="text-xl font-bold text-red-600 text-glow">{entry.vote_count}</span>
                  </div>
                  {votedFor === entry.id && (
                    <span className="text-red-500 text-[10px] font-black tracking-widest uppercase bg-red-600/10 px-2 py-1 border border-red-600/50 rounded">SELECTED</span>
                  )}
                </div>
                <button
                  onClick={() => handleVote(entry.id)}
                  disabled={hasVoted}
                  className={`w-full mt-6 py-3 rounded text-xs font-black tracking-widest transition-all uppercase ${
                    hasVoted
                      ? votedFor === entry.id 
                        ? 'bg-red-600 text-black border-2 border-red-600' 
                        : 'bg-transparent text-red-950 border-2 border-red-950 cursor-not-allowed'
                      : 'retro-button'
                  }`}
                >
                  {hasVoted ? (votedFor === entry.id ? 'TARGET IDENTIFIED' : 'ACCESS DENIED') : 'SELECT SUBJECT'}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/" className="text-red-900 hover:text-red-500 transition-colors font-bold tracking-widest text-xs uppercase">
            ← RETURN TO LAB
          </Link>
        </div>
      </div>
    </div>
  );
}
