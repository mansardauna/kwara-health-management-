// All people, NINs and records below are fictional demo data.
import type {
  Drug, Facility, Interaction, MarDose, NimcRecord, Patient, Prescription,
  QueueEntry, Staff, StockLine, AccessEvent,
} from "./types";

export const LGAS = [
  "Asa", "Baruten", "Edu", "Ekiti", "Ifelodun", "Ilorin East", "Ilorin South", "Ilorin West",
  "Irepodun", "Isin", "Kaiama", "Moro", "Offa", "Oke Ero", "Oyun", "Patigi",
];

export const facilities: Facility[] = [
  { id: "gh-ilorin", name: "General Hospital Ilorin", type: "General hospital", lga: "Ilorin West" },
  { id: "gh-offa", name: "General Hospital Offa", type: "General hospital", lga: "Offa" },
  { id: "ch-patigi", name: "Cottage Hospital Patigi", type: "Cottage hospital", lga: "Patigi" },
  { id: "phc-adewole", name: "PHC Adewole", type: "PHC", lga: "Ilorin West" },
  { id: "phc-okeoyi", name: "PHC Oke-Oyi", type: "PHC", lga: "Ilorin East" },
  { id: "phc-kaiama", name: "PHC Kaiama", type: "PHC", lga: "Kaiama" },
  { id: "moh", name: "Kwara State Ministry of Health", type: "Ministry", lga: "Ilorin West" },
];

export const staff: Staff[] = [
  { id: "s-doc", name: "Dr. Aisha Bello", role: "doctor", title: "Medical Officer", licence: "MDCN 48211", facilityId: "gh-ilorin" },
  { id: "s-nurse", name: "Grace Olatunji", role: "nurse", title: "Nursing Officer, Medical Ward", licence: "NMCN 99302", facilityId: "gh-ilorin" },
  { id: "s-pharm", name: "Pharm. Yusuf Abdullahi", role: "pharmacist", title: "Chief Pharmacist", licence: "PCN 17765", facilityId: "gh-ilorin" },
  { id: "s-moh", name: "Dr. Kemi Adeyemi", role: "ministry", title: "Director, Health Planning & Statistics", licence: "MDCN 30187", facilityId: "moh" },
  { id: "s-hiv", name: "Dr. Ibrahim Salihu", role: "doctor", title: "HIV Clinic Lead", licence: "MDCN 40519", facilityId: "ch-patigi", clinic: "HIV" },
  { id: "s-cons", name: "Dr. Chinedu Eze", role: "doctor", title: "Consultant Physician", licence: "MDCN 22874", facilityId: "gh-ilorin" },
  { id: "s-rev", name: "Funmilayo Ajibade", role: "billing", title: "Revenue Officer, KW-IRS desk", licence: "KW-IRS 0193", facilityId: "gh-ilorin" },
];

export const drugs: Drug[] = [
  { id: "amlo5", name: "Amlodipine", strength: "5 mg", form: "tablet" },
  { id: "lisi10", name: "Lisinopril", strength: "10 mg", form: "tablet", avoidInPregnancy: true },
  { id: "metf500", name: "Metformin", strength: "500 mg", form: "tablet" },
  { id: "al", name: "Artemether-lumefantrine", strength: "80/480 mg", form: "tablet", programme: "Malaria" },
  { id: "amox500", name: "Amoxicillin", strength: "500 mg", form: "capsule", group: "penicillin" },
  { id: "cipro500", name: "Ciprofloxacin", strength: "500 mg", form: "tablet", avoidInPregnancy: true, avoidUnder18: true },
  { id: "para500", name: "Paracetamol", strength: "500 mg", form: "tablet" },
  { id: "ibu400", name: "Ibuprofen", strength: "400 mg", form: "tablet", group: "nsaid" },
  { id: "warf5", name: "Warfarin", strength: "5 mg", form: "tablet", avoidInPregnancy: true },
  { id: "folic5", name: "Folic acid", strength: "5 mg", form: "tablet" },
  { id: "hu500", name: "Hydroxyurea", strength: "500 mg", form: "capsule", avoidInPregnancy: true },
  { id: "fes200", name: "Ferrous sulphate", strength: "200 mg", form: "tablet" },
  { id: "tld", name: "Tenofovir/lamivudine/dolutegravir", strength: "300/300/50 mg", form: "tablet", programme: "HIV" },
  { id: "ctx960", name: "Co-trimoxazole", strength: "960 mg", form: "tablet", group: "sulfonamide" },
  { id: "ceft1g", name: "Ceftriaxone", strength: "1 g", form: "injection", group: "cephalosporin" },
  { id: "oxy10", name: "Oxytocin", strength: "10 IU", form: "injection", programme: "Maternal health" },
  { id: "tram50", name: "Tramadol", strength: "50 mg", form: "capsule", controlled: true },
];

export const interactions: Interaction[] = [
  { a: "warf5", b: "ibu400", severity: "major", note: "Raises bleeding risk. Prefer paracetamol for pain." },
  { a: "warf5", b: "cipro500", severity: "major", note: "Ciprofloxacin raises warfarin levels. Check INR within 3 days or choose another antibiotic." },
  { a: "warf5", b: "ctx960", severity: "major", note: "Co-trimoxazole markedly raises INR. Avoid or monitor INR closely." },
  { a: "lisi10", b: "ibu400", severity: "moderate", note: "NSAIDs reduce the effect of ACE inhibitors and can harm the kidneys." },
  { a: "cipro500", b: "fes200", severity: "moderate", note: "Iron reduces ciprofloxacin absorption. Take 2 hours apart." },
  { a: "tld", b: "fes200", severity: "moderate", note: "Iron reduces dolutegravir absorption. Take dolutegravir 2 hours before iron." },
  { a: "metf500", b: "cipro500", severity: "moderate", note: "May disturb blood sugar control. Monitor glucose." },
];

export const nimcRegistry: NimcRecord[] = [
  { nin: "31570982466", firstName: "Kehinde", lastName: "Ajayi", sex: "M", dob: "1994-03-12", phone: "08031234478", lga: "Ilorin South" },
  { nin: "45820193377", firstName: "Aminat", lastName: "Lawal", sex: "F", dob: "2001-07-25", phone: "08129876610", lga: "Asa" },
  { nin: "56093817240", firstName: "Bala", lastName: "Mohammed", sex: "M", dob: "1977-11-02", phone: "07065543321", lga: "Baruten" },
];

export const patients: Patient[] = [
  {
    id: "KH-100231", nin: "20481736592", firstName: "Bisola", lastName: "Adebayo", sex: "F", dob: "1968-04-19",
    phone: "08034412290", lga: "Ilorin West", bloodGroup: "O+", genotype: "AA", nextOfKin: "Femi Adebayo (husband), 08034412291",
    insurance: "KWSHIA", facilityId: "gh-ilorin", enrolledAt: "2026-07-14",
    allergies: [{ substance: "Penicillin", group: "penicillin", reaction: "Widespread rash", severity: "moderate" }],
    conditions: [{ name: "Hypertension" }, { name: "Atrial fibrillation" }],
    medications: [
      { id: "m1", drugId: "amlo5", dose: "5 mg", frequency: "Once daily", startDate: "2025-02-10", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "AML-2407", refillDue: "2026-12-04", adherence: 95 },
      { id: "m2", drugId: "warf5", dose: "5 mg", frequency: "Once daily", startDate: "2025-09-01", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "WRF-2502", refillDue: "2026-12-10", adherence: 90 },
      { id: "m3", drugId: "al", dose: "4 tablets", frequency: "Twice daily, 3 days", startDate: "2026-03-02", endDate: "2026-03-05", status: "completed", prescriberId: "s-doc", facilityId: "phc-adewole", batch: "AL-2511" },
    ],
    encounters: [
      { id: "e1", date: "2026-11-02", facilityId: "gh-ilorin", staffId: "s-doc", type: "Follow-up", complaint: "Routine BP and INR review", diagnosis: "Essential hypertension", icd: "BA00", notes: "BP controlled. INR 2.4, in range. Continue current doses.", vitals: { bp: "132/84", pulse: 78, temp: 36.7, spo2: 98, weight: 74 } },
      { id: "e2", date: "2026-03-02", facilityId: "phc-adewole", staffId: "s-doc", type: "Outpatient", complaint: "Fever and body pains for 2 days", diagnosis: "Uncomplicated malaria", icd: "1F45", notes: "mRDT positive. Artemether-lumefantrine given.", vitals: { bp: "138/88", pulse: 96, temp: 38.6, spo2: 97, weight: 73 } },
    ],
    labs: [
      { id: "l1", date: "2026-11-02", test: "INR", value: "2.4" },
      { id: "l2", date: "2026-11-02", test: "Creatinine", value: "82 µmol/L" },
    ],
  },
  {
    id: "KH-100547", nin: "18820457731", firstName: "Musa", lastName: "Ibrahim", sex: "M", dob: "1971-01-08",
    phone: "08055129803", lga: "Offa", bloodGroup: "A+", genotype: "AS", nextOfKin: "Halima Ibrahim (wife), 08055129804",
    insurance: "NHIA", facilityId: "gh-offa", enrolledAt: "2026-08-02",
    allergies: [],
    conditions: [{ name: "Type 2 diabetes" }, { name: "Hypertension" }],
    medications: [
      { id: "m4", drugId: "metf500", dose: "1 g", frequency: "Twice daily", startDate: "2024-06-11", status: "active", prescriberId: "s-doc", facilityId: "gh-offa", batch: "MET-2409", refillDue: "2026-12-01", adherence: 72 },
      { id: "m5", drugId: "lisi10", dose: "10 mg", frequency: "Once daily", startDate: "2025-01-20", status: "active", prescriberId: "s-doc", facilityId: "gh-offa", batch: "LIS-2503", refillDue: "2026-12-01", adherence: 80 },
    ],
    encounters: [
      { id: "e3", date: "2026-11-20", facilityId: "gh-offa", staffId: "s-doc", type: "Follow-up", complaint: "Diabetes review", diagnosis: "Type 2 diabetes, poorly controlled", icd: "5A11", notes: "HbA1c 8.9%. Adherence counselling given. Consider adding second agent if no improvement in 3 months.", vitals: { bp: "146/92", pulse: 82, temp: 36.8, spo2: 98, weight: 91 } },
    ],
    labs: [
      { id: "l3", date: "2026-11-20", test: "HbA1c", value: "8.9 %", flag: "high" },
      { id: "l4", date: "2026-11-20", test: "Fasting glucose", value: "9.8 mmol/L", flag: "high" },
    ],
  },
  {
    id: "KH-100812", nin: "33019284756", firstName: "Fatima", lastName: "Yusuf", sex: "F", dob: "1999-09-30",
    phone: "08167730015", lga: "Ilorin East", bloodGroup: "B+", genotype: "AA", nextOfKin: "Abubakar Yusuf (husband), 08167730016",
    insurance: "KWSHIA", facilityId: "phc-okeoyi", enrolledAt: "2026-06-21", pregnant: true,
    allergies: [{ substance: "Sulfonamides", group: "sulfonamide", reaction: "Facial swelling", severity: "severe" }],
    conditions: [{ name: "Pregnancy, 28 weeks" }, { name: "Mild anaemia" }],
    medications: [
      { id: "m6", drugId: "fes200", dose: "200 mg", frequency: "Twice daily", startDate: "2026-08-15", status: "active", prescriberId: "s-doc", facilityId: "phc-okeoyi", batch: "FES-2508", refillDue: "2026-12-06", adherence: 88 },
      { id: "m7", drugId: "folic5", dose: "5 mg", frequency: "Once daily", startDate: "2026-06-21", status: "active", prescriberId: "s-doc", facilityId: "phc-okeoyi", batch: "FOL-2504", refillDue: "2026-12-06", adherence: 93 },
    ],
    encounters: [
      { id: "e4", date: "2026-11-18", facilityId: "phc-okeoyi", staffId: "s-nurse", type: "Antenatal", complaint: "Routine antenatal visit", diagnosis: "Normal pregnancy, 27 weeks", icd: "JA65", notes: "Fundal height 27 cm. Fetal heart 144/min. Haemoglobin 10.1 g/dL. Next visit in 2 weeks.", vitals: { bp: "112/70", pulse: 88, temp: 36.6, spo2: 99, weight: 68 } },
    ],
    labs: [{ id: "l5", date: "2026-11-18", test: "Haemoglobin", value: "10.1 g/dL", flag: "low" }],
  },
  {
    id: "KH-101094", nin: "27740019385", firstName: "Tunde", lastName: "Olawale", sex: "M", dob: "2012-05-14",
    phone: "08023348876", lga: "Ilorin South", bloodGroup: "O+", genotype: "SS", nextOfKin: "Ronke Olawale (mother), 08023348877",
    insurance: "KWSHIA", facilityId: "gh-ilorin", enrolledAt: "2026-07-03",
    ward: { name: "Paediatric ward", bed: "4", admitted: "2026-11-27", ews: 3 },
    allergies: [],
    conditions: [{ name: "Sickle cell disease (HbSS)" }],
    medications: [
      { id: "m8", drugId: "hu500", dose: "500 mg", frequency: "Once daily", startDate: "2025-11-01", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "HU-2501", refillDue: "2026-12-15", adherence: 85 },
      { id: "m9", drugId: "folic5", dose: "5 mg", frequency: "Once daily", startDate: "2024-01-10", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "FOL-2504", adherence: 90 },
      { id: "m10", drugId: "para500", dose: "500 mg", frequency: "Every 6 hours", startDate: "2026-11-27", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "PAR-2510" },
    ],
    encounters: [
      { id: "e5", date: "2026-11-27", facilityId: "gh-ilorin", staffId: "s-doc", type: "Inpatient", complaint: "Severe leg and back pain for 1 day", diagnosis: "Sickle cell crisis, vaso-occlusive", icd: "3A51.1", notes: "Admitted for IV fluids and analgesia. Hb 5.8 g/dL: transfusion considered.", vitals: { bp: "108/66", pulse: 112, temp: 37.9, spo2: 95, weight: 38 } },
    ],
    labs: [{ id: "l6", date: "2026-11-28", test: "Haemoglobin", value: "5.8 g/dL", flag: "critical" }],
  },
  {
    id: "KH-101377", nin: "40195528867", firstName: "Hauwa", lastName: "Sani", sex: "F", dob: "1990-12-03",
    phone: "07033380142", lga: "Patigi", bloodGroup: "A-", genotype: "AA", nextOfKin: "Sani Garba (brother), 07033380143",
    insurance: "None", facilityId: "ch-patigi", enrolledAt: "2026-05-30",
    allergies: [],
    conditions: [{ name: "HIV infection", restricted: true }],
    medications: [
      { id: "m11", drugId: "tld", dose: "1 tablet", frequency: "Once daily", startDate: "2023-04-18", status: "active", prescriberId: "s-hiv", facilityId: "ch-patigi", batch: "TLD-2506", refillDue: "2026-12-20", adherence: 92, restricted: true },
      { id: "m12", drugId: "ctx960", dose: "960 mg", frequency: "Once daily", startDate: "2023-04-18", status: "active", prescriberId: "s-hiv", facilityId: "ch-patigi", batch: "CTX-2505", refillDue: "2026-12-20", adherence: 90, restricted: true },
    ],
    encounters: [
      { id: "e6", date: "2026-10-20", facilityId: "ch-patigi", staffId: "s-hiv", type: "Follow-up", complaint: "Routine HIV clinic review", diagnosis: "HIV, virally suppressed", icd: "1C62", notes: "Viral load undetectable. Continue TLD.", restricted: true },
      { id: "e7", date: "2026-09-04", facilityId: "ch-patigi", staffId: "s-doc", type: "Outpatient", complaint: "Cough for 5 days", diagnosis: "Acute bronchitis", icd: "CA20", notes: "No fever. Supportive care.", vitals: { bp: "118/76", pulse: 80, temp: 36.9, spo2: 98, weight: 61 } },
    ],
    labs: [],
  },
  {
    id: "KH-101602", nin: "19938420051", firstName: "Emmanuel", lastName: "Okafor", sex: "M", dob: "1961-02-27",
    phone: "08099012234", lga: "Ilorin West", bloodGroup: "B+", genotype: "AA", nextOfKin: "Ngozi Okafor (wife), 08099012235",
    insurance: "NHIA", facilityId: "gh-ilorin", enrolledAt: "2026-09-11",
    ward: { name: "Medical ward", bed: "12", admitted: "2026-11-26", ews: 5 },
    allergies: [{ substance: "Ibuprofen", group: "nsaid", reaction: "Wheezing", severity: "moderate" }],
    conditions: [{ name: "Community-acquired pneumonia" }, { name: "Hypertension" }],
    medications: [
      { id: "m13", drugId: "ceft1g", dose: "1 g IV", frequency: "Once daily", startDate: "2026-11-26", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "CEF-2509" },
      { id: "m14", drugId: "para500", dose: "1 g", frequency: "Every 6 hours", startDate: "2026-11-26", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "PAR-2510" },
      { id: "m15", drugId: "amlo5", dose: "5 mg", frequency: "Once daily", startDate: "2025-06-02", status: "active", prescriberId: "s-doc", facilityId: "gh-ilorin", batch: "AML-2407", adherence: 98 },
    ],
    encounters: [
      { id: "e8", date: "2026-11-26", facilityId: "gh-ilorin", staffId: "s-doc", type: "Inpatient", complaint: "Fever, productive cough, breathlessness for 4 days", diagnosis: "Community-acquired pneumonia", icd: "CA40", notes: "Right lower zone crackles. Chest X-ray: consolidation. Admitted, IV ceftriaxone started.", vitals: { bp: "128/80", pulse: 104, temp: 38.4, spo2: 92, weight: 80 } },
    ],
    labs: [{ id: "l7", date: "2026-11-26", test: "White cell count", value: "16.2 ×10⁹/L", flag: "high" }],
  },
  {
    id: "KH-101845", nin: "28374650192", firstName: "Zainab", lastName: "Abubakar", sex: "F", dob: "1956-08-11",
    phone: "08145567720", lga: "Kaiama", bloodGroup: "O-", genotype: "AA", nextOfKin: "Umar Abubakar (son), 08145567721",
    insurance: "KWSHIA", facilityId: "phc-kaiama", enrolledAt: "2026-08-19",
    allergies: [],
    conditions: [{ name: "Hypertension" }],
    medications: [
      { id: "m16", drugId: "amlo5", dose: "10 mg", frequency: "Once daily", startDate: "2025-03-14", status: "active", prescriberId: "s-doc", facilityId: "phc-kaiama", batch: "AML-2407", refillDue: "2026-11-12", adherence: 61 },
    ],
    encounters: [
      { id: "e9", date: "2026-10-12", facilityId: "phc-kaiama", staffId: "s-nurse", type: "Follow-up", complaint: "BP check", diagnosis: "Hypertension, uncontrolled", icd: "BA00", notes: "BP 162/98. Missed doses due to cost of transport. Refill given for 30 days.", vitals: { bp: "162/98", pulse: 76, temp: 36.5, spo2: 97, weight: 66 } },
    ],
    labs: [],
  },
  {
    id: "KH-102011", nin: "36650027418", firstName: "Samuel", lastName: "Adeniyi", sex: "M", dob: "1983-06-21",
    phone: "08060044513", lga: "Irepodun", bloodGroup: "A+", genotype: "AS", nextOfKin: "Bose Adeniyi (wife), 08060044514",
    insurance: "None", facilityId: "gh-offa", enrolledAt: "2026-10-01",
    allergies: [],
    conditions: [],
    medications: [
      { id: "m17", drugId: "al", dose: "4 tablets", frequency: "Twice daily, 3 days", startDate: "2026-11-22", endDate: "2026-11-25", status: "completed", prescriberId: "s-doc", facilityId: "gh-offa", batch: "AL-2511" },
    ],
    encounters: [
      { id: "e10", date: "2026-11-22", facilityId: "gh-offa", staffId: "s-doc", type: "Outpatient", complaint: "Fever and headache", diagnosis: "Uncomplicated malaria", icd: "1F45", notes: "mRDT positive. Treated.", vitals: { bp: "124/80", pulse: 92, temp: 38.9, spo2: 98, weight: 77 } },
    ],
    labs: [],
  },
];

export const queue: QueueEntry[] = [
  { patientId: "KH-101602", arrived: "07:40", triage: "Urgent", reason: "Ward round: pneumonia, day 4" },
  { patientId: "KH-101094", arrived: "07:55", triage: "Emergency", reason: "Ward round: sickle cell crisis, Hb 5.8" },
  { patientId: "KH-100231", arrived: "08:20", triage: "Routine", reason: "Toothache and jaw pain" },
  { patientId: "KH-100547", arrived: "08:45", triage: "Routine", reason: "Diabetes follow-up" },
  { patientId: "KH-100812", arrived: "09:05", triage: "Urgent", reason: "Antenatal: burning on urination" },
];

export const prescriptions: Prescription[] = [
  {
    id: "RX-5521", patientId: "KH-100547", prescriberId: "s-doc", facilityId: "gh-ilorin", createdAt: "2026-11-29T08:52:00",
    status: "pending",
    items: [
      { drugId: "metf500", dose: "1 g", frequency: "Twice daily", durationDays: 30, quantity: 120 },
      { drugId: "lisi10", dose: "10 mg", frequency: "Once daily", durationDays: 30, quantity: 30 },
    ],
  },
  {
    id: "RX-5518", patientId: "KH-101602", prescriberId: "s-doc", facilityId: "gh-ilorin", createdAt: "2026-11-29T07:58:00",
    status: "pending",
    items: [{ drugId: "ceft1g", dose: "1 g IV", frequency: "Once daily", durationDays: 3, quantity: 3 }],
  },
];

const b = (batch: string, expiry: string, qty: number) => ({ batch, expiry, qty });

export const stock: StockLine[] = [
  // General Hospital Ilorin
  { facilityId: "gh-ilorin", drugId: "amlo5", avgDaily: 40, batches: [b("AML-2407", "2027-01-20", 300), b("AML-2512", "2028-02-01", 1200)] },
  { facilityId: "gh-ilorin", drugId: "metf500", avgDaily: 90, batches: [b("MET-2409", "2027-06-30", 900)] },
  { facilityId: "gh-ilorin", drugId: "lisi10", avgDaily: 25, batches: [b("LIS-2503", "2027-09-15", 500)] },
  { facilityId: "gh-ilorin", drugId: "al", avgDaily: 60, batches: [b("AL-2511", "2027-11-30", 240)] },
  { facilityId: "gh-ilorin", drugId: "amox500", avgDaily: 70, batches: [b("AMX-2502", "2026-12-28", 420), b("AMX-2510", "2028-04-30", 800)] },
  { facilityId: "gh-ilorin", drugId: "cipro500", avgDaily: 20, batches: [b("CIP-2505", "2027-05-31", 260)] },
  { facilityId: "gh-ilorin", drugId: "para500", avgDaily: 150, batches: [b("PAR-2510", "2028-10-31", 4000)] },
  { facilityId: "gh-ilorin", drugId: "ibu400", avgDaily: 30, batches: [b("IBU-2501", "2027-01-15", 360)] },
  { facilityId: "gh-ilorin", drugId: "warf5", avgDaily: 4, batches: [b("WRF-2502", "2027-08-31", 120)] },
  { facilityId: "gh-ilorin", drugId: "folic5", avgDaily: 35, batches: [b("FOL-2504", "2027-04-30", 1000)] },
  { facilityId: "gh-ilorin", drugId: "hu500", avgDaily: 6, batches: [b("HU-2501", "2027-02-28", 90)] },
  { facilityId: "gh-ilorin", drugId: "fes200", avgDaily: 45, batches: [b("FES-2508", "2027-12-31", 1500)] },
  { facilityId: "gh-ilorin", drugId: "ceft1g", avgDaily: 12, batches: [b("CEF-2509", "2027-03-31", 28)] },
  { facilityId: "gh-ilorin", drugId: "oxy10", avgDaily: 5, batches: [b("OXY-2507", "2027-01-31", 60)] },
  { facilityId: "gh-ilorin", drugId: "tram50", avgDaily: 8, batches: [b("TRM-2506", "2027-06-30", 200)] },
  { facilityId: "gh-ilorin", drugId: "ctx960", avgDaily: 10, batches: [b("CTX-2505", "2027-07-31", 300)] },
  // Other facilities (Ministry view)
  { facilityId: "gh-offa", drugId: "al", avgDaily: 45, batches: [b("AL-2511", "2027-11-30", 90)] },
  { facilityId: "gh-offa", drugId: "amox500", avgDaily: 40, batches: [b("AMX-2510", "2028-04-30", 1400)] },
  { facilityId: "gh-offa", drugId: "metf500", avgDaily: 60, batches: [b("MET-2409", "2027-06-30", 2400)] },
  { facilityId: "gh-offa", drugId: "oxy10", avgDaily: 4, batches: [b("OXY-2507", "2027-01-31", 0)] },
  { facilityId: "gh-offa", drugId: "fes200", avgDaily: 30, batches: [b("FES-2508", "2027-12-31", 600)] },
  { facilityId: "ch-patigi", drugId: "al", avgDaily: 35, batches: [b("AL-2511", "2027-11-30", 1100)] },
  { facilityId: "ch-patigi", drugId: "amox500", avgDaily: 25, batches: [b("AMX-2502", "2026-12-28", 700)] },
  { facilityId: "ch-patigi", drugId: "metf500", avgDaily: 15, batches: [b("MET-2409", "2027-06-30", 120)] },
  { facilityId: "ch-patigi", drugId: "oxy10", avgDaily: 3, batches: [b("OXY-2507", "2027-01-31", 40)] },
  { facilityId: "ch-patigi", drugId: "fes200", avgDaily: 20, batches: [b("FES-2508", "2027-12-31", 90)] },
  { facilityId: "phc-adewole", drugId: "al", avgDaily: 20, batches: [b("AL-2511", "2027-11-30", 520)] },
  { facilityId: "phc-adewole", drugId: "amox500", avgDaily: 15, batches: [b("AMX-2510", "2028-04-30", 300)] },
  { facilityId: "phc-adewole", drugId: "metf500", avgDaily: 10, batches: [b("MET-2409", "2027-06-30", 400)] },
  { facilityId: "phc-adewole", drugId: "oxy10", avgDaily: 1, batches: [b("OXY-2507", "2027-01-31", 30)] },
  { facilityId: "phc-adewole", drugId: "fes200", avgDaily: 12, batches: [b("FES-2508", "2027-12-31", 40)] },
  { facilityId: "phc-okeoyi", drugId: "al", avgDaily: 18, batches: [b("AL-2511", "2027-11-30", 0)] },
  { facilityId: "phc-okeoyi", drugId: "amox500", avgDaily: 12, batches: [b("AMX-2510", "2028-04-30", 260)] },
  { facilityId: "phc-okeoyi", drugId: "metf500", avgDaily: 8, batches: [b("MET-2409", "2027-06-30", 300)] },
  { facilityId: "phc-okeoyi", drugId: "oxy10", avgDaily: 1, batches: [b("OXY-2507", "2027-01-31", 25)] },
  { facilityId: "phc-okeoyi", drugId: "fes200", avgDaily: 15, batches: [b("FES-2508", "2027-12-31", 700)] },
  { facilityId: "phc-kaiama", drugId: "al", avgDaily: 25, batches: [b("AL-2511", "2027-11-30", 110)] },
  { facilityId: "phc-kaiama", drugId: "amox500", avgDaily: 10, batches: [b("AMX-2502", "2026-12-28", 150)] },
  { facilityId: "phc-kaiama", drugId: "metf500", avgDaily: 6, batches: [b("MET-2409", "2027-06-30", 0)] },
  { facilityId: "phc-kaiama", drugId: "oxy10", avgDaily: 1, batches: [b("OXY-2507", "2027-01-31", 12)] },
  { facilityId: "phc-kaiama", drugId: "fes200", avgDaily: 10, batches: [b("FES-2508", "2027-12-31", 260)] },
];

export const mar: MarDose[] = [
  { id: "d1", patientId: "KH-101602", drugId: "ceft1g", dose: "1 g IV", time: "08:00", status: "given", by: "s-nurse", at: "2026-11-29T08:06:00" },
  { id: "d2", patientId: "KH-101602", drugId: "para500", dose: "1 g", time: "12:00", status: "due" },
  { id: "d3", patientId: "KH-101602", drugId: "amlo5", dose: "5 mg", time: "12:00", status: "due" },
  { id: "d4", patientId: "KH-101094", drugId: "para500", dose: "500 mg", time: "12:00", status: "due" },
  { id: "d5", patientId: "KH-101094", drugId: "hu500", dose: "500 mg", time: "14:00", status: "due" },
  { id: "d6", patientId: "KH-101094", drugId: "folic5", dose: "5 mg", time: "14:00", status: "due" },
  { id: "d7", patientId: "KH-101602", drugId: "para500", dose: "1 g", time: "18:00", status: "due" },
];

export const accessLog: AccessEvent[] = [
  { id: "a1", time: "2026-11-29T07:41:00", staffId: "s-doc", patientId: "KH-101602", method: "fingerprint" },
  { id: "a2", time: "2026-11-29T08:05:00", staffId: "s-nurse", patientId: "KH-101602", method: "fingerprint" },
  { id: "a3", time: "2026-11-28T23:14:00", staffId: "s-doc", patientId: "KH-101094", method: "break-glass", reason: "Patient brought in unresponsive with severe pain; mother not yet present." },
  { id: "a4", time: "2026-11-20T10:12:00", staffId: "s-doc", patientId: "KH-100547", method: "fingerprint" },
  { id: "a5", time: "2026-11-18T11:30:00", staffId: "s-nurse", patientId: "KH-100812", method: "photo-otp" },
];

// Ministry aggregates (illustrative)
export const lgaStats = LGAS.map((lga, i) => {
  const seedN = (n: number) => Math.abs(Math.sin((i + 1) * n)) ;
  return {
    lga,
    enrolled: Math.round(18000 + seedN(3.1) * 95000),
    facilitiesLive: Math.round(4 + seedN(1.7) * 22),
    facilitiesTotal: 0,
    eRx: Math.round(55 + seedN(2.3) * 40),
    stockOuts: Math.round(seedN(5.9) * 5),
  };
}).map((r) => ({ ...r, facilitiesTotal: r.facilitiesLive + Math.round((r.enrolled % 7) + 3) }));

export const weeklyCases = [
  { week: "W40", malaria: 4120, cholera: 2, lassa: 0 },
  { week: "W41", malaria: 4380, cholera: 1, lassa: 1 },
  { week: "W42", malaria: 4610, cholera: 3, lassa: 0 },
  { week: "W43", malaria: 4290, cholera: 4, lassa: 1 },
  { week: "W44", malaria: 3980, cholera: 9, lassa: 0 },
  { week: "W45", malaria: 3720, cholera: 17, lassa: 2 },
  { week: "W46", malaria: 3510, cholera: 31, lassa: 1 },
  { week: "W47", malaria: 3340, cholera: 46, lassa: 2 },
];

export const OTP_DEMO = "4821";
