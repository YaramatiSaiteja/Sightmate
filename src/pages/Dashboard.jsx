import React, { useState } from 'react';
import VoiceAssistantCard from '../components/dashboard/VoiceAssistantCard';
import SurroundingsAssistant from '../components/dashboard/SurroundingsAssistant';
import DocumentReader from '../components/dashboard/DocumentReader';
import MedicineReader from '../components/dashboard/MedicineReader';
import ObjectFinder from '../components/dashboard/ObjectFinder';
import AIResponseCard from '../components/dashboard/AIResponseCard';
import CurrentStatusCard from '../components/dashboard/CurrentStatusCard';
import QuickActionsCard from '../components/dashboard/QuickActionsCard';
import VisionScannerModal from '../components/common/VisionScannerModal';

export default function Dashboard() {
  const [scannerState, setScannerState] = useState({
    isOpen: false,
    category: 'scene',
    data: null
  });

  const handleOpenScanner = (category = 'scene', data = null) => {
    setScannerState({
      isOpen: true,
      category,
      data
    });
  };

  const handleCloseScanner = () => {
    setScannerState(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <main 
      id="main-content" 
      tabIndex="-1" 
      className="px-4 py-4 sm:px-6 max-w-xl mx-auto space-y-5 pb-28 focus:outline-none"
      aria-label="Voice First Dashboard"
    >
      {/* 1. Voice Assistant Card (Voice-First Hub) */}
      <VoiceAssistantCard />

      {/* 2. Surroundings Assistant (PRIMARY FEATURE) */}
      <SurroundingsAssistant />

      {/* 3. Object Finder (Spatial Direction Guidance) */}
      <ObjectFinder />

      {/* 4. Document Reader (Tesseract.js Workflow) */}
      <DocumentReader />

      {/* 5. Medicine Reader (Prescription OCR & Gemini Analysis) */}
      <MedicineReader />

      {/* 6. AI Response Card */}
      <AIResponseCard />

      {/* 7. Quick Actions Card */}
      <QuickActionsCard onOpenScanner={handleOpenScanner} />

      {/* 8. Current Status Card */}
      <CurrentStatusCard />

      {/* Assistive Vision Scanner Dialog */}
      <VisionScannerModal
        isOpen={scannerState.isOpen}
        category={scannerState.category}
        initialData={scannerState.data}
        onClose={handleCloseScanner}
      />
    </main>
  );
}
