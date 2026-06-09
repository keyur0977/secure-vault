"use client";

import { VaultProvider } from "@/components/VaultProvider";
import { LockScreen } from "@/components/LockScreen";
import { VaultDashboard } from "@/components/VaultDashboard";
import { useVault } from "@/components/VaultProvider";

function AppInner() {
  const { status } = useVault();
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-700 border-t-indigo-500" />
      </div>
    );
  }
  if (status === "unlocked") return <VaultDashboard />;
  return <LockScreen />;
}

export default function Home() {
  return (
    <VaultProvider>
      <AppInner />
    </VaultProvider>
  );
}
