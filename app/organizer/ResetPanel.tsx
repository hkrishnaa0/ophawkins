'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { resetAllEntries } from '@/lib/actions';
import { useAlert } from '@/components/AlertProvider';

export default function ResetPanel() {
  const { showAlert } = useAlert();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleReset = async () => {
    if (confirmText !== 'RESET ALL DATA') {
      showAlert('You must type "RESET ALL DATA" exactly to confirm.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const result = await resetAllEntries(token);
      
      if (result.success) {
        showAlert('All entries and photos have been deleted successfully.', 'success');
        setShowConfirm(false);
        setConfirmText('');
        window.location.reload();
      } else {
        showAlert(`Error: ${result.error || 'Unknown error'}`, 'error');
      }
    } catch (error) {
      console.error('Reset failed:', error);
      showAlert('Failed to reset. Check console for details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-2 border-red-600 bg-red-950/20 rounded-lg p-6 mt-8">
      <h2 className="text-xl font-black text-red-600 mb-2 tracking-widest uppercase font-mono">DANGER ZONE</h2>
      <p className="text-red-900 text-xs mb-4 font-bold uppercase tracking-wider">Nuclear Option - Delete All Subjects & Assets</p>
      
      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="bg-transparent border-2 border-red-600 text-red-600 px-6 py-2 rounded font-black text-xs uppercase tracking-widest hover:bg-red-600 hover:text-black transition-all"
        >
          INITIATE RESET
        </button>
      ) : (
        <div className="space-y-4">
          <p className="text-red-500 text-sm font-bold">
            This will permanently delete:
          </p>
          <ul className="text-red-800 text-xs space-y-1 list-disc list-inside font-mono">
            <li>All photo entries from the database</li>
            <li>All votes and impact records</li>
            <li>All uploaded images from storage</li>
          </ul>
          
          <div>
            <label className="block text-xs font-black mb-2 text-red-600 uppercase tracking-widest">
              Type &quot;RESET ALL DATA&quot; to confirm:
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full px-4 py-2 bg-black border-2 border-red-600 rounded text-red-500 focus:outline-none font-mono font-bold"
              placeholder="RESET ALL DATA"
            />
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleReset}
              disabled={loading || confirmText !== 'RESET ALL DATA'}
              className="flex-1 bg-red-600 text-black px-6 py-3 rounded font-black text-xs uppercase tracking-widest hover:bg-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'EXECUTING...' : 'CONFIRM RESET'}
            </button>
            <button
              onClick={() => {
                setShowConfirm(false);
                setConfirmText('');
              }}
              className="flex-1 bg-transparent border-2 border-red-900 text-red-900 px-6 py-3 rounded font-black text-xs uppercase tracking-widest hover:border-red-600 hover:text-red-600 transition-all"
            >
              CANCEL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
