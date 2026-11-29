import React, { useState, useMemo } from 'react';
import { Clock, Search, Volume2, Trash2, Download, Filter, FileText, DollarSign, Compass, Eye, Sparkles, AlertCircle } from 'lucide-react';
import { useHistory } from '../context/HistoryContext';
import { useVoice } from '../context/VoiceContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { soundEffects } from '../utils/AudioFeedback';

export default function ActivityHistory() {
  const { history, removeHistoryItem, clearHistory, exportHistory } = useHistory();
  const { speak } = useVoice();
  const { announce, triggerHaptic, getTextSizeClass } = useAccessibility();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filters = ['ALL', 'TEXT OCR', 'CURRENCY', 'SCENE', 'OBJECTS', 'VOICE'];

  const filteredHistory = useMemo(() => {
    return history.filter(item => {
      const matchesSearch = 
        (item.title && item.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.summary && item.summary.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.details && item.details.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCategory = 
        selectedFilter === 'ALL' || 
        (item.category && item.category.toUpperCase().includes(selectedFilter.replace(' ', '')));

      return matchesSearch && matchesCategory;
    });
  }, [history, searchTerm, selectedFilter]);

  const handleSpeakItem = (item) => {
    soundEffects.playTap();
    triggerHaptic([40]);
    const textToSpeak = `${item.title}. ${item.summary}. ${item.details || ''}`;
    speak(textToSpeak);
    announce(`Reading item: ${item.title}`);
  };

  const handleDelete = (id, title) => {
    soundEffects.playTap();
    triggerHaptic([50]);
    removeHistoryItem(id);
    announce(`Deleted ${title} from history`);
  };

  const handleClearAll = () => {
    soundEffects.playTap();
    clearHistory();
    setShowClearConfirm(false);
    announce('All activity history has been cleared');
  };

  return (
    <main 
      id="main-content" 
      tabIndex="-1" 
      className="px-4 py-4 sm:px-6 max-w-xl mx-auto space-y-4 pb-28 focus:outline-none"
      aria-label="Activity History and Past Interactions"
    >
      {/* Page Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Clock className="w-7 h-7 text-amber-400" aria-hidden="true" />
            <span>Activity History</span>
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Review past voice questions, vision scans and detections
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={exportHistory}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-400 border border-slate-700 focus-visible:ring-4 focus-visible:ring-amber-400 touch-target"
            aria-label="Export activity log to JSON file"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export</span>
          </button>
        )}
      </div>

      {/* Accessible Search Bar */}
      <div className="relative">
        <label htmlFor="history-search" className="sr-only">
          Search past activities
        </label>
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-5 h-5" aria-hidden="true" />
        </div>
        <input
          id="history-search"
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search prescriptions, currency, notes..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#11192a] border border-slate-700 text-white placeholder-slate-400 text-sm focus-visible:ring-4 focus-visible:ring-amber-400 focus-visible:outline-none touch-target font-medium"
        />
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter activity category">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => {
              setSelectedFilter(f);
              soundEffects.playTap();
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all whitespace-nowrap focus-visible:ring-4 focus-visible:ring-amber-400 touch-target ${
              selectedFilter === f
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            aria-pressed={selectedFilter === f}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Clear Confirmation Bar */}
      {showClearConfirm && (
        <div className="p-4 rounded-2xl bg-red-950/60 border border-red-500 text-slate-100 flex items-center justify-between gap-3 animate-fade-in">
          <div className="text-xs">
            <span className="font-bold text-red-400 block">Are you sure?</span>
            This will permanently erase all saved activity logs.
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleClearAll}
              className="px-3 py-1.5 bg-red-600 text-white font-bold rounded-lg text-xs hover:bg-red-500 touch-target focus-visible:ring-4 focus-visible:ring-white"
            >
              Yes, Clear
            </button>
            <button
              onClick={() => setShowClearConfirm(false)}
              className="px-3 py-1.5 bg-slate-800 text-slate-300 font-bold rounded-lg text-xs hover:bg-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* History Items List */}
      <div className="space-y-3" role="feed" aria-label="History records">
        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center rounded-3xl bg-[#11192a] border border-slate-800 text-slate-400 space-y-2">
            <Clock className="w-10 h-10 mx-auto text-slate-600" aria-hidden="true" />
            <div className="font-bold text-white text-base">No activities found</div>
            <p className="text-xs">Try searching for another term or use the Voice Assistant on the Dashboard.</p>
          </div>
        ) : (
          filteredHistory.map((item) => (
            <article
              key={item.id}
              className="card-element p-4 rounded-2xl bg-[#11192a] border border-slate-700/80 shadow-md hover:border-slate-600 transition-all space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-amber-400/15 text-amber-400 border border-amber-400/30">
                  {item.category || 'ASSISTANT'}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>
              </div>

              <div>
                <h2 className="text-base font-bold text-white tracking-tight">
                  {item.title}
                </h2>
                <p className={`text-slate-200 mt-1 font-medium ${getTextSizeClass()}`}>
                  {item.summary}
                </p>
                {item.details && (
                  <p className="text-xs text-amber-200/90 font-mono mt-2 bg-black/40 p-2.5 rounded-xl border border-slate-800">
                    {item.details}
                  </p>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleSpeakItem(item)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 text-amber-300 font-bold text-xs hover:bg-amber-400/30 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
                  aria-label={`Read ${item.title} aloud`}
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Read Aloud</span>
                </button>

                <button
                  onClick={() => handleDelete(item.id, item.title)}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-950/30 touch-target focus-visible:ring-4 focus-visible:ring-red-400"
                  aria-label={`Delete ${item.title} from history`}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Clear All Footer Button */}
      {history.length > 0 && !showClearConfirm && (
        <div className="pt-4 text-center">
          <button
            onClick={() => setShowClearConfirm(true)}
            className="text-xs text-red-400 hover:text-red-300 font-bold underline p-2 touch-target focus-visible:ring-4 focus-visible:ring-red-400 rounded-lg"
          >
            Clear Entire Activity History
          </button>
        </div>
      )}
    </main>
  );
}
