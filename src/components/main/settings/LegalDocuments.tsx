"use client"

import { Card, CardContent } from "@/components/ui/card"
import { FileText } from "lucide-react"
import { useRouter } from "next/navigation"

const legalDocs = [
  { id: 1, title: "FAQ's", updated: "2024-01-20", route: "/dashboard/settings/faq" },
  { id: 2, title: "Terms of Service", updated: "2024-02-15", route: "/dashboard/settings/terms" },
  { id: 3, title: "Privacy Policy", updated: "2024-02-15", route: "/dashboard/settings/privacy" },
  { id: 4, title: "About Us", updated: "2024-02-18", route: "/dashboard/settings/about" },
];

export default function LegalDocuments() {
  const router = useRouter();
  return (
    <div className="space-y-6">
      <div className="rounded-xl border-2 border-emerald-900/50 bg-emerald-950/40 p-6">
        <h2 className="text-xl font-bold text-white">Legal Documents</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Modify or update terms of service, privacy policies, and other legal
          documents
        </p>
      </div>

      <ul className="space-y-4">
        {legalDocs.map((doc) => (
          <li key={doc.id} className="cursor-pointer" onClick={() => router.push(doc.route)}>
            <Card className="rounded-xl border-2 border-emerald-900/50 bg-emerald-950/40 shadow-none overflow-hidden p-0">
              <CardContent className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-emerald-700/50 bg-emerald-900/30 text-white">
                      <FileText className="size-6" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">{doc.title}</h3>
                      </div>
                      <p className="text-sm text-zinc-400">
                        Last updated: {doc.updated}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
