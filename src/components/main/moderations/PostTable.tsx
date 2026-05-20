"use client"

import React, { useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import PageLimit from "@/components/common/pagelimit/PageLimit"
import type { PaginationData } from "@/components/common/pagelimit/PageLimit"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

type PostTableProps = {
    posts?: any[]
    meta?: any
    onPageChange?: (page: number) => void
    onRemoveAction?: (id: string) => void
}

function ReportsBadge({ count }: { count: number }) {
    return (
        <span
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-red-500 text-sm font-medium text-white"
            aria-label={`${count} reports`}
        >
            {count}
        </span>
    )
}

function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={cn(
                "inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium uppercase",
                status === "Reported" && "bg-red-500/90 text-white",
                status === "Removed" && "bg-zinc-400/80 text-zinc-900"
            )}
        >
            {status}
        </span>
    )
}

export default function PostTable({ posts = [], meta, onPageChange, onRemoveAction }: PostTableProps) {
    const [pagination, setPagination] = useState<PaginationData>({
        page: meta?.page || 1,
        pageSize: meta?.limit || 10,
        totalCount: meta?.total || posts.length,
    })

    React.useEffect(() => {
        setPagination(prev => ({
            ...prev,
            page: meta?.page || 1,
            totalCount: meta?.total || posts.length,
            pageSize: meta?.limit || 10,
        }))
    }, [meta, posts.length])

    const handlePaginationChange = (newPagination: PaginationData) => {
        setPagination(newPagination)
        if (onPageChange) {
            onPageChange(newPagination.page)
        }
    }

    const formatDate = (dateStr: string) => {
        if (!dateStr) return "N/A"
        return new Date(dateStr).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        })
    }

    return (
        <Card className="overflow-hidden rounded-3xl border-2 border-emerald-900/50 bg-card py-0 shadow-none">
            <Table>
                <TableHeader>
                    <TableRow className="border-emerald-800/50 bg-emerald-900/40 hover:bg-emerald-900/40">
                        <TableHead className="text-zinc-300 font-medium">Post ID</TableHead>
                        <TableHead className="text-zinc-300 font-medium">User</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Reports</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Report Reason</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Status</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Date</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-center">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {posts.map((post, index) => {
                        const status = post.isDeleted ? "Removed" : "Reported"
                        
                        return (
                            <TableRow
                                key={post._id}
                                className={cn(
                                    "border-emerald-800/30",
                                    index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                                    "hover:bg-emerald-900/30"
                                )}
                            >
                                <TableCell className="font-mono text-sm text-zinc-400">
                                    {post.postId?._id?.slice(-8).toUpperCase() || "N/A"}
                                </TableCell>
                                <TableCell className="text-white">{post.userId?.fullName || "Unknown User"}</TableCell>
                                <TableCell>
                                    <ReportsBadge count={post.postId?.reportCount || 0} />
                                </TableCell>
                                <TableCell className="max-w-[200px] truncate text-zinc-300">
                                    {post.text || "No reason provided"}
                                </TableCell>
                                <TableCell>
                                    <StatusBadge status={status} />
                                </TableCell>
                                <TableCell className="text-zinc-300">{formatDate(post.createdAt)}</TableCell>
                                <TableCell className="text-center">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className={cn(
                                            "size-8 rounded-full",
                                            status === "Reported"
                                                ? "bg-red-500/90 text-white hover:bg-red-500 hover:text-white"
                                                : "bg-zinc-400/80 text-zinc-900 hover:bg-zinc-400/70 hover:text-zinc-900"
                                        )}
                                        aria-label={status === "Reported" ? "Resolve report" : "Content removed"}
                                        onClick={() => onRemoveAction?.(post._id)}
                                        disabled={status === "Removed"}
                                    >
                                        <X className="size-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                    {posts.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center text-zinc-500">
                                No moderation reports found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-800/50 bg-emerald-900/20 px-4 py-3">
                <PageLimit
                    pagination={pagination}
                    onPaginationChange={handlePaginationChange}
                    itemLabel="reports"
                />
            </div>
        </Card>
    )
}
