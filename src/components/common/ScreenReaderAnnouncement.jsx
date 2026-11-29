import React from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';

export default function ScreenReaderAnnouncement() {
  const { announcement } = useAccessibility();

  return (
    <div className="sr-announcement" aria-hidden="false">
      <div 
        role="status" 
        aria-live={announcement.priority === 'assertive' ? 'assertive' : 'polite'} 
        aria-atomic="true"
      >
        {announcement.text}
      </div>
    </div>
  );
}
