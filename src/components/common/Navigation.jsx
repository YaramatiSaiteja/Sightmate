import React from 'react';
import { NavLink } from 'react-router-dom';
import { Mic, Clock, AlertTriangle, Settings } from 'lucide-react';
import { soundEffects } from '../../utils/AudioFeedback';
import { useAccessibility } from '../../context/AccessibilityContext';

export default function Navigation() {
  const { t, triggerHaptic } = useAccessibility();

  const navItems = [
    {
      to: '/',
      label: t('navAssistant'),
      icon: Mic,
      ariaLabel: `${t('navAssistant')} - Voice Dashboard`
    },
    {
      to: '/history',
      label: t('navHistory'),
      icon: Clock,
      ariaLabel: `${t('navHistory')} - Past Scans`
    },
    {
      to: '/emergency',
      label: t('navEmergency'),
      icon: AlertTriangle,
      badge: 'SOS',
      ariaLabel: `${t('navEmergency')} - Emergency SOS`
    },
    {
      to: '/settings',
      label: t('navSettings'),
      icon: Settings,
      ariaLabel: `${t('navSettings')} - Preferences`
    }
  ];

  const handleTabClick = () => {
    soundEffects.playTap();
    triggerHaptic([30]);
  };

  return (
    <nav
      aria-label="Primary Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0d1424]/95 backdrop-blur-md border-t border-slate-800 pb-safe shadow-2xl"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 px-2 py-1.5 gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={handleTabClick}
            className={({ isActive }) => `
              relative flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all duration-150 touch-target select-none
              focus-visible:ring-4 focus-visible:ring-amber-400 focus-visible:outline-none
              ${isActive
                ? (item.to === '/emergency'
                  ? 'bg-red-500/20 text-red-400 font-bold border border-red-500/40'
                  : 'bg-amber-400/15 text-amber-400 font-bold border border-amber-400/30 shadow-inner')
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 font-medium'
              }
            `}
            aria-label={item.ariaLabel}
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <item.icon
                    className={`w-6 h-6 transition-transform ${isActive ? 'scale-110' : ''} ${item.to === '/emergency' && isActive ? 'text-red-400' : ''
                      }`}
                    aria-hidden="true"
                  />
                  {item.badge && (
                    <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-red-600 text-white font-black text-[9px] rounded-full uppercase tracking-tighter">
                      SOS
                    </span>
                  )}
                </div>
                <span className="text-xs mt-1 tracking-tight truncate max-w-[80px]">
                  {item.label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
