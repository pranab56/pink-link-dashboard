"use client";

import { useState, useEffect } from "react";
import BackButton from "@/components/common/backbutton/BackButton";
import TiptapEditor from "@/components/content-management/TiptapEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit3, Save } from "lucide-react";
import toast from "react-hot-toast";
import { useGetDocumentQuery, useCreateDocumentMutation } from "@/features/document/documentApi";

interface LegalManagementPageProps {
  title: string;
  displayTitle: string;
  initialContent: string;
  subtitle: string;
  documentName: "privacyPolicy" | "aboutUs" | "termsOfService";
}

export default function LegalManagementPage({
  title,
  displayTitle,
  initialContent,
  subtitle,
  documentName,
}: LegalManagementPageProps) {
  const [content, setContent] = useState(initialContent);
  const [tempContent, setTempContent] = useState(initialContent);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // RTK Query hooks
  const { data: response, isLoading, isError } = useGetDocumentQuery({ name: documentName });
  const [createDocument, { isLoading: isSaving }] = useCreateDocumentMutation();

  // Sync content state when api fetches new details
  useEffect(() => {
    if (response?.data?.[documentName]) {
      setContent(response.data[documentName]);
    }
  }, [response, documentName]);

  const openEditor = () => {
    setTempContent(content);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!tempContent.trim()) {
      toast.error("Content cannot be empty.");
      return;
    }

    try {
      const payload = {
        [documentName]: tempContent,
      };
      const res = await createDocument(payload).unwrap();
      toast.success(res?.message || `${title} updated successfully!`);
      setContent(tempContent);
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.data?.message || `Failed to save changes.`);
    }
  };

  return (
    <div className="w-full space-y-6 py-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <BackButton href="/dashboard/settings" label="" className="px-2" />
          <div>
            <h1 className="text-2xl font-bold text-white">{title}</h1>
            <p className="text-sm text-zinc-400">{subtitle}</p>
          </div>
        </div>
        <Button
          onClick={openEditor}
          className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500 shadow-md shadow-emerald-950/20 active:scale-95 transition-all duration-150"
          disabled={isLoading || isError}
        >
          <Edit3 className="size-4" />
          Edit
        </Button>
      </div>

      {/* Display Section */}
      <Card className="overflow-hidden rounded-lg border-2 border-emerald-900/50 bg-card py-0 shadow-none">
        <CardHeader className="border-b border-emerald-800/50 bg-emerald-900/40 px-6 py-4">
          <CardTitle className="text-base font-bold text-white">{displayTitle}</CardTitle>
        </CardHeader>
        <CardContent className="p-6 sm:p-8">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-7 w-1/4 bg-emerald-900/10" />
              <Skeleton className="h-4 w-full bg-emerald-900/10" />
              <Skeleton className="h-4 w-full bg-emerald-900/10" />
              <Skeleton className="h-4 w-5/6 bg-emerald-900/10" />
              <div className="pt-4 space-y-2">
                <Skeleton className="h-6 w-1/5 bg-emerald-900/10" />
                <Skeleton className="h-4 w-full bg-emerald-900/10" />
                <Skeleton className="h-4 w-11/12 bg-emerald-900/10" />
              </div>
            </div>
          ) : isError ? (
            <div className="text-center py-8 text-red-400 font-medium">
              Failed to load content. Please try again.
            </div>
          ) : (
            <div
              className="legal-prose max-w-none leading-relaxed"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="flex max-h-[90vh] max-w-5xl flex-col gap-0 overflow-hidden border-emerald-900/50 bg-emerald-950/95 p-0 text-zinc-100 rounded-3xl">
          <DialogHeader className="border-b border-emerald-800/50 bg-emerald-900/40 px-6 py-5 text-left">
            <DialogTitle className="text-lg font-bold text-white">Edit {title}</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Update the content shown to users.
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto">
            <TiptapEditor content={tempContent} onChange={setTempContent} />
          </div>

          <DialogFooter className="gap-2 border-t border-emerald-800/50 bg-emerald-900/40 px-6 py-4 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-700 text-zinc-200 hover:bg-zinc-800 hover:text-white rounded-sm"
              onClick={() => setIsModalOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500 rounded-sm"
              onClick={handleSave}
              disabled={isSaving}
            >
              <Save className="size-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .legal-prose h1 {
          font-size: 1.8rem;
          font-weight: 800;
          margin-bottom: 1rem;
          color: #fafafa;
        }
        .legal-prose h2 {
          font-size: 1.4rem;
          font-weight: 700;
          margin-top: 2rem;
          margin-bottom: 0.8rem;
          color: #f4f4f5;
        }
        .legal-prose h3 {
          font-size: 1.15rem;
          font-weight: 600;
          margin-top: 1.5rem;
          margin-bottom: 0.5rem;
          color: #f4f4f5;
        }
        .legal-prose p {
          margin-bottom: 1rem;
          color: #d4d4d8;
        }
        .legal-prose ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin-bottom: 1.5rem;
          color: #d4d4d8;
        }
        .legal-prose ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin-bottom: 1.5rem;
          color: #d4d4d8;
        }
        .legal-prose li {
          margin-bottom: 0.35rem;
        }
        .legal-prose strong {
          font-weight: 700;
          color: #fafafa;
        }
        .legal-prose a {
          color: #34d399;
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
