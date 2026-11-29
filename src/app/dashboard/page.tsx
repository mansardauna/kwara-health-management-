"use client";

import { AppShell } from "@/components/AppShell";
import { DoctorDashboard } from "@/components/dashboards/DoctorDashboard";
import { NurseDashboard } from "@/components/dashboards/NurseDashboard";
import { PharmacistDashboard } from "@/components/dashboards/PharmacistDashboard";
import { MinistryDashboard } from "@/components/dashboards/MinistryDashboard";
import { BillingDashboard } from "@/components/dashboards/BillingDashboard";
import { useStore } from "@/lib/store";

function ByRole() {
  const { me } = useStore();
  if (!me) return null;
  if (me.role === "doctor") return <DoctorDashboard />;
  if (me.role === "nurse") return <NurseDashboard />;
  if (me.role === "pharmacist") return <PharmacistDashboard />;
  if (me.role === "billing") return <BillingDashboard />;
  return <MinistryDashboard />;
}

export default function DashboardPage() {
  return (
    <AppShell>
      <ByRole />
    </AppShell>
  );
}
