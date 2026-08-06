import React from 'react';
import { Loader } from '../components/ui/Loader';

export const LoadingLayout = ({ message = 'Initializing Smart Survey Platform...' }) => {
  return (
    <div className="min-h-screen bg-gov-slate-50 flex items-center justify-center p-4">
      <div className="bg-white border border-gov-slate-200 rounded-gov shadow-card p-8 flex flex-col items-center max-w-sm w-full text-center">
        <Loader size="lg" label={message} />
      </div>
    </div>
  );
};
