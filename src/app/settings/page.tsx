"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const router = useRouter();
  const { currentUser, deleteCurrentAccount } = useNestment();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!currentUser) return <AppShell>{null}</AppShell>;

  function handleExportData() {
    if (!currentUser) return;
    const blob = new Blob([JSON.stringify(currentUser, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nestment-my-data-${currentUser.user.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDeleteAccount() {
    await deleteCurrentAccount();
    router.push("/");
  }

  return (
    <AppShell>
      <div className="max-w-2xl space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            Account &amp; Privacy
          </p>
          <h1 className="text-2xl font-bold text-white mt-1">Settings</h1>
        </div>

        <Card className="bg-charcoal-900 border-white/10">
          <CardHeader>
            <CardTitle className="text-base">Data Management</CardTitle>
            <CardDescription>
              Download a JSON copy of your profile, preferences, and private financial inputs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={handleExportData}>
              <Download className="h-4 w-4" />
              Export My Personal Data (JSON)
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-charcoal-900 border-red-500/25">
          <CardHeader>
            <CardTitle className="text-base text-red-400">
              Delete Account
            </CardTitle>
            <CardDescription>
              Permanently remove your account, private financial data, and group memberships.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!confirmDelete ? (
              <Button
                variant="destructive"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="h-4 w-4" />
                Request Account Deletion
              </Button>
            ) : (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                <p className="text-xs text-red-200">
                  Are you sure you want to delete your account? This action cannot be undone.
                </p>
                <div className="flex gap-2">
                  <Button variant="destructive" size="sm" onClick={handleDeleteAccount}>
                    Confirm Delete
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
