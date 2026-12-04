"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { CheckSquare, Download, FileText, Lock, Square, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { GroupSubNav } from "@/components/groups/group-nav";
import { useNestment } from "@/context/nestment-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DisclaimerBox } from "@/components/shared/disclaimer-box";
import {
  LEGAL_CHECKLIST_ITEMS,
  LEGAL_READINESS_DISCLAIMER,
  generateChecklistDownloadText,
} from "@/lib/legal-checklist-template";
import type { DocumentVisibility, UploadedDocument } from "@/types/database";

export default function GroupDocumentsPage() {
  const params = useParams<{ id: string }>();
  const { currentUser, state, toggleChecklistItem, addDocumentRecord } =
    useNestment();

  const [docTitle, setDocTitle] = useState("");
  const [docCategory, setDocCategory] =
    useState<UploadedDocument["category"]>("property_title");
  const [visibility, setVisibility] =
    useState<DocumentVisibility>("group_members");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const group = state.groups.find((g) => g.id === params.id);
  const members = state.groupMembers.filter((m) => m.group_id === params.id);
  const myMembership = members.find((m) => m.user_id === currentUser?.user.id);

  if (!currentUser || !group || (!myMembership && currentUser.user.role !== "admin")) {
    return (
      <AppShell>
        <p className="text-sm text-zinc-400">Authorized group membership required.</p>
      </AppShell>
    );
  }

  const isGroupAdmin =
    myMembership?.role === "creator" || myMembership?.role === "admin";

  const checklistRows = state.legalChecklists.filter(
    (c) => c.group_id === group.id
  );
  const completedKeys = new Set(
    checklistRows.filter((c) => c.is_completed).map((c) => c.item_key)
  );
  const completionPct = Math.round(
    (completedKeys.size / LEGAL_CHECKLIST_ITEMS.length) * 100
  );

  // Enforce role-based document access
  const visibleDocs = state.documents.filter((d) => {
    if (d.group_id !== group.id) return false;
    if (d.uploader_id === currentUser.user.id) return true;
    if (d.visibility === "group_members") return true;
    if (d.visibility === "group_admins" && isGroupAdmin) return true;
    return false;
  });

  function handleDownloadChecklist() {
    if (!group) return;
    const text = generateChecklistDownloadText(group.name, completedKeys);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${group.name.toLowerCase().replace(/\s+/g, "-")}-legal-checklist.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!group || !docTitle.trim()) return;
    addDocumentRecord({
      group_id: group.id,
      title: docTitle.trim(),
      category: docCategory,
      storage_path: `groups/${group.id}/${selectedFile?.name ?? "sample-doc.pdf"}`,
      file_name: selectedFile?.name ?? `${docTitle.trim().toLowerCase().replace(/\s+/g, "-")}.pdf`,
      file_size_bytes: selectedFile?.size ?? 128_000,
      mime_type: selectedFile?.type || "application/pdf",
      visibility,
    });
    setDocTitle("");
    setSelectedFile(null);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {group.name} — Legal Readiness &amp; Documents
            </h1>
            <p className="text-sm text-zinc-400">
              15-point legal readiness tracker and role-restricted document vault.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleDownloadChecklist}>
            <Download className="h-4 w-4" />
            Download Sample Checklist (.txt)
          </Button>
        </div>

        <GroupSubNav groupId={group.id} />

        <DisclaimerBox title="Informational Checklist Only — Consult an Indian Property Lawyer" variant="warning">
          {LEGAL_READINESS_DISCLAIMER}
        </DisclaimerBox>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Legal Checklist */}
          <Card className="lg:col-span-7 bg-charcoal-900 border-white/10">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">
                  Legal Readiness Checklist ({completedKeys.size}/
                  {LEGAL_CHECKLIST_ITEMS.length})
                </CardTitle>
                <Badge>{completionPct}% Complete</Badge>
              </div>
              <Progress value={completionPct} />
            </CardHeader>
            <CardContent className="space-y-2.5">
              {LEGAL_CHECKLIST_ITEMS.map((item) => {
                const done = completedKeys.has(item.item_key);
                return (
                  <button
                    key={item.item_key}
                    type="button"
                    onClick={() => toggleChecklistItem(group.id, item.item_key)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      done
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : "border-white/10 bg-charcoal-850 hover:border-gold-500/35"
                    }`}
                  >
                    {done ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                    )}
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-white">
                          {item.title}
                        </span>
                        <Badge variant="outline" className="text-[10px]">
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Private Document Vault */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-charcoal-900 border-white/10">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Upload className="h-4 w-4 text-gold-400" />
                  Upload Document with Access Control
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpload} className="space-y-3">
                  <div className="space-y-1">
                    <Label>Document Title</Label>
                    <Input
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      placeholder="e.g., Encumbrance Certificate 2010-2026"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Category</Label>
                    <select
                      value={docCategory}
                      onChange={(e) =>
                        setDocCategory(
                          e.target.value as UploadedDocument["category"]
                        )
                      }
                      className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                    >
                      <option value="identity">Identity Proof</option>
                      <option value="address">Address Proof</option>
                      <option value="income">Income / Loan Pre-Check</option>
                      <option value="property_title">Property Title / Patta</option>
                      <option value="encumbrance">Encumbrance Certificate (EC)</option>
                      <option value="agreement_draft">Lawyer Agreement Draft</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Role-Based Visibility</Label>
                    <select
                      value={visibility}
                      onChange={(e) =>
                        setVisibility(e.target.value as DocumentVisibility)
                      }
                      className="flex h-10 w-full rounded-lg border border-white/15 bg-charcoal-850 px-3 text-sm text-white"
                    >
                      <option value="private">Private (Only Me)</option>
                      <option value="group_members">All Group Members</option>
                      <option value="group_admins">Group Creator / Admins Only</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Attach File (PDF / Image)</Label>
                    <Input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] ?? null)
                      }
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Save to Private Vault
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="bg-charcoal-900 border-white/10">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lock className="h-4 w-4 text-gold-400" />
                  Accessible Documents ({visibleDocs.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {visibleDocs.length === 0 ? (
                  <p className="text-xs text-zinc-400">
                    No accessible documents uploaded for this group yet.
                  </p>
                ) : (
                  visibleDocs.map((doc) => {
                    const uploader = state.users.find(
                      (u) => u.user.id === doc.uploader_id
                    );
                    return (
                      <div
                        key={doc.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-charcoal-850 p-3 text-xs"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <FileText className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate">
                              {doc.title}
                            </p>
                            <p className="text-zinc-400 truncate">
                              {doc.file_name} · By {uploader?.profile.full_name}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="capitalize shrink-0">
                          {doc.visibility.replace("_", " ")}
                        </Badge>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
