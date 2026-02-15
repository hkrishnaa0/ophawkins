'use client';

import { Suspense } from 'react';
import ConfigContent from './ConfigContent';

export const dynamic = 'force-dynamic';

export default function ConfigPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    }>
      <ConfigContent />
    </Suspense>
  );
}
