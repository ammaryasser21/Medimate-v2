import type {
  ChatReply,
  ExtractedMedicine,
  LabTestResult,
  MedicineCatalogResponse,
  MedicineGuideItem,
  PatientUser,
} from '@/lib/types/medical';
import type {
  DrugInteractionRequest,
  DrugInteractionResponse,
} from '@/lib/types/drug-interaction';
import type { HistoryItem } from '@/lib/types/history';

const DEMO_HISTORY_STORAGE_KEY = 'medimate_demo_history_v1';

export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const DEMO_USER: PatientUser = {
  _id: 'demo-patient-001',
  username: 'Sarah Mitchell',
  email: 'sarah.patient@medimate.health',
  bio: 'Focused on preventive care, heart health, and consistent daily medication tracking.',
  profileImage: '',
  gender: 'Female',
  Role: 'User',
  createdAt: '2025-03-14T10:00:00.000Z',
  favorites: [
    {
      id: 1,
      name: 'Amoxicillin 500mg',
      category: 'Penicillin Antibiotic',
      dosage: '500mg every 8 hours',
      usage: 'Bacterial respiratory and ear infections',
      sideEffects: ['Mild nausea', 'Diarrhea', 'Skin rash'],
      rating: 4.6,
      reviews: 312,
    },
    {
      id: 3,
      name: 'Metformin HCl 500mg',
      category: 'Biguanide Antidiabetic',
      dosage: '500mg twice daily with meals',
      usage: 'Type 2 diabetes glycemic control',
      sideEffects: ['Mild stomach upset', 'Metallic taste', 'Vitamin B12 decrease'],
      rating: 4.8,
      reviews: 540,
    },
  ],
};

export function createDemoToken(user: PatientUser): string {
  const payload = btoa(
    JSON.stringify({
      userId: user._id,
      email: user.email,
      Role: user.Role || 'User',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    })
  );
  return `demo.${payload}.local`;
}

export const SAMPLE_EXTRACTED_PRESCRIPTION: ExtractedMedicine[] = [
  {
    id: 101,
    name: 'Amoxicillin 500mg',
    confidence: 0.97,
    possibleMatches: ['Amoxicillin 500mg', 'Amoxil 500mg'],
    dosage: '500 mg (1 capsule)',
    frequency: '3 times daily (every 8 hours)',
    duration: '7 days',
    category: 'Antibiotic',
    timeOfDay: 'multiple',
    withFood: true,
    withWater: true,
    instructions: [
      'Take one capsule every 8 hours with a full glass of water.',
      'Complete the entire 7-day course even if symptoms resolve early.',
    ],
    warnings: [
      'Discontinue and seek urgent care if you notice hives, rash, or facial swelling.',
    ],
  },
  {
    id: 102,
    name: 'Omeprazole 20mg',
    confidence: 0.95,
    possibleMatches: ['Omeprazole 20mg', 'Prilosec 20mg'],
    dosage: '20 mg (1 delayed-release capsule)',
    frequency: 'Once daily before breakfast',
    duration: '14 days',
    category: 'Gastrointestinal',
    timeOfDay: 'morning',
    withFood: false,
    withWater: true,
    instructions: [
      'Take 30–60 minutes before your first meal of the day.',
      'Swallow whole. Do not crush or chew the capsule.',
    ],
    warnings: ['Separate from iron supplements or antifungals if prescribed.'],
  },
  {
    id: 103,
    name: 'Vitamin D3 (Cholecalciferol)',
    confidence: 0.96,
    possibleMatches: ['Vitamin D3 2000 IU'],
    dosage: '2000 IU (1 softgel)',
    frequency: 'Once daily with main meal',
    duration: '30 days',
    category: 'Supplement',
    timeOfDay: 'afternoon',
    withFood: true,
    withWater: true,
    instructions: [
      'Take with a meal containing healthy fats for optimal absorption.',
    ],
    warnings: [],
  },
  {
    id: 104,
    name: 'Cetirizine 10mg',
    confidence: 0.93,
    possibleMatches: ['Cetirizine HCl 10mg', 'Zyrtec 10mg'],
    dosage: '10 mg (1 tablet)',
    frequency: 'Once daily at bedtime',
    duration: '10 days',
    category: 'Antihistamine',
    timeOfDay: 'night',
    withFood: false,
    withWater: true,
    instructions: [
      'Take in the evening as it may cause mild drowsiness in some patients.',
    ],
    warnings: ['Avoid alcohol or sedating medications while taking Cetirizine.'],
  },
];

export const SAMPLE_LAB_TESTS: LabTestResult[] = [
  {
    name: 'Hemoglobin (Hb)',
    value: 13.4,
    unit: 'g/dL',
    normalRange: { min: 12.0, max: 16.0 },
    critical: false,
    trend: 'stable',
    percentile: 58,
    lastUpdated: 'Today',
    category: 'Hematology',
    interpretation:
      'Healthy oxygen-carrying capacity within the expected adult reference interval.',
  },
  {
    name: 'Fasting Blood Glucose',
    value: 112,
    unit: 'mg/dL',
    normalRange: { min: 70, max: 99 },
    critical: false,
    trend: 'up',
    percentile: 82,
    lastUpdated: 'Today',
    category: 'Metabolic',
    interpretation:
      'Mildly elevated fasting glucose (impaired fasting range). Discuss lifestyle habits and an HbA1c follow-up with your doctor.',
  },
  {
    name: 'LDL Cholesterol',
    value: 164,
    unit: 'mg/dL',
    normalRange: { min: 50, max: 100 },
    critical: true,
    trend: 'up',
    percentile: 91,
    lastUpdated: 'Today',
    category: 'Lipid Panel',
    interpretation:
      'Markedly elevated LDL cholesterol increases cardiovascular risk over time. Prompt physician review is recommended to evaluate diet and lipid-lowering options.',
  },
  {
    name: 'HDL Cholesterol',
    value: 56,
    unit: 'mg/dL',
    normalRange: { min: 45, max: 85 },
    critical: false,
    trend: 'stable',
    percentile: 64,
    lastUpdated: 'Today',
    category: 'Lipid Panel',
    interpretation: 'Protective HDL level is within a healthy cardiovascular range.',
  },
  {
    name: 'Vitamin D (25-OH)',
    value: 21,
    unit: 'ng/mL',
    normalRange: { min: 30, max: 80 },
    critical: false,
    trend: 'down',
    percentile: 24,
    lastUpdated: 'Today',
    category: 'Vitamins',
    interpretation:
      'Vitamin D insufficiency detected. Daily supplementation and moderate sunlight exposure can help restore optimal levels.',
  },
  {
    name: 'TSH (Thyroid Stimulating Hormone)',
    value: 2.1,
    unit: 'mIU/L',
    normalRange: { min: 0.4, max: 4.0 },
    critical: false,
    trend: 'stable',
    percentile: 52,
    lastUpdated: 'Today',
    category: 'Endocrine',
    interpretation: 'Normal thyroid function with balanced pituitary signaling.',
  },
];

export const MOCK_MEDICINE_CATALOG: MedicineGuideItem[] = [
  {
    id: 1,
    NAME: 'Amoxicillin 500mg',
    CLASS: ['Penicillin Antibiotic', 'Beta-Lactam'],
    Uses: [
      'Upper and lower respiratory tract infections',
      'Acute otitis media (ear infections)',
      'Urinary tract infections',
    ],
    SIDEEFFECT: ['Nausea', 'Mild diarrhea', 'Skin rash', 'Oral thrush'],
  },
  {
    id: 2,
    NAME: 'Lisinopril 10mg',
    CLASS: ['ACE Inhibitor', 'Antihypertensive'],
    Uses: [
      'Management of high blood pressure (hypertension)',
      'Heart failure support',
      'Kidney protection in diabetic patients',
    ],
    SIDEEFFECT: ['Dry persistent cough', 'Dizziness on standing', 'Headache', 'Elevated potassium'],
  },
  {
    id: 3,
    NAME: 'Metformin HCl 500mg',
    CLASS: ['Biguanide', 'Antidiabetic'],
    Uses: [
      'First-line blood sugar control in Type 2 diabetes',
      'Improves insulin sensitivity',
    ],
    SIDEEFFECT: ['Mild stomach upset', 'Nausea', 'Metallic taste', 'Reduced Vitamin B12 absorption'],
  },
  {
    id: 4,
    NAME: 'Atorvastatin 20mg',
    CLASS: ['Statin', 'Lipid-Lowering Agent'],
    Uses: [
      'Lowering elevated LDL cholesterol and triglycerides',
      'Preventing cardiovascular events',
    ],
    SIDEEFFECT: ['Mild muscle aches', 'Fatigue', 'Digestive discomfort', 'Mild liver enzyme elevation'],
  },
  {
    id: 5,
    NAME: 'Omeprazole 20mg',
    CLASS: ['Proton Pump Inhibitor', 'Gastrointestinal'],
    Uses: [
      'Gastroesophageal reflux disease (GERD)',
      'Stomach and duodenal ulcers',
      'Heartburn relief',
    ],
    SIDEEFFECT: ['Headache', 'Abdominal gas', 'Nausea', 'Reduced magnesium with long-term use'],
  },
  {
    id: 6,
    NAME: 'Ibuprofen 400mg',
    CLASS: ['NSAID', 'Analgesic', 'Anti-inflammatory'],
    Uses: [
      'Relief of mild to moderate pain and headaches',
      'Fever reduction',
      'Joint and muscle inflammation',
    ],
    SIDEEFFECT: ['Stomach irritation', 'Heartburn', 'Dizziness', 'Fluid retention'],
  },
  {
    id: 7,
    NAME: 'Acetaminophen (Paracetamol) 500mg',
    CLASS: ['Analgesic', 'Antipyretic'],
    Uses: [
      'Fever reduction',
      'Tension headache and body ache relief',
      'Gentle pain relief for patients avoiding NSAIDs',
    ],
    SIDEEFFECT: ['Rare nausea', 'Liver toxicity if maximum daily dose is exceeded'],
  },
  {
    id: 8,
    NAME: 'Amlodipine 5mg',
    CLASS: ['Calcium Channel Blocker', 'Antihypertensive'],
    Uses: [
      'High blood pressure management',
      'Chronic stable angina (chest pain prevention)',
    ],
    SIDEEFFECT: ['Ankle swelling', 'Flushing', 'Mild fatigue', 'Palpitations'],
  },
  {
    id: 9,
    NAME: 'Cetirizine 10mg',
    CLASS: ['Second-Generation Antihistamine', 'Allergy Relief'],
    Uses: [
      'Seasonal allergic rhinitis (hay fever)',
      'Chronic hives (urticaria)',
      'Itchy watery eyes and sneezing',
    ],
    SIDEEFFECT: ['Mild drowsiness', 'Dry mouth', 'Fatigue'],
  },
  {
    id: 10,
    NAME: 'Simvastatin 20mg',
    CLASS: ['Statin', 'Lipid-Lowering Agent'],
    Uses: [
      'Lowering LDL cholesterol',
      'Reducing risk of coronary heart disease',
    ],
    SIDEEFFECT: ['Muscle tenderness', 'Headache', 'Constipation', 'Mild nausea'],
  },
  {
    id: 11,
    NAME: 'Clarithromycin 500mg',
    CLASS: ['Macrolide Antibiotic'],
    Uses: [
      'Community-acquired pneumonia and bronchitis',
      'Sinus and skin infections',
      'H. pylori eradication therapy',
    ],
    SIDEEFFECT: ['Altered metallic taste', 'Stomach cramping', 'Diarrhea', 'Drug interactions (CYP3A4)'],
  },
  {
    id: 12,
    NAME: 'Warfarin 5mg',
    CLASS: ['Anticoagulant', 'Vitamin K Antagonist'],
    Uses: [
      'Prevention of blood clots in atrial fibrillation',
      'Treatment of deep vein thrombosis (DVT) and pulmonary embolism',
    ],
    SIDEEFFECT: ['Easy bruising', 'Increased bleeding risk', 'Requires regular INR lab monitoring'],
  },
  {
    id: 13,
    NAME: 'Aspirin 81mg (Low-Dose)',
    CLASS: ['Antiplatelet', 'NSAID'],
    Uses: [
      'Secondary prevention of heart attack and stroke',
      'Cardiovascular clot prevention under physician guidance',
    ],
    SIDEEFFECT: ['Stomach irritation', 'Heartburn', 'Easy bruising'],
  },
  {
    id: 14,
    NAME: 'Levothyroxine 50mcg',
    CLASS: ['Thyroid Hormone', 'Endocrine'],
    Uses: [
      'Hypothyroidism hormone replacement',
      'Maintaining healthy metabolic rate and energy levels',
    ],
    SIDEEFFECT: ['Palpitations if dose too high', 'Mild insomnia', 'Sweating'],
  },
  {
    id: 15,
    NAME: 'Salbutamol (Albuterol) Inhaler',
    CLASS: ['Short-Acting Beta-Agonist', 'Bronchodilator'],
    Uses: [
      'Rapid relief of asthma wheezing and shortness of breath',
      'Prevention of exercise-induced bronchospasm',
    ],
    SIDEEFFECT: ['Mild hand tremor', 'Faster heartbeat', 'Throat irritation'],
  },
  {
    id: 16,
    NAME: 'Vitamin D3 2000 IU',
    CLASS: ['Supplement', 'Fat-Soluble Vitamin'],
    Uses: [
      'Correcting Vitamin D deficiency',
      'Supporting bone density and immune health',
    ],
    SIDEEFFECT: ['Well tolerated at standard doses', 'Rare mild stomach discomfort'],
  },
];

export function queryMockMedicineCatalog(params: {
  page: number;
  limit: number;
  search: string;
  classes: string[];
  uses: string[];
}): MedicineCatalogResponse {
  const allClasses = Array.from(
    new Set(MOCK_MEDICINE_CATALOG.flatMap((m) => m.CLASS))
  ).sort();
  const allUses = Array.from(
    new Set(MOCK_MEDICINE_CATALOG.flatMap((m) => m.Uses))
  ).sort();

  const q = params.search.trim().toLowerCase();
  const filtered = MOCK_MEDICINE_CATALOG.filter((med) => {
    const matchesSearch =
      !q ||
      med.NAME.toLowerCase().includes(q) ||
      med.CLASS.some((c) => c.toLowerCase().includes(q)) ||
      med.Uses.some((u) => u.toLowerCase().includes(q));

    const matchesClass =
      params.classes.length === 0 ||
      params.classes.some((c) => med.CLASS.includes(c));

    const matchesUse =
      params.uses.length === 0 ||
      params.uses.some((u) => med.Uses.includes(u));

    return matchesSearch && matchesClass && matchesUse;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / params.limit));
  const safePage = Math.min(Math.max(1, params.page), totalPages);
  const start = (safePage - 1) * params.limit;

  return {
    medicines: filtered.slice(start, start + params.limit),
    totalPages,
    totalItems,
    classes: allClasses,
    uses: allUses,
  };
}

const KNOWN_INTERACTION_RULES: Array<{
  drugs: [string, string];
  notes: string[];
}> = [
  {
    drugs: ['simvastatin', 'clarithromycin'],
    notes: [
      'Major Interaction: Clarithromycin strongly inhibits CYP3A4, dramatically raising Simvastatin blood levels and increasing risk of severe muscle injury (myopathy / rhabdomyolysis).',
      'Clinical Guidance: Avoid co-administration; physicians typically pause Simvastatin or choose a non-interacting antibiotic.',
    ],
  },
  {
    drugs: ['simvastatin', 'warfarin'],
    notes: [
      'Moderate Interaction: Simvastatin may modestly enhance the blood-thinning effect of Warfarin, raising INR levels.',
      'Clinical Guidance: Monitor INR more closely when starting or adjusting Simvastatin.',
    ],
  },
  {
    drugs: ['warfarin', 'aspirin'],
    notes: [
      'Major Interaction: Combining Warfarin with Aspirin significantly elevates the risk of gastrointestinal and systemic bleeding.',
      'Clinical Guidance: Only combine under direct cardiologist or physician supervision with gastroprotection if indicated.',
    ],
  },
  {
    drugs: ['warfarin', 'ibuprofen'],
    notes: [
      'Major Interaction: NSAIDs like Ibuprofen impair platelet function and irritate the stomach lining, substantially raising bleeding risk alongside Warfarin.',
      'Clinical Guidance: Acetaminophen is generally preferred for mild pain when on Warfarin. Confirm with your doctor.',
    ],
  },
  {
    drugs: ['lisinopril', 'ibuprofen'],
    notes: [
      'Moderate Interaction: Regular NSAID use can reduce the blood-pressure-lowering benefit of Lisinopril and strain kidney function, especially if dehydrated.',
      'Clinical Guidance: Use the lowest effective dose briefly and stay hydrated; discuss alternatives with your clinician.',
    ],
  },
  {
    drugs: ['aspirin', 'ibuprofen'],
    notes: [
      'Moderate Interaction: Ibuprofen can interfere with the heart-protective antiplatelet effect of low-dose Aspirin and increase stomach irritation.',
      'Clinical Guidance: Space timing carefully or ask your pharmacist for a safer pain reliever.',
    ],
  },
  {
    drugs: ['atorvastatin', 'clarithromycin'],
    notes: [
      'Moderate-to-Major Interaction: Clarithromycin increases Atorvastatin exposure, raising the chance of muscle aches and liver enzyme changes.',
      'Clinical Guidance: Consult your prescriber before combining.',
    ],
  },
  {
    drugs: ['omeprazole', 'clopidogrel'],
    notes: [
      'Major Interaction: Omeprazole inhibits CYP2C19 activation of Clopidogrel, reducing its clot-preventing effect.',
      'Clinical Guidance: Pantoprazole is often preferred if acid suppression is required.',
    ],
  },
];

export function evaluateMockDrugInteractions(
  request: DrugInteractionRequest
): DrugInteractionResponse {
  const primaryLower = request.primary_drug.trim().toLowerCase();

  const interactions = request.related_drugs.map((drug) => {
    const drugLower = drug.trim().toLowerCase();
    const matchedNotes: string[] = [];

    for (const rule of KNOWN_INTERACTION_RULES) {
      const [a, b] = rule.drugs;
      const matchesForward = primaryLower.includes(a) && drugLower.includes(b);
      const matchesReverse = primaryLower.includes(b) && drugLower.includes(a);
      if (matchesForward || matchesReverse) {
        matchedNotes.push(...rule.notes);
      }
    }

    if (matchedNotes.length > 0) {
      return {
        drug,
        has_interactions: true,
        interactions: matchedNotes,
      };
    }

    return {
      drug,
      has_interactions: false,
      interactions: [],
      message: `No significant interaction found between ${request.primary_drug} and ${drug} in our clinical reference.`,
    };
  });

  return {
    primary_drug: request.primary_drug,
    interactions,
    summary: {
      total_drugs_checked: request.related_drugs.length,
      drugs_with_interactions: interactions.filter((i) => i.has_interactions)
        .length,
    },
  };
}

export function generateMockChatReply(message: string): ChatReply {
  const q = message.toLowerCase();

  if (q.includes('chest pain') || q.includes('shortness of breath')) {
    return {
      is_medical: true,
      category: 'diagnosis',
      message:
        'Persistent or sudden chest pain should always be evaluated promptly.\n\n• Urgent Warning Signs: If chest pain feels like pressure/squeezing, spreads to your arm, jaw, or back, or comes with sweating, dizziness, or shortness of breath, seek emergency medical care immediately.\n• Common Non-Emergency Causes: Acid reflux (GERD), chest wall muscle strain, or anxiety can also cause discomfort.\n• Next Step: Note when the pain started, what triggers or relieves it, and consult a healthcare professional right away.',
    };
  }

  if (q.includes('ibuprofen') && (q.includes('paracetamol') || q.includes('acetaminophen'))) {
    return {
      is_medical: true,
      category: 'medication',
      message:
        'For most healthy adults, Ibuprofen and Paracetamol (Acetaminophen) can be taken safely together or alternated because they work through different pathways.\n\n• Practical Guidance: Take Ibuprofen with food to protect your stomach, and never exceed the maximum daily dose listed on either package.\n• When to Check First: Consult a doctor or pharmacist before combining if you have kidney disease, stomach ulcers, liver conditions, are pregnant, or take blood thinners (such as Warfarin).',
    };
  }

  if (q.includes('flu') || q.includes('fever')) {
    return {
      is_medical: true,
      category: 'general',
      message:
        'Influenza and viral fevers typically bring sudden body aches, fatigue, fever, chills, sore throat, or cough.\n\n• Comfort & Home Care: Rest well, drink plenty of fluids (water, warm broth, electrolyte solutions), and consider Paracetamol or Ibuprofen if safe for you to ease fever and aches.\n• When to See a Doctor: Seek care if fever stays above 39°C (102.2°F) for more than 3 days, breathing becomes difficult, or symptoms suddenly worsen after starting to improve.',
    };
  }

  if (q.includes('headache') || q.includes('migraine')) {
    return {
      is_medical: true,
      category: 'diagnosis',
      message:
        'Mild tension headaches often respond well to hydration, resting in a quiet dimly lit room, gentle neck stretches, and a cool compress on the forehead.\n\n• Tracking Triggers: Dehydration, eye strain, skipped meals, and poor sleep are common triggers.\n• Seek Prompt Care If: A headache is sudden and severe ("thunderclap"), follows a head injury, or occurs with fever, stiff neck, confusion, or vision changes.',
    };
  }

  if (q.includes('diabetes') || q.includes('glucose') || q.includes('blood sugar')) {
    return {
      is_medical: true,
      category: 'diagnosis',
      message:
        'Early signs of elevated blood sugar or diabetes can include increased thirst, frequent urination, unexplained fatigue, slower wound healing, or blurred vision.\n\n• Recommended Lab Checks: A Fasting Blood Glucose and HbA1c test give the clearest picture over time.\n• Daily Habits: Balanced fiber-rich meals, regular walking after meals, and staying hydrated all support steadier blood sugar.',
    };
  }

  if (q.includes('sleep') || q.includes('stress') || q.includes('lifestyle') || q.includes('cholesterol')) {
    return {
      is_medical: true,
      category: 'lifestyle',
      message:
        'Small, steady routines make a meaningful difference for long-term wellness:\n\n• Sleep & Stress: Keep a consistent bedtime, dim screens 45 minutes before sleep, and try 5 minutes of slow box breathing (4s in, 4s hold, 4s out).\n• Heart & Cholesterol Health: Prioritize oats, legumes, leafy greens, olive oil, and 150 minutes of brisk walking weekly.\n• Follow-Up: Share your wellness goals with your primary care clinician during routine checkups.',
    };
  }

  if (q.includes('antibiotic') || q.includes('medication') || q.includes('medicine') || q.includes('expiry')) {
    return {
      is_medical: true,
      category: 'medication',
      message:
        'Safe medication habits help your treatment work effectively while minimizing side effects:\n\n• Follow the Full Schedule: Especially for antibiotics, finish the entire prescribed duration even after you feel better.\n• Storage: Keep medications in a cool, dry cabinet away from bathroom humidity and direct sunlight, and avoid expired medicines.\n• Interactions: You can also use Medimate’s Drug Interaction Checker to verify how your prescriptions work together.',
    };
  }

  return {
    is_medical: true,
    category: 'general',
    message: `Thank you for your question about "${message.slice(0, 80)}".\n\n• Helpful Overview: Monitoring how long symptoms last, their severity, and any related medications or recent lab values gives your doctor vital context.\n• Practical Care: Stay hydrated, note any changes over the next 24–48 hours, and avoid starting new over-the-counter medicines without checking interactions.\n• Next Step: If you’d like, share more details (such as age, duration, or current medications) or upload a prescription/lab test in Medimate for deeper review.`,
  };
}

const DEFAULT_DEMO_HISTORY: HistoryItem[] = [
  {
    id: 'demo-hist-rx-1',
    type: 'prescription',
    fileName: 'Dr_Hanna_Clinic_Prescription.png',
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    results: {
      medicines: SAMPLE_EXTRACTED_PRESCRIPTION.slice(0, 3),
    },
  },
  {
    id: 'demo-hist-lab-1',
    type: 'medical-test',
    fileName: 'Annual_Wellness_Lab_Panel.png',
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9).toISOString(),
    results: {
      tests: SAMPLE_LAB_TESTS,
    },
  },
];

export const demoHistoryStorage = {
  load(): HistoryItem[] {
    if (typeof window === 'undefined') return DEFAULT_DEMO_HISTORY;
    try {
      const raw = window.localStorage.getItem(DEMO_HISTORY_STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(
          DEMO_HISTORY_STORAGE_KEY,
          JSON.stringify(DEFAULT_DEMO_HISTORY)
        );
        return DEFAULT_DEMO_HISTORY;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_DEMO_HISTORY;
    } catch {
      return DEFAULT_DEMO_HISTORY;
    }
  },

  save(items: HistoryItem[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(DEMO_HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage limits
    }
  },
};

/**
 * Generates a crisp in-browser sample clinical document image (PNG data URL)
 * so patients/reviewers can test Prescription & Lab Test upload flows without a backend or local image!
 */
export function createSampleDocumentImage(
  kind: 'prescription' | 'medical-test'
): { file: File; previewUrl: string } {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm paper background
    ctx.fillStyle = '#F8FAF9';
    ctx.fillRect(0, 0, 720, 520);

    // Clinical Teal Header Bar
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(0, 0, 720, 82);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(
      kind === 'prescription'
        ? 'MEDIMATE CARE CLINIC — Rx PRESCRIPTION'
        : 'MEDIMATE DIAGNOSTICS — LAB REPORT',
      32,
      46
    );
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#CCFBF1';
    ctx.fillText(
      `Patient: Sarah Mitchell   |   Date: ${new Date().toLocaleDateString()}   |   Sample Clinical Document`,
      32,
      68
    );

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(
      kind === 'prescription' ? 'Rx Prescribed Medications:' : 'Biomarker Results:',
      32,
      124
    );

    const lines =
      kind === 'prescription'
        ? [
            '1. Amoxicillin 500mg — Take 1 capsule every 8 hrs x 7 days (with food)',
            '2. Omeprazole 20mg — Take 1 capsule daily before breakfast x 14 days',
            '3. Vitamin D3 2000 IU — Take 1 softgel daily with meal x 30 days',
            '4. Cetirizine 10mg — Take 1 tablet at bedtime as needed x 10 days',
          ]
        : [
            'Hemoglobin (Hb) .............. 13.4 g/dL   (Ref: 12.0 - 16.0)   [Normal]',
            'Fasting Blood Glucose ........ 112 mg/dL   (Ref: 70 - 99)       [High]',
            'LDL Cholesterol .............. 164 mg/dL   (Ref: 50 - 100)      [CRITICAL]',
            'HDL Cholesterol .............. 56 mg/dL    (Ref: 45 - 85)       [Normal]',
            'Vitamin D (25-OH) ............ 21 ng/mL    (Ref: 30 - 80)       [Low]',
            'TSH .......................... 2.1 mIU/L   (Ref: 0.4 - 4.0)     [Normal]',
          ];

    ctx.font = '16px monospace';
    lines.forEach((line, i) => {
      const y = 166 + i * 44;
      ctx.fillStyle = i % 2 === 0 ? '#EDF5F3' : '#FFFFFF';
      ctx.fillRect(28, y - 24, 664, 34);
      ctx.fillStyle = '#1E293B';
      ctx.fillText(line, 40, y);
    });

    ctx.fillStyle = '#64748B';
    ctx.font = '13px sans-serif';
    ctx.fillText('Signed: Dr. Elena Vance, MD — License #MC-88421', 32, 484);
  }

  const previewUrl = canvas.toDataURL('image/png');
  const byteString = atob(previewUrl.split(',')[1]);
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const bytes = new Uint8Array(arrayBuffer);
  for (let i = 0; i < byteString.length; i++) {
    bytes[i] = byteString.charCodeAt(i);
  }
  const fileName =
    kind === 'prescription'
      ? 'sample-prescription.png'
      : 'sample-lab-report.png';
  const file = new File([bytes], fileName, { type: 'image/png' });
  return { file, previewUrl };
}
