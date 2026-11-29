import React, { useState, useEffect } from 'react';
import { Battery, BatteryCharging, Wifi, WifiOff, Sun, MapPin, ShieldCheck } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../utils/AudioFeedback';

export default function CurrentStatusCard() {
  const { announce } = useAccessibility();
  const [batteryLevel, setBatteryLevel] = useState(88);
  const [isCharging, setIsCharging] = useState(true);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [lightLevel, setLightLevel] = useState('Optimal (320 Lux)');
  const [locationStatus, setLocationStatus] = useState('San Francisco, CA (GPS High Accuracy)');

  // Read actual battery if available
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.getBattery) {
      navigator.getBattery().then((battery) => {
        setBatteryLevel(Math.round(battery.level * 100));
        setIsCharging(battery.charging);

        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(battery.level * 100));
        });
        battery.addEventListener('chargingchange', () => {
          setIsCharging(battery.charging);
        });
      }).catch(() => {
        // Fallback default
      });
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleReadStatus = () => {
    soundEffects.playTap();
    const statusText = `Current status: Battery ${batteryLevel}% ${isCharging ? 'and charging' : ''}. Network connection is ${isOnline ? 'online' : 'offline'}. Lighting is ${lightLevel}. Location: ${locationStatus}.`;
    announce(statusText);
  };

  return (
    <section 
      aria-labelledby="current-status-heading"
      className="card-element rounded-3xl bg-[#11192a] border border-slate-700/80 p-5 shadow-xl"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 id="current-status-heading" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <span>Current System Status</span>
        </h2>
        <button
          onClick={handleReadStatus}
          className="text-xs text-amber-400 hover:text-amber-300 font-bold underline focus-visible:ring-4 focus-visible:ring-amber-400 rounded-lg p-1"
          aria-label="Read full device status aloud"
        >
          Read Status Aloud
        </button>
      </div>

      {/* Grid of status indicators */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Battery */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
            {isCharging ? (
              <BatteryCharging className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Battery className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Battery</div>
            <div className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>{batteryLevel}%</span>
              {isCharging && <span className="text-[10px] text-amber-400 font-normal">Charging</span>}
            </div>
          </div>
        </div>

        {/* Network */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-slate-800 flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${isOnline ? 'bg-sky-500/15 text-sky-400' : 'bg-red-500/15 text-red-400'}`}>
            {isOnline ? (
              <Wifi className="w-5 h-5" aria-hidden="true" />
            ) : (
              <WifiOff className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Connectivity</div>
            <div className="text-sm font-bold text-white">
              {isOnline ? 'Online (5G)' : 'Offline'}
            </div>
          </div>
        </div>

        {/* Ambient Lighting Sensor Guide */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-400/15 text-amber-400">
            <Sun className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Ambient Light</div>
            <div className="text-sm font-bold text-white">
              {lightLevel}
            </div>
          </div>
        </div>

        {/* GPS Location */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-slate-800 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/15 text-purple-400">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">GPS Location</div>
            <div className="text-sm font-bold text-white truncate max-w-[120px]">
              Active & Accurate
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
