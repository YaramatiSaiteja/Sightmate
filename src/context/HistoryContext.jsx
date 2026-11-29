import React, { createContext, useContext, useState, useEffect } from 'react';

const HistoryContext = createContext(null);

const INITIAL_HISTORY = [
  {
    id: 'act-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    type: 'text',
    title: 'Read Medication Bottle',
    category: 'Text OCR',
    summary: 'Amoxicillin 500mg capsules. Take 1 capsule twice daily with meals.',
    details: 'Prescription #492014. Refills: 2. Dr. Sarah Chen.',
    confidence: '98%'
  },
  {
    id: 'act-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    type: 'currency',
    title: 'Scanned US Currency',
    category: 'Currency',
    summary: 'Twenty Dollar Banknote ($20 USD). Andrew Jackson portrait face up.',
    details: 'Verified denomination: $20. Bill in good physical condition.',
    confidence: '99%'
  },
  {
    id: 'act-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    type: 'scene',
    title: 'Street Crossing Assistance',
    category: 'Scene Description',
    summary: 'Pedestrian walk signal active. Safe crosswalk with clear lane.',
    details: 'Countdown 18 seconds. Intersection at Elm & 5th Ave.',
    confidence: '95%'
  },
  {
    id: 'act-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    type: 'voice',
    title: 'Voice Query: Current Battery',
    category: 'Voice Query',
    summary: 'Battery is at 88% and charging normally.',
    details: 'Network: 5G Online. GPS accuracy: high.',
    confidence: '100%'
  }
];

export function HistoryProvider({ children }) {
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('sm_activity_history');
    return saved ? JSON.parse(saved) : INITIAL_HISTORY;
  });

  useEffect(() => {
    localStorage.setItem('sm_activity_history', JSON.stringify(history));
  }, [history]);

  const addHistoryItem = (item) => {
    const newItem = {
      id: `act-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...item
    };
    setHistory(prev => [newItem, ...prev]);
    return newItem;
  };

  const removeHistoryItem = (id) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const exportHistory = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(history, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `sightmate_history_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <HistoryContext.Provider
      value={{
        history,
        addHistoryItem,
        removeHistoryItem,
        clearHistory,
        exportHistory
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  const context = useContext(HistoryContext);
  if (!context) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
}
