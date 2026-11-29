export type Role = "doctor" | "nurse" | "pharmacist" | "ministry" | "billing";

export interface Staff {
  id: string;
  name: string;
  role: Role;
  title: string;
  licence: string;
  facilityId: string;
  clinic?: string;
}

export interface Facility {
  id: string;
  name: string;
  type: "General hospital" | "Cottage hospital" | "PHC" | "Ministry";
  lga: string;
}

export interface Drug {
  id: string;
  name: string;
  strength: string;
  form: string;
  /** allergy group, e.g. "penicillin" */
  group?: string;
  programme?: string;
  avoidInPregnancy?: boolean;
  avoidUnder18?: boolean;
  controlled?: boolean;
}

export interface Interaction {
  a: string;
  b: string;
  severity: "major" | "moderate";
  note: string;
}

export interface Allergy {
  substance: string;
  group?: string;
  reaction: string;
  severity: "mild" | "moderate" | "severe";
}

export interface MedicationCourse {
  id: string;
  drugId: string;
  dose: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  status: "active" | "completed" | "stopped";
  prescriberId: string;
  facilityId: string;
  batch?: string;
  refillDue?: string;
  adherence?: number;
  restricted?: boolean;
}

export interface Vitals {
  bp: string;
  pulse: number;
  temp: number;
  spo2: number;
  weight: number;
}

export interface Encounter {
  id: string;
  date: string;
  facilityId: string;
  staffId: string;
  type: "Outpatient" | "Inpatient" | "Antenatal" | "Emergency" | "Follow-up";
  complaint: string;
  diagnosis: string;
  icd: string;
  notes: string;
  vitals?: Vitals;
  restricted?: boolean;
}

export interface LabResult {
  id: string;
  date: string;
  test: string;
  value: string;
  flag?: "high" | "low" | "critical";
}

export interface Condition {
  name: string;
  restricted?: boolean;
}

export interface Patient {
  id: string;
  nin: string;
  firstName: string;
  lastName: string;
  sex: "F" | "M";
  dob: string;
  phone: string;
  lga: string;
  bloodGroup: string;
  genotype: string;
  nextOfKin: string;
  insurance: "KWSHIA" | "NHIA" | "None";
  pregnant?: boolean;
  allergies: Allergy[];
  conditions: Condition[];
  encounters: Encounter[];
  medications: MedicationCourse[];
  labs: LabResult[];
  ward?: { name: string; bed: string; admitted: string; ews: number };
  enrolledAt: string;
  facilityId: string;
}

export interface PrescriptionItem {
  drugId: string;
  dose: string;
  frequency: string;
  durationDays: number;
  quantity: number;
}

export interface Prescription {
  id: string;
  patientId: string;
  prescriberId: string;
  facilityId: string;
  createdAt: string;
  items: PrescriptionItem[];
  status: "pending" | "dispensed";
  overrideReason?: string;
  dispensedBy?: string;
  dispensedAt?: string;
  batches?: Record<string, string>;
}

export interface StockBatch {
  batch: string;
  expiry: string;
  qty: number;
}

export interface StockLine {
  facilityId: string;
  drugId: string;
  batches: StockBatch[];
  avgDaily: number;
}

export type AccessMethod = "fingerprint" | "photo-otp" | "break-glass";

export interface AccessEvent {
  id: string;
  time: string;
  staffId: string;
  patientId: string;
  method: AccessMethod;
  reason?: string;
  reviewed?: boolean;
}

export interface MarDose {
  id: string;
  patientId: string;
  drugId: string;
  dose: string;
  time: string;
  status: "due" | "given" | "missed" | "refused";
  by?: string;
  at?: string;
}

export interface QueueEntry {
  patientId: string;
  arrived: string;
  triage: "Emergency" | "Urgent" | "Routine";
  reason: string;
  seen?: boolean;
}

export interface NimcRecord {
  nin: string;
  firstName: string;
  lastName: string;
  sex: "F" | "M";
  dob: string;
  phone: string;
  lga: string;
}

export interface Requisition {
  id: string;
  facilityId: string;
  drugId: string;
  qty: number;
  createdAt: string;
  status: "submitted" | "approved";
}

// ---------- collaboration, payments and automation ----------
export type Presence = "online" | "busy" | "offline";

export interface Message {
  id: string;
  from: string;
  to: string;
  text: string;
  time: string;
  patientId?: string;
  read: boolean;
  auto?: boolean;
}

export type NotificationKind = "rx" | "dispense" | "message" | "task" | "payment" | "lab" | "stock" | "access" | "dose" | "system";

export interface AppNotification {
  id: string;
  to: string;
  time: string;
  kind: NotificationKind;
  title: string;
  body: string;
  href?: string;
  read: boolean;
}

export interface Task {
  id: string;
  title: string;
  detail?: string;
  assignee: string;
  createdBy: string; // staff id or "system"
  rule?: string;
  patientId?: string;
  priority: "high" | "normal";
  due?: string;
  status: "open" | "done";
  createdAt: string;
  doneAt?: string;
}

export type PayChannel = "Card" | "Bank transfer" | "USSD" | "POS";

export interface Invoice {
  id: string;
  patientId: string;
  facilityId: string;
  createdAt: string;
  rxId?: string;
  items: { label: string; amount: number }[];
  total: number;
  covered: number;
  coveredBy?: string;
  patientPays: number;
  status: "unpaid" | "paid" | "covered";
  claim?: "submitted" | "approved";
  payment?: { ref: string; channel: PayChannel; at: string; by: string };
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: string;
  enabled: boolean;
  runs: number;
  lastRun?: string;
}
