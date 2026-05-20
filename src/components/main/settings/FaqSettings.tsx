"use client";

import { useState } from "react";
import BackButton from "@/components/common/backbutton/BackButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  useGetAllFaqQuery,
  useCreateFaqMutation,
  useUpdateFaqMutation,
  useDeleteFaqMutation,
} from "@/features/faq/faqApi";

type FAQ = {
  _id: string;
  question: string;
  answer: string;
  createdAt?: string;
  updatedAt?: string;
};

type ModalMode = "add" | "edit" | null;

const inputClassName =
  "border-emerald-800/60 bg-emerald-900/40 text-white placeholder:text-zinc-500 focus-visible:ring-emerald-500/30";

export default function FaqSettings() {
  const [page, setPage] = useState(1);
  const [tableSearch, setTableSearch] = useState("");
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [formQuestion, setFormQuestion] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Hook integrations
  const { data: response, isLoading, isError } = useGetAllFaqQuery({ page });
  const [createFaq, { isLoading: isCreating }] = useCreateFaqMutation();
  const [updateFaq, { isLoading: isUpdating }] = useUpdateFaqMutation();
  const [deleteFaq, { isLoading: isDeleting }] = useDeleteFaqMutation();

  const openAdd = () => {
    setFormQuestion("");
    setFormAnswer("");
    setEditingFaq(null);
    setModalMode("add");
  };

  const openEdit = (faq: FAQ) => {
    setFormQuestion(faq.question);
    setFormAnswer(faq.answer);
    setEditingFaq(faq);
    setModalMode("edit");
  };

  const closeFormModal = () => setModalMode(null);

  const handleSubmit = async () => {
    if (!formQuestion.trim() || !formAnswer.trim()) {
      toast.error("Please fill in both question and answer.");
      return;
    }

    try {
      if (modalMode === "add") {
        const payload = {
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
        };
        const res = await createFaq(payload).unwrap();
        toast.success(res?.message || "FAQ created successfully!");
      } else if (modalMode === "edit" && editingFaq) {
        const payload = {
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
        };
        const res = await updateFaq({
          id: editingFaq._id,
          data: payload,
        }).unwrap();
        toast.success(res?.message || "FAQ updated successfully!");
      }
      closeFormModal();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.data?.message || "An error occurred while saving the FAQ.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await deleteFaq({ id }).unwrap();
      toast.success(res?.message || "FAQ deleted successfully!");
      setDeleteConfirmId(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.data?.message || "Failed to delete the FAQ.");
    }
  };

  const faqs: FAQ[] = response?.data || [];
  const meta = response?.meta;
  const totalCount = meta?.total || faqs.length;
  const totalPages = meta?.totalPage || 1;

  const filtered = faqs.filter((f) =>
    f.question.toLowerCase().includes(tableSearch.toLowerCase()) ||
    f.answer.toLowerCase().includes(tableSearch.toLowerCase())
  );

  // Pagination buttons logic
  const renderPaginationButtons = () => {
    const buttons: (number | string)[] = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        buttons.push(i);
      }
    } else {
      if (page <= 3) {
        buttons.push(1, 2, 3, "...", totalPages);
      } else if (page >= totalPages - 2) {
        buttons.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
      } else {
        buttons.push(1, "...", page - 1, page, page + 1, "...", totalPages);
      }
    }

    return buttons.map((item, idx) => {
      if (typeof item === "string") {
        return (
          <span key={`ellipsis-${idx}`} className="px-1 text-xs font-bold text-zinc-500">
            {item}
          </span>
        );
      }
      return (
        <Button
          key={`page-${item}`}
          size="icon"
          variant={item === page ? "default" : "ghost"}
          className={cn(
            "size-8 text-xs font-bold transition-all duration-200",
            item === page
              ? "bg-emerald-500/90 text-white hover:bg-emerald-500"
              : "text-zinc-300 hover:bg-emerald-800/40 hover:text-zinc-100"
          )}
          onClick={() => setPage(item)}
        >
          {item}
        </Button>
      );
    });
  };

  return (
    <div className="w-full space-y-6 py-6 pb-10">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <BackButton href="/dashboard/settings" label="" className="px-2" />
          <div>
            <h1 className="text-2xl font-bold text-white">FAQ&apos;s Settings</h1>
            <p className="text-sm text-zinc-400">
              {isLoading ? "Loading..." : `${totalCount} faq's`}
            </p>
          </div>
        </div>
      </div>

      {/* FAQ List Card */}
      <Card className="overflow-hidden rounded-2xl border-2 border-emerald-900/50 bg-card py-0 shadow-none">
        <div className="flex flex-col gap-4 border-b border-emerald-800/50 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-white">FAQ List</h2>
          <Button
            onClick={openAdd}
            className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20 active:scale-95 transition-all duration-150"
          >
            <Plus className="size-4" strokeWidth={3} />
            Add FAQ
          </Button>
        </div>

        <div className="border-b border-emerald-800/50 px-6 py-3 flex justify-end">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-500" strokeWidth={2.5} />
            <Input
              type="text"
              placeholder="Search Questions..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className={cn("h-9 pl-9 text-xs", inputClassName)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-emerald-800/50 bg-emerald-900/40 hover:bg-emerald-900/40">
                <TableHead className="w-[35%] text-zinc-300 font-medium">Question</TableHead>
                <TableHead className="text-zinc-300 font-medium">Answer Snippet</TableHead>
                <TableHead className="w-[120px] text-zinc-300 font-medium">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Table Loading Skeletons
                Array.from({ length: 5 }).map((_, idx) => (
                  <TableRow key={`skeleton-${idx}`} className="border-emerald-800/20">
                    <TableCell className="py-4">
                      <Skeleton className="h-4 w-5/6 bg-emerald-900/10" />
                    </TableCell>
                    <TableCell className="py-4">
                      <Skeleton className="h-4 w-full bg-emerald-900/10" />
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex gap-3">
                        <Skeleton className="h-4 w-8 bg-emerald-900/10" />
                        <Skeleton className="h-4 w-10 bg-emerald-900/10" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center text-red-400 font-medium bg-red-950/10">
                    Failed to fetch FAQ lists. Please try again.
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center text-zinc-500">
                    No FAQs found.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((faq, index) => (
                  <TableRow
                    key={faq._id}
                    className={cn(
                      "border-emerald-800/30 transition-all duration-150",
                      index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                      "hover:bg-emerald-900/30"
                    )}
                  >
                    <TableCell className="max-w-[280px] truncate text-sm text-white font-medium">
                      {faq.question}
                    </TableCell>
                    <TableCell className="max-w-[400px] truncate text-sm text-zinc-400">
                      {faq.answer}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(faq)}
                          className="text-xs font-bold text-amber-400 hover:text-amber-300 hover:underline transition-all cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(faq._id)}
                          className="text-xs font-bold text-red-400 hover:text-red-300 hover:underline transition-all cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Dynamic Pagination */}
        {!isLoading && !isError && totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-emerald-800/50 bg-emerald-900/20 px-4 py-5">
            <Button
              variant="ghost"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="gap-1 text-zinc-300 hover:bg-emerald-800/40 hover:text-zinc-100 disabled:opacity-50 disabled:pointer-events-none"
            >
              <ChevronLeft className="size-3.5" />
              <span className="hidden sm:inline text-xs font-medium">Previous</span>
            </Button>
            
            <div className="flex items-center gap-1.5">
              {renderPaginationButtons()}
            </div>

            <Button
              variant="ghost"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="gap-1 text-zinc-300 hover:bg-emerald-800/40 hover:text-zinc-100 disabled:opacity-50 disabled:pointer-events-none"
            >
              <span className="hidden sm:inline text-xs font-medium">Next</span>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        )}
      </Card>

      {/* Add / Edit FAQ Modal */}
      <Dialog open={modalMode !== null} onOpenChange={(open) => !open && closeFormModal()}>
        <DialogContent className="max-w-lg border-emerald-900/50 bg-emerald-950/95 text-zinc-100 rounded-3xl">
          <DialogHeader className="text-center sm:text-left">
            <DialogTitle className="text-xl font-bold text-white">
              {modalMode === "add" ? "Add New FAQ" : "Edit FAQ"}
            </DialogTitle>
            <DialogDescription className="text-zinc-400 text-xs">
              {modalMode === "add"
                ? "Create a frequently asked question to help users."
                : "Edit a frequently asked question to help users."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="faq-question" className="text-sm font-medium text-zinc-300">
                FAQ Question
              </Label>
              <Input
                id="faq-question"
                type="text"
                placeholder="e.g., How old are you?"
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                className={inputClassName}
                disabled={isCreating || isUpdating}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="faq-answer" className="text-sm font-medium text-zinc-300">
                Answer
              </Label>
              <textarea
                id="faq-answer"
                rows={5}
                placeholder="e.g., 22 years old, and you?"
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                className={cn(
                  "w-full rounded-md border px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/30",
                  inputClassName
                )}
                disabled={isCreating || isUpdating}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-3 flex-row pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-zinc-700 text-zinc-200 hover:bg-zinc-800 hover:text-white rounded-xl"
              onClick={closeFormModal}
              disabled={isCreating || isUpdating}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="flex-1 bg-emerald-600 text-white hover:bg-emerald-500 rounded-xl"
              onClick={handleSubmit}
              disabled={isCreating || isUpdating}
            >
              {isCreating || isUpdating ? "Saving..." : modalMode === "add" ? "Submit" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <DialogContent className="max-w-sm border-emerald-900/50 bg-emerald-950/95 text-zinc-100 text-center rounded-3xl">
          <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-full bg-red-500/10">
            <Trash2 className="size-7 text-red-400" strokeWidth={2} />
          </div>
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="text-lg font-bold text-white">Delete FAQ?</DialogTitle>
            <DialogDescription className="text-zinc-400 text-xs">
              This action cannot be undone. The FAQ will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-3 flex-row justify-center pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-zinc-750 text-zinc-200 hover:bg-zinc-800 hover:text-white rounded-xl"
              onClick={() => setDeleteConfirmId(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="flex-1 bg-red-600 text-white hover:bg-red-500 rounded-xl"
              onClick={() => deleteConfirmId !== null && handleDelete(deleteConfirmId)}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
