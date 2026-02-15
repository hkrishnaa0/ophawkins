'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { getDeviceId } from '@/lib/utils';
import { useAlert } from '@/components/AlertProvider';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const { showAlert } = useAlert();
  const [deviceId, setDeviceId] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected' | null>(null);

  useEffect(() => {
    const id = getDeviceId();
    setDeviceId(id);
    checkExistingSubmission(id);
  }, []);

  const checkExistingSubmission = async (id: string) => {
    const { data } = await supabase
      .from('entries')
      .select('*')
      .eq('device_id', id)
      .single();

    if (data) {
      setHasSubmitted(true);
      setStatus(data.status);
      setTitle(data.title || '');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !deviceId) return;

    setUploading(true);

    try {
      const fileName = `${deviceId}-${Date.now()}.${selectedFile.name.split('.').pop()}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('photos')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('photos')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase
        .from('entries')
        .insert({
          device_id: deviceId,
          photo_url: publicUrl,
          title: title || null,
          status: 'pending'
        });

      if (dbError) throw dbError;

      setHasSubmitted(true);
      setStatus('pending');
      showAlert('Submission received. Awaiting clearance.', 'success');
    } catch (error) {
      console.error('Error uploading:', error);
      showAlert('Transmission failed. Retry.', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (hasSubmitted) {
    return (
      <div className="min-h-screen bg-[#050000] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center border-2 border-red-900 bg-black/40 p-8 rounded-lg shadow-[0_0_50px_rgba(153,0,0,0.3)]">
          <div className="mb-6">
            <h1 className="text-4xl font-bold mb-2 tracking-tighter text-red-600 text-glow">ENTRY LOGGED</h1>
          </div>
          <p className="text-gray-400 mb-6 uppercase tracking-widest text-xs">The Lab has received your transmission.</p>
          <div className="mb-8">
            {status === 'pending' && (
              <div className="px-4 py-2 border border-red-900/50 bg-red-950/20 rounded inline-block">
                <span className="text-red-500 font-bold tracking-widest text-sm">STATUS: ANALYZING</span>
              </div>
            )}
            {status === 'approved' && (
              <div className="px-4 py-2 border border-red-500 bg-red-600/10 rounded inline-block">
                <span className="text-red-500 font-bold tracking-widest text-sm">STATUS: CLEARED</span>
              </div>
            )}
            {status === 'rejected' && (
              <div className="px-4 py-2 border border-red-800 bg-red-900/10 rounded inline-block">
                <span className="text-red-800 font-bold tracking-widest text-sm">STATUS: VOID</span>
              </div>
            )}
          </div>
          {status === 'approved' && (
            <a href="/vote" className="retro-button px-8 py-3 rounded text-sm w-full block">
              ENTER THE VOID
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050000] text-white p-4 selection:bg-red-600">
      <div className="max-w-2xl mx-auto py-16">
        <div className="text-center mb-12">
          <h1 className="text-8xl font-title font-black mb-2 tracking-tighter text-red-600 text-glow">OPERATION HAWKINS 2.0</h1>
          <p className="text-red-900 font-bold tracking-[0.3em] text-sm uppercase font-mono">Enter the Upside Down</p>
        </div>

        <div className="border border-red-900/30 bg-black/40 p-8 rounded shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="block text-xs font-bold mb-2 tracking-widest text-red-800 uppercase">Subject Identifier</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-hawkins w-full px-4 py-3 rounded focus:outline-none uppercase font-bold text-sm"
                placeholder="NICKNAME / CODENAME"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2 tracking-widest text-red-800 uppercase">Visual Asset Submission</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                required
                className="input-hawkins w-full px-4 py-3 rounded file:mr-4 file:py-1 file:px-4 file:rounded file:border-0 file:bg-red-600 file:text-black file:font-bold file:text-xs file:uppercase cursor-pointer"
              />
            </div>

            {preview && (
              <div className="mt-4 relative">
                <div className="absolute inset-0 bg-red-600/10 mix-blend-color"></div>
                <img src={preview} alt="Preview" className="w-full max-h-96 object-contain rounded border border-red-900/50" />
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="retro-button w-full py-4 rounded text-lg"
            >
              {uploading ? 'UPLOADING TO LAB...' : 'INITIATE DEPLOYMENT'}
            </button>
          </form>
        </div>

        <div className="mt-12 text-center">
          <a href="/vote" className="text-red-900 hover:text-red-500 transition-colors font-bold tracking-widest text-xs">
            VIEW OTHER SUBJECTS →
          </a>
        </div>
      </div>
    </div>
  );
}
