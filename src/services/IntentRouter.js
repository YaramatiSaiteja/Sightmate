/**
 * IntentRouter
 * Integrates with SmartIntentRouter to provide smart intent detection,
 * parameter extraction, and workflow execution for WhisperFlow.
 */

import { smartIntentRouter } from './SmartIntentRouter';

export const INTENTS = {
  SURROUNDINGS_SCAN: {
    id: 'SURROUNDINGS_SCAN',
    name: 'Surroundings Scan',
    canonicalCommand: 'What is around me?',
    workflowId: 'surroundings_scan_workflow',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  },
  DOCUMENT_READER: {
    id: 'DOCUMENT_READER',
    name: 'Document Reader',
    canonicalCommand: 'Read this document',
    workflowId: 'document_reader_workflow',
    badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/40'
  },
  OBJECT_FINDER: {
    id: 'OBJECT_FINDER',
    name: 'Object Finder',
    canonicalCommand: 'Find my water bottle',
    workflowId: 'object_finder_workflow',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40'
  },
  MEDICINE_READER: {
    id: 'MEDICINE_READER',
    name: 'Medicine Reader',
    canonicalCommand: 'What medicine is this?',
    workflowId: 'medicine_reader_workflow',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40'
  },
  EMERGENCY_SOS: {
    id: 'EMERGENCY_SOS',
    name: 'Emergency SOS',
    canonicalCommand: 'Help me',
    workflowId: 'emergency_sos_workflow',
    badgeColor: 'bg-red-500/20 text-red-400 border-red-500/40'
  },
  HELP: {
    id: 'HELP',
    name: 'Voice Help & Guide',
    canonicalCommand: 'Help',
    workflowId: 'help_workflow',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
  }
};

class IntentRouter {
  /**
   * Smart Intent Detection with Structured Output:
   * {
   *   intent: string,
   *   confidence: string,
   *   parameters: Object
   * }
   */
  detectIntent(transcript) {
    return smartIntentRouter.route(transcript);
  }

  /**
   * Routes and executes workflow based on detected intent and extracted parameters
   */
  executeWorkflow(routedIntent, transcript) {
    const rawResult = smartIntentRouter.executeWorkflow(routedIntent, transcript);
    const meta = INTENTS[routedIntent.intent] || {
      id: routedIntent.intent,
      name: routedIntent.intent,
      workflowId: `${routedIntent.intent.toLowerCase()}_workflow`,
      badgeColor: 'bg-slate-700 text-slate-200'
    };

    return {
      ...rawResult,
      intent: {
        id: routedIntent.intent,
        name: meta.name,
        confidence: routedIntent.confidence,
        parameters: routedIntent.parameters,
        badgeColor: meta.badgeColor,
        workflowId: meta.workflowId
      }
    };
  }

  /**
   * Full WhisperFlow pipeline orchestrator with stage-by-stage callbacks
   */
  async processWhisperFlow(transcript, onProgress = () => {}) {
    // Stage 1: Whisper STT Output
    onProgress({ stage: 'whisper_stt', label: 'Whisper STT Transcribed Speech' });
    await new Promise(r => setTimeout(r, 180));

    // Stage 2: Intent Detection with Parameter Extraction
    onProgress({ stage: 'intent_detection', label: 'Classifying Intent & Extracting Parameters' });
    const structuredResult = this.detectIntent(transcript);
    await new Promise(r => setTimeout(r, 200));

    // Stage 3: Workflow Routing
    const meta = INTENTS[structuredResult.intent] || {};
    onProgress({ 
      stage: 'workflow_routing', 
      label: `Routing to: ${meta.workflowId || structuredResult.intent.toLowerCase()}`,
      intent: {
        id: structuredResult.intent,
        name: meta.name || structuredResult.intent,
        confidence: structuredResult.confidence,
        parameters: structuredResult.parameters,
        badgeColor: meta.badgeColor,
        workflowId: meta.workflowId
      }
    });
    await new Promise(r => setTimeout(r, 180));

    // Stage 4: AI Service execution with parameters
    onProgress({ stage: 'ai_service', label: 'AI Service Processing Structured Parameters' });
    const aiResult = this.executeWorkflow(structuredResult, transcript);
    await new Promise(r => setTimeout(r, 200));

    // Stage 5: Response ready for TTS
    onProgress({ stage: 'tts_speech', label: 'Text To Speech Synthesizer Output' });

    return {
      transcript,
      detectedIntent: {
        id: structuredResult.intent,
        name: meta.name || structuredResult.intent,
        confidence: structuredResult.confidence,
        parameters: structuredResult.parameters,
        badgeColor: meta.badgeColor,
        workflowId: meta.workflowId
      },
      structuredOutput: structuredResult,
      aiResult
    };
  }
}

export const intentRouter = new IntentRouter();
export default IntentRouter;
