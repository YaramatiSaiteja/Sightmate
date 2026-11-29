import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Eye, Compass, DollarSign, Palette, AlertTriangle, Activity, Camera } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../utils/AudioFeedback';

export default function QuickActionsCard({ onOpenScanner }) {
  const navigate = useNavigate();
  const { announce, triggerHaptic } = useAccessibility();

  const actions = [
    {
      id: 'text',
      title: 'Read Text',
      subtitle: 'Prescriptions, mail & signs',
      icon: FileText,
      color: 'from-amber-500 to-yellow-400 text-slate-950',
      action: () => onOpenScanner('text')
    },
    {
      id: 'object',
      title: 'Identify Objects',
      subtitle: 'Keys, obstacles & items',
      icon: Eye,
      color: 'from-sky-500 to-cyan-400 text-slate-950',
      action: () => onOpenScanner('object')
    },
    {
      id: 'scene',
      title: 'Describe Scene',
      subtitle: 'Surroundings & crosswalks',
      icon: Compass,
      color: 'from-emerald-500 to-teal-400 text-slate-950',
      action: () => onOpenScanner('scene')
    },
    {
      id: 'currency',
      title: 'Currency Reader',
      subtitle: 'Bills & banknote value',
      icon: DollarSign,
      color: 'from-purple-500 to-indigo-400 text-white',
      action: () => onOpenScanner('currency')
    },
    {
      id: 'color',
      title: 'Color Identifier',
      subtitle: 'Clothing & object colors',
      icon: Palette,
      color: 'from-pink-500 to-rose-400 text-white',
      action: () => onOpenScanner('color')
    },
    {
      id: 'emergency',
      title: 'Emergency SOS',
      subtitle: 'Alerts, sirens & contacts',
      icon: AlertTriangle,
      color: 'from-red-600 to-rose-600 text-white',
      action: () => {
        soundEffects.playTap();
        triggerHaptic([150, 50, 150]);
        navigate('/emergency');
      }
    }
  ];

  const handleActionClick = (act) => {
    soundEffects.playTap();
    triggerHaptic([60]);
    announce(`Opening ${act.title}`);
    act.action();
  };

  return (
    <section 
      aria-labelledby="quick-actions-heading"
      className="card-element rounded-3xl bg-[#11192a] border border-slate-700/80 p-5 sm:p-6 shadow-xl space-y-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 id="quick-actions-heading" className="text-base font-bold text-white tracking-tight">
            Assistive Vision Tools
          </h2>
          <p className="text-xs text-slate-400">Large touch-friendly accessibility controls</p>
        </div>

        {/* Direct Scene Monitoring Camera Launch Button */}
        <button
          onClick={() => {
            soundEffects.playTap();
            triggerHaptic([80]);
            announce('Launching Scene Monitoring Camera');
            onOpenScanner('scene');
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold hover:bg-emerald-500/30 touch-target focus-visible:ring-4 focus-visible:ring-emerald-400"
          aria-label="Open Camera in Scene Monitoring Mode"
        >
          <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-400" aria-hidden="true" />
          <span>Scene Monitor</span>
        </button>
      </div>

      {/* High-visibility Action Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {actions.map((act) => (
          <button
            key={act.id}
            onClick={() => handleActionClick(act)}
            className={`flex flex-col text-left p-4 rounded-2xl bg-gradient-to-br ${act.color} active:scale-95 transition-all shadow-md hover:shadow-lg focus-visible:ring-4 focus-visible:ring-white touch-target`}
            aria-label={`${act.title} - ${act.subtitle}`}
          >
            <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center mb-2">
              <act.icon className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
            </div>
            <span className="font-extrabold text-sm sm:text-base tracking-tight leading-tight">
              {act.title}
            </span>
            <span className="text-[11px] font-semibold opacity-90 mt-1 leading-snug">
              {act.subtitle}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
