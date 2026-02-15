'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type AlertType = 'success' | 'error' | 'warning' | 'info';

interface AlertContextType {
  showAlert: (message: string, type?: AlertType) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function useAlert() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider');
  }
  return context;
}

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alert, setAlert] = useState<{ message: string; type: AlertType } | null>(null);

  const showAlert = (message: string, type: AlertType = 'info') => {
    setAlert({ message, type });
  };

  const closeAlert = () => {
    setAlert(null);
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {alert && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative max-w-md w-full bg-black border-2 border-red-600 rounded-lg shadow-[0_0_50px_rgba(255,0,0,0.3)] animate-in zoom-in duration-200">
            {/* Header Bar */}
            <div className={`h-2 ${
              alert.type === 'success' ? 'bg-red-600' :
              alert.type === 'error' ? 'bg-red-800' :
              alert.type === 'warning' ? 'bg-red-700' :
              'bg-red-600'
            }`}></div>

            {/* Content */}
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                  alert.type === 'success' ? 'border-red-600 bg-red-600/20' :
                  alert.type === 'error' ? 'border-red-800 bg-red-800/20' :
                  alert.type === 'warning' ? 'border-red-700 bg-red-700/20' :
                  'border-red-600 bg-red-600/20'
                }`}>
                  {alert.type === 'success' && (
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {alert.type === 'error' && (
                    <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                  {alert.type === 'warning' && (
                    <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  )}
                  {alert.type === 'info' && (
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>

                <div className="flex-1">
                  <p className="text-white font-bold text-sm leading-relaxed">
                    {alert.message}
                  </p>
                </div>
              </div>

              <button
                onClick={closeAlert}
                className="mt-6 w-full retro-button py-2 rounded text-xs"
              >
                ACKNOWLEDGE
              </button>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
}
