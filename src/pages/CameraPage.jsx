import React from 'react';
import CameraSystem from '../components/common/CameraSystem';
import { Camera } from 'lucide-react';

export default function CameraPage() {
  return (
    <main 
      id="main-content" 
      tabIndex="-1" 
      className="px-4 py-4 sm:px-6 max-w-xl mx-auto space-y-4 pb-28 focus:outline-none"
      aria-label="Assistive Camera and Scene Monitoring"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Camera className="w-7 h-7 text-amber-400" aria-hidden="true" />
            <span>Assistive Camera</span>
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Capture, upload, or start battery-efficient Scene Monitoring (5s - 10s)
          </p>
        </div>
      </div>

      <CameraSystem isOpen={true} />
    </main>
  );
}
