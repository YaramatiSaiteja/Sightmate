import React, { useState, useEffect } from 'react';
import { Sparkles, X, Activity } from 'lucide-react';
import CameraSystem from './CameraSystem';
import { soundEffects } from '../../utils/AudioFeedback';
import { useVoice } from '../../context/VoiceContext';

export default function VisionScannerModal({ 
  isOpen, 
  onClose, 
  category = 'scene', 
  initialData = null 
}) {
  const { stopSpeaking } = useVoice();
  const [activeCategory, setActiveCategory] = useState(category);

  useEffect(() => {
    if (category) {
      setActiveCategory(category);
    }
  }, [category]);

  if (!isOpen) return null;

  const handleClose = () => {
    stopSpeaking();
    soundEffects.playTap();
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vision-modal-title"
    >
      <div className="w-full max-w-xl my-auto">
        {/* Category Switcher Tabs */}
        <div className="flex gap-2 p-2 bg-[#0d1424] rounded-2xl border border-slate-800 mb-3 overflow-x-auto shadow-xl" role="tablist" aria-label="Camera Vision Modes">
          {[
            { id: 'scene', label: 'Scene Scan' },
            { id: 'object', label: 'Find Object' },
            { id: 'text', label: 'Read Text' },
            { id: 'currency', label: 'Currency' },
            { id: 'color', label: 'Colors' }
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeCategory === tab.id}
              onClick={() => {
                setActiveCategory(tab.id);
                soundEffects.playTap();
              }}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all focus-visible:ring-4 focus-visible:ring-amber-400 touch-target ${
                activeCategory === tab.id
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Reusable Camera System */}
        <CameraSystem
          isOpen={true}
          onClose={handleClose}
          initialCategory={activeCategory}
        />
      </div>
    </div>
  );
}
