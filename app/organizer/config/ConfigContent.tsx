'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase, Config } from '@/lib/supabase';
import { verifyOrganizerToken } from '@/lib/actions';
import { useAlert } from '@/components/AlertProvider';

export default function ConfigContent() {
  const { showAlert } = useAlert();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [config, setConfig] = useState<Config | null>(null);
  const [submissionDeadline, setSubmissionDeadline] = useState('');
  const [votingStart, setVotingStart] = useState('');
  const [votingEnd, setVotingEnd] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkToken() {
      const isValid = await verifyOrganizerToken(token);
      if (!isValid) {
        showAlert('Invalid organizer token!', 'error');
        window.location.href = '/';
        return;
      }
      loadConfig();
    }
    checkToken();
  }, [token, showAlert]);

  const loadConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('config')
        .select('*')
        .eq('id', 1)
        .single();

      if (error) throw error;

      setConfig(data);
      setSubmissionDeadline(data.submission_deadline || '');
      setVotingStart(data.voting_start || '');
      setVotingEnd(data.voting_end || '');
    } catch (error) {
      console.error('Error loading config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('config')
        .update({
          submission_deadline: submissionDeadline || null,
          voting_start: votingStart || null,
          voting_end: votingEnd || null
        })
        .eq('id', 1);

      if (error) throw error;

      showAlert('Timeline settings saved!', 'success');
      loadConfig();
    } catch (error) {
      console.error('Error saving config:', error);
      showAlert('Error saving settings.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050000] text-white flex items-center justify-center">
        <p className="text-xl font-mono">LOADING SYSTEM CONFIG...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050000] text-white p-4 selection:bg-red-600">
      <div className="max-w-2xl mx-auto py-12">
        <h1 className="text-7xl font-title font-black mb-2 text-center tracking-tighter text-red-600 text-glow">TIMELINE CONFIG</h1>
        <p className="text-red-900 font-bold tracking-[0.3em] text-sm uppercase text-center font-mono">OPERATION HAWKINS 2.0 - MISSION TIMING</p>

        <form onSubmit={handleSave} className="space-y-6 mt-12">
          <div>
            <label className="block text-xs font-black mb-2 tracking-widest text-red-800 uppercase font-mono">SUBMISSION DEADLINE</label>
            <input
              type="datetime-local"
              value={submissionDeadline}
              onChange={(e) => setSubmissionDeadline(e.target.value)}
              className="input-hawkins w-full px-4 py-3 rounded focus:outline-none font-bold"
            />
            <p className="text-[10px] text-red-950 mt-1 uppercase font-black">When asset deployment closes</p>
          </div>

          <div>
            <label className="block text-xs font-black mb-2 tracking-widest text-red-800 uppercase font-mono">VOTING COMMENCES</label>
            <input
              type="datetime-local"
              value={votingStart}
              onChange={(e) => setVotingStart(e.target.value)}
              className="input-hawkins w-full px-4 py-3 rounded focus:outline-none font-bold"
            />
            <p className="text-[10px] text-red-950 mt-1 uppercase font-black">When voting operations begin</p>
          </div>

          <div>
            <label className="block text-xs font-black mb-2 tracking-widest text-red-800 uppercase font-mono">VOTING CONCLUDES</label>
            <input
              type="datetime-local"
              value={votingEnd}
              onChange={(e) => setVotingEnd(e.target.value)}
              className="input-hawkins w-full px-4 py-3 rounded focus:outline-none font-bold"
            />
            <p className="text-[10px] text-red-950 mt-1 uppercase font-black">When voting operations end</p>
          </div>

          <button
            type="submit"
            className="retro-button w-full py-4 rounded text-lg mt-8"
          >
            UPDATE TIMELINE
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-red-900/30 space-y-4 text-center">
          <a href={`/organizer?token=${token}`} className="block text-red-900 hover:text-red-500 transition-colors font-bold tracking-widest text-xs uppercase font-mono">
            ← RETURN TO COMMAND
          </a>
          <a href={`/leaderboard?token=${token}`} className="block text-red-600 hover:text-red-400 transition-colors font-bold tracking-widest text-xs uppercase font-mono">
            CLASSIFIED LEADERBOARD →
          </a>
        </div>
      </div>
    </div>
  );
}
