import { headers } from "next/headers";
import { FileText } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db";
import { Card } from "@/components/ui/card";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function DocumentsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const documents = await prisma.document.findMany({
    where: { userId: session!.user.id },
    orderBy: { uploadedAt: "desc" },
    include: { policy: true },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-navy-950">Your documents</h1>

      {documents.length === 0 ? (
        <Card className="text-center">
          <p className="text-navy-600">No documents have been uploaded to your account yet.</p>
        </Card>
      ) : (
        <div className="divide-y divide-navy-100 rounded-2xl border border-navy-100 bg-white shadow-sm shadow-navy-900/5">
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-navy-900">{doc.title}</p>
                  <p className="text-xs text-navy-500">
                    {doc.policy ? `${doc.policy.type} · ` : ""}
                    {formatDate(doc.uploadedAt)} · {formatSize(doc.sizeBytes)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-navy-400">
        Documents are stored securely and only accessible from your authenticated account. Every
        view is recorded in your account&apos;s security log.
      </p>
    </div>
  );
}
