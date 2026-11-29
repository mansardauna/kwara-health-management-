# KwaraHealth+ prototype

Clickable prototype of the KwaraHealth+ proposal: one NIN-linked, fingerprint-secured health record per Kwara resident, with dashboards for doctors, nurses, government pharmacists and the Ministry of Health.

**Everything is simulated.** All patients, staff and NINs are fictional. The fingerprint scanner, NIMC lookup and SMS codes are mocks. Data is kept in the browser's localStorage; use **Reset demo data** in the sidebar to start over.

## Run it

```bash
npm install
npm run dev -- -p 3100
```

Open http://localhost:3100.

## Demo script (about 5 minutes)

1. **Doctor** — sign in as Dr. Aisha Bello (click the scanner). Open **Bisola Adebayo** from the queue and confirm her fingerprint. In **New prescription**, pick Amoxicillin (penicillin allergy: blocked) and Ibuprofen (warfarin interaction). Prescribe Paracetamol instead and send it.
2. **Pharmacist** — sign out, sign in as Pharm. Yusuf Abdullahi. Bisola's prescription is in the queue. Check the batch, scan the patient's finger, dispense. Stock and her medication history update.
3. **Nurse** — sign in as Grace Olatunji. Give a dose on the medication round (patient fingerprint required).
4. **Restricted record** — as the doctor, open **Hauwa Sani**: her HIV record shows as restricted. Sign in as Dr. Ibrahim Salihu (HIV clinic) to see it in full.
5. **Fallback and emergency** — on the scanner tick "simulate a failed match" to see the photo + SMS code fallback (demo code 4821), or use **Break-glass** to open an emergency-only summary.
6. **Enrolment** — **Enrol a patient** with NIN `31570982466` to see the NIMC check, three-finger capture and consent.
7. **Ministry** — sign in as Dr. Kemi Adeyemi: statewide KPIs, the Patigi cholera alert, stock-outs by facility, batch recall search (try `AMX-2502`), and the access audit with break-glass review.

### Payments, tasks, messaging and automation

8. **Payment through KW-IRS** — when the doctor sends a prescription, a bill is raised automatically (consultation + medicines, KWSHIA/NHIA cover at 90%, HIV, malaria and maternal care free). As the pharmacist you'll see "Awaiting payment" and dispensing is locked. Sign in as **Funmilayo Ajibade (KW-IRS desk)**, pick the bill, choose Card / Bank transfer / USSD / POS and collect. A KW-IRS reference and receipt are issued, the pharmacy is notified, and dispensing unlocks. Dispensing then files the insurance claim automatically.
9. **Notifications** — the bell in the header: new prescriptions, payments, dispensing, critical results, messages, tasks, missed doses and break-glass alerts.
10. **Online status** — set yourself Online / In clinic / Offline in the header. Doctors on duty appear on the doctor and nurse dashboards, in Messages, and next to each prescriber's name.
11. **Prescriber names** — on every medicine in the patient record, on pending prescriptions, and on the pharmacy screen (with a Message button).
12. **Messages** — staff-to-staff chat with an optional patient tag. Colleagues who are online send a short automatic acknowledgement (demo only, labelled).
13. **Tasks** — My tasks lists work from colleagues and from automation rules; assign tasks to anyone.
14. **Automation rules** (Ministry) — refill reminders, critical-result escalation, low-stock reorders, prescription routing, payment confirmation, insurance claims, missed-dose alerts, break-glass review, appointment reminders, outbreak alerts. Switch each on or off, or press **Run now**.

Payment amounts, prices and run counts are illustrative. Nothing connects to the real KW-IRS, NHIA or KWSHIA systems.

## Structure

- `src/lib/data.ts` — fictional seed data (patients, staff, drugs, interactions, stock, LGA stats)
- `src/lib/clinical.ts` — allergy, interaction, pregnancy and age checks; stock helpers
- `src/lib/store.tsx` — app state and actions (sign-in, access grants, prescribe, dispense, MAR, enrol), persisted to localStorage
- `src/components/` — fingerprint scanner, app shell, prescribing panel, role dashboards
- `src/app/` — pages: sign-in, dashboard, access, patients/[id], enrol, pharmacy/stock, ministry/supply, ministry/audit

## Not in this prototype

A real backend and database, real biometric matching (ABIS), NIMC verification, FHIR APIs, offline sync, SMS/USSD, and production security controls. These are described in the proposal's architecture section.
