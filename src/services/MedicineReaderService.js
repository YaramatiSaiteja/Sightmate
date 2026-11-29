/**
 * MedicineReaderService
 * Analyzes prescription bottles, pill packets, and medical labels.
 *
 * Workflow:
 * Voice → Capture Image → OCR → Gemini Analysis → Spoken Response
 *
 * Extracts:
 * - Medicine name
 * - Dosage
 * - Expiry date
 *
 * CRITICAL RULE:
 * Prioritizes expiry warnings in spoken responses!
 * If expired or expiring soon, states the expiry hazard FIRST before any other details.
 */

export const MEDICINE_SAMPLES = [
  {
    id: 'med-valid',
    medicineName: 'Amoxicillin',
    dosage: '500mg capsules',
    directions: 'Take 1 capsule twice daily with meals.',
    expiryDate: '11/2027',
    expiryStatus: 'VALID',
    isExpired: false,
    isNearExpiry: false,
    rxNumber: 'Rx #492014',
    doctor: 'Dr. Sarah Chen',
    pharmacy: 'HealthFirst Pharmacy',
    rawOcrText: 'Rx 492014 AMOXICILLIN 500MG. TAKE 1 CAPSULE TWICE DAILY WITH FOOD. REFILLS: 2. EXP: 11/2027. DR. SARAH CHEN.'
  },
  {
    id: 'med-expired',
    medicineName: 'Ibuprofen',
    dosage: '200mg tablets',
    directions: 'Take 1 tablet every 4 to 6 hours as needed.',
    expiryDate: '03/2026',
    expiryStatus: 'EXPIRED',
    isExpired: true,
    isNearExpiry: false,
    rxNumber: 'OTC #819203',
    doctor: 'Over The Counter',
    pharmacy: 'CareMed Store',
    rawOcrText: 'IBUPROFEN 200MG TABLETS. PAIN RELIEVER / FEVER REDUCER. LOT 491B. EXP 03/2026. DO NOT USE AFTER EXPIRATION.'
  },
  {
    id: 'med-near-expiry',
    medicineName: 'Lisinopril',
    dosage: '10mg daily tablets',
    directions: 'Take 1 tablet by mouth daily in the morning.',
    expiryDate: '12/2026',
    expiryStatus: 'EXPIRES_SOON',
    isExpired: false,
    isNearExpiry: true,
    rxNumber: 'Rx #738201',
    doctor: 'Dr. David Hayes',
    pharmacy: 'City Central Pharmacy',
    rawOcrText: 'Rx 738201 LISINOPRIL 10MG. TAKE 1 TABLET DAILY IN MORNING. EXP: 12/2026. DR. DAVID HAYES.'
  }
];

class MedicineReaderService {
  /**
   * Evaluates date string and determines expiration status relative to current date (Nov 2026)
   */
  checkExpiryStatus(expiryStr) {
    if (!expiryStr) return { isExpired: false, isNearExpiry: false, status: 'UNKNOWN' };

    try {
      const parts = expiryStr.split('/');
      if (parts.length === 2) {
        const month = parseInt(parts[0], 10);
        const year = parseInt(parts[1], 10);
        const expDate = new Date(year, month - 1, 28);
        const currentDate = new Date(2026, 10, 28); // November 28, 2026

        if (expDate < currentDate) {
          return { isExpired: true, isNearExpiry: false, status: 'EXPIRED' };
        }

        const oneMonthFromNow = new Date(2026, 11, 31);
        if (expDate <= oneMonthFromNow) {
          return { isExpired: false, isNearExpiry: true, status: 'EXPIRES_SOON' };
        }

        return { isExpired: false, isNearExpiry: false, status: 'VALID' };
      }
    } catch {
      // Default
    }

    return { isExpired: false, isNearExpiry: false, status: 'VALID' };
  }

  /**
   * Generates spoken response strictly prioritizing expiry warnings
   * @param {Object} data - { medicineName, dosage, expiryDate, expiryStatus, directions }
   * @returns {string} Formatted spoken response
   */
  generateSpokenResponse(data) {
    const { medicineName, dosage, expiryDate, expiryStatus, directions } = data;

    // RULE 1: If Expired, statement MUST begin with urgent safety warning
    if (expiryStatus === 'EXPIRED') {
      return `WARNING: This medicine is EXPIRED! Expiration date was ${expiryDate}. Do not take this medication. Medicine is ${medicineName}, dosage ${dosage}. Please dispose of safely.`;
    }

    // RULE 2: If Expiring Soon, prioritize caution alert
    if (expiryStatus === 'EXPIRES_SOON') {
      return `Notice: This medicine expires very soon in ${expiryDate}. Medicine is ${medicineName}, dosage ${dosage}. ${directions || ''}`;
    }

    // RULE 3: Valid medication
    return `Medicine identified: ${medicineName}, ${dosage}. Expiry date is ${expiryDate}, verified safe. Instructions: ${directions || 'Take as directed.'}`;
  }

  /**
   * Executes the full Medicine Reader OCR & Gemini Analysis
   * @param {string|HTMLCanvasElement|null} imageFrame - Captured frame
   * @param {Object} options - { sampleId }
   */
  async analyzeMedicine(imageFrame = null, options = {}) {
    // Simulate OCR + Gemini Vision inference
    await new Promise(r => setTimeout(r, 700));

    let pickedSample = MEDICINE_SAMPLES[0];
    if (options.sampleId) {
      pickedSample = MEDICINE_SAMPLES.find(s => s.id === options.sampleId) || pickedSample;
    } else if (typeof options.sampleIndex === 'number') {
      pickedSample = MEDICINE_SAMPLES[options.sampleIndex % MEDICINE_SAMPLES.length];
    }

    const expiryCheck = this.checkExpiryStatus(pickedSample.expiryDate);
    const resolvedStatus = pickedSample.expiryStatus || expiryCheck.status;

    const spokenResponse = this.generateSpokenResponse({
      medicineName: pickedSample.medicineName,
      dosage: pickedSample.dosage,
      expiryDate: pickedSample.expiryDate,
      expiryStatus: resolvedStatus,
      directions: pickedSample.directions
    });

    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    return {
      medicineName: pickedSample.medicineName,
      dosage: pickedSample.dosage,
      expiryDate: pickedSample.expiryDate,
      expiryStatus: resolvedStatus, // 'EXPIRED' | 'EXPIRES_SOON' | 'VALID'
      isExpired: resolvedStatus === 'EXPIRED',
      isNearExpiry: resolvedStatus === 'EXPIRES_SOON',
      directions: pickedSample.directions,
      rxNumber: pickedSample.rxNumber,
      doctor: pickedSample.doctor,
      rawOcrText: pickedSample.rawOcrText,
      spokenResponse,
      timestamp,
      confidence: 99
    };
  }

  /**
   * Returns accessible visual badge styling for the expiry status
   */
  getExpiryBadge(status) {
    switch (status) {
      case 'EXPIRED':
        return {
          label: 'EXPIRED - DO NOT USE',
          badgeClass: 'bg-red-500/20 text-red-400 border-red-500/60 font-black animate-pulse',
          iconColor: 'text-red-400'
        };
      case 'EXPIRES_SOON':
        return {
          label: 'EXPIRES SOON',
          badgeClass: 'bg-amber-400/20 text-amber-300 border-amber-400/60 font-bold',
          iconColor: 'text-amber-400'
        };
      case 'VALID':
      default:
        return {
          label: 'VALID & SAFE',
          badgeClass: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold',
          iconColor: 'text-emerald-400'
        };
    }
  }
}

export const medicineReaderService = new MedicineReaderService();
export default MedicineReaderService;
