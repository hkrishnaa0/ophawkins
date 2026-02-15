'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase, Entry } from '@/lib/supabase';
import { verifyOrganizerToken } from '@/lib/actions';
import { getDeviceId } from '@/lib/utils';
import ResetPanel from './ResetPanel';
import { useAlert } from '@/components/AlertProvider';

type EntryWithVotes = Entry & { vote_count: number };

export default function OrganizerContent() {
  const { showAlert } = useAlert();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [entries, setEntries] = useState<EntryWithVotes[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'all'>('pending');

  useEffect(() => {
    async function checkToken() {
      const isValid = await verifyOrganizerToken(token);
      if (!isValid) {
        showAlert('Invalid organizer token!', 'error');
        window.location.href = '/';
        return;
      }
      loadEntries();
    }
    checkToken();

    // Set up realtime subscriptions
    const entriesChannel = supabase
      .channel('organizer-entries')
      .on(
        'postgres_changes' as any,
        { event: '*', schema: 'public', table: 'entries' },
        () => {
          loadEntries();
        }
      )
      .subscribe();

    const votesChannel = supabase
      .channel('organizer-votes')
      .on(
        'postgres_changes' as any,
        { event: '*', schema: 'public', table: 'votes' },
        () => {
          loadEntries();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(entriesChannel);
      supabase.removeChannel(votesChannel);
    };
  }, [token, showAlert]);

  const loadEntries = async () => {
    try {
      // Get all entries
      const { data: entriesData, error: entriesError } = await supabase
        .from('entries')
        .select('*')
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

  const updateStatus = async (entryId: string, status: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('entries')
        .update({ status })
        .eq('id', entryId);

      if (error) throw error;

      // Reload entries
      loadEntries();
      showAlert(`Entry ${status}!`, 'success');
    } catch (error) {
      console.error('Error updating status:', error);
      showAlert('Error updating entry status.', 'error');
    }
  };

  const handleVote = async (entryId: string) => {
    if (!token) return;

    try {
      const deviceId = getDeviceId();
      const { error } = await supabase
        .from('votes')
        .insert({
          entry_id: entryId,
          voter_device_id: `organizer_${deviceId}`,
          weight: 10 // Organizers get 10x weight
        });

      if (error) {
        if (error.code === '23505') {
          showAlert('You have already voted for this entry!', 'warning');
        } else {
          throw error;
        }
      } else {
        loadEntries();
        showAlert('Vote recorded (10x weight)!', 'success');
      }
    } catch (error) {
      console.error('Error voting:', error);
      showAlert('Error recording vote.', 'error');
    }
  };

  const filteredEntries = entries.filter(entry => {
    if (activeTab === 'all') return true;
    return entry.status === activeTab;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050000] text-white p-4 selection:bg-red-600">
      <div className="max-w-7xl mx-auto py-12">
        <div className="mb-12 text-center">
          <h1 className="text-7xl font-title font-black mb-2 tracking-tighter text-red-600 text-glow">LAB COMMAND</h1>
          <p className="text-red-900 font-bold tracking-[0.3em] text-sm uppercase font-mono">Operation Hawkins 2.0 - Management</p>
          <div className="mt-8 flex justify-center gap-6">
            <a href={`/leaderboard?token=${token}`} className="retro-button px-6 py-2 rounded text-xs">
              VIEW RANKINGS
            </a>
            <a href={`/organizer/config?token=${token}`} className="px-6 py-2 rounded text-xs font-bold border-2 border-red-950 text-red-900 hover:border-red-600 hover:text-red-600 transition-all uppercase tracking-widest">
              MISSION TIMING
            </a>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-8 mb-12 border-b border-red-900/30">
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-4 text-xs font-black tracking-[0.2em] transition-all uppercase ${
              activeTab === 'pending'
                ? 'border-b-2 border-red-600 text-red-600 text-glow'
                : 'text-red-950 hover:text-red-800'
            }`}
          >
            AWAITING ANALYSIS ({entries.filter(e => e.status === 'pending').length})
          </button>
          <button
            onClick={() => setActiveTab('approved')}
            className={`pb-4 text-xs font-black tracking-[0.2em] transition-all uppercase ${
              activeTab === 'approved'
                ? 'border-b-2 border-red-600 text-red-600 text-glow'
                : 'text-red-950 hover:text-red-800'
            }`}
          >
            CLEARED SUBJECTS ({entries.filter(e => e.status === 'approved').length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-4 text-xs font-black tracking-[0.2em] transition-all uppercase ${
              activeTab === 'all'
                ? 'border-b-2 border-red-600 text-red-600 text-glow'
                : 'text-red-950 hover:text-red-800'
            }`}
          >
            TOTAL DATABASE ({entries.length})
          </button>
        </div>

        {/* Entries Grid */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-20 border border-red-900/10 bg-black/20 rounded">
            <p className="text-red-950 font-bold tracking-widest text-xs uppercase">No subjects found in current query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="bg-black/60 border border-red-900/20 rounded-lg overflow-hidden group hover:border-red-900/50 transition-all"
              >
                <div className="relative aspect-square">
                  <div className="absolute inset-0 bg-red-900/20 mix-blend-color group-hover:bg-transparent transition-all"></div>
                  <img
                    src={entry.photo_url}
                    alt={entry.title || 'Entry'}
                    className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all"
                  />
                </div>
                <div className="p-6">
                  {entry.title && <h3 className="text-lg font-bold text-red-100 uppercase italic mb-4">{entry.title}</h3>}
                  <div className="flex items-center gap-4 mb-6">
                    <span className={`px-3 py-1 text-[10px] font-black tracking-widest rounded uppercase border ${
                      entry.status === 'approved' ? 'border-red-600 text-red-600 bg-red-600/10' :
                      entry.status === 'pending' ? 'border-red-900 text-red-900 bg-red-900/10' :
                      'border-gray-800 text-gray-800'
                    }`}>
                      {entry.status}
                    </span>
                    <span className="text-[10px] text-red-950 font-black tracking-widest uppercase">{entry.vote_count} IMPACTS</span>
                  </div>

                  {entry.status === 'pending' && (
                    <div className="flex gap-4">
                      <button
                        onClick={() => updateStatus(entry.id, 'approved')}
                        className="flex-1 bg-red-600 text-black py-2 rounded text-[10px] font-black tracking-widest uppercase hover:bg-red-500 transition-all"
                      >
                        CLEAR
                      </button>
                      <button
                        onClick={() => updateStatus(entry.id, 'rejected')}
                        className="flex-1 border-2 border-red-900 text-red-900 py-2 rounded text-[10px] font-black tracking-widest uppercase hover:border-red-600 hover:text-red-600 transition-all"
                      >
                        VOID
                      </button>
                    </div>
                  )}

                  {entry.status === 'approved' && (
                    <button
                      onClick={() => handleVote(entry.id)}
                      className="w-full retro-button py-2 rounded text-[10px]"
                    >
                      INJECT VOTE (10x)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <ResetPanel />

        <div className="mt-16 pt-8 border-t border-red-900/30 flex justify-center gap-8">
          <a href={`/leaderboard?token=${token}`} className="text-red-600 hover:text-red-400 font-bold tracking-widest text-xs uppercase">
            VIEW RANKINGS →
          </a>
          <a href="/vote" className="text-red-900 hover:text-red-600 font-bold tracking-widest text-xs uppercase">
            PUBLIC INTERFACE →
          </a>
        </div>
      </div>
    </div>
  );
}
