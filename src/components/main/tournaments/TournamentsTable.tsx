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
import { Eye, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import TournamentDetailsModal from "./TournamentDetailsModal"

type TournamentsTableProps = {
    tournaments?: any[]
    meta?: any
    onPageChange?: (page: number) => void
}

function StatusBadge({ status }: { status: string }) {
    // Map isDeleted to status
    const badgeStatus = status === "Deleted" ? "Inactive" : "Active"
    
    return (
        <span
            className={cn(
                "inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium",
                badgeStatus === "Active" && "bg-emerald-500/90 text-white",
                badgeStatus === "Inactive" && "bg-zinc-500/80 text-zinc-200"
            )}
        >
            {badgeStatus}
        </span>
    )
}

export default function TournamentsTable({ tournaments = [], meta, onPageChange }: TournamentsTableProps) {
    const [pagination, setPagination] = useState<PaginationData>({
        page: meta?.page || 1,
        pageSize: meta?.limit || 10,
        totalCount: meta?.total || tournaments.length,
    })
    const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null)
    const [isDetailsOpen, setIsDetailsOpen] = useState(false)

    const handleViewDetails = (id: string) => {
        setSelectedTournamentId(id)
        setIsDetailsOpen(true)
    }

    React.useEffect(() => {
        setPagination(prev => ({
            ...prev,
            page: meta?.page || 1,
            totalCount: meta?.total || tournaments.length,
            pageSize: meta?.limit || 10,
        }))
    }, [meta, tournaments.length])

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
                        <TableHead className="text-zinc-300 font-medium">
                            Tournament ID
                        </TableHead>
                        <TableHead className="text-zinc-300 font-medium">Name</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Creator ID</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Status</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Start Date</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-center">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tournaments.map((tournament: any, index: number) => (
                        <TableRow
                            key={tournament._id}
                            className={cn(
                                "border-emerald-800/30",
                                index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                                "hover:bg-emerald-900/30"
                            )}
                        >
                            <TableCell className="font-mono text-xs text-zinc-400">
                                {tournament._id.slice(-8).toUpperCase()}
                            </TableCell>
                            <TableCell className="font-semibold text-white">
                                {tournament.name}
                            </TableCell>
                            <TableCell className="text-zinc-400 text-xs font-mono">{tournament.userId.slice(-8).toUpperCase()}</TableCell>
                            <TableCell>
                                <StatusBadge status={tournament.isDeleted ? "Deleted" : "Active"} />
                            </TableCell>
                            <TableCell className="text-zinc-300">
                                {formatDate(tournament.createdAt)}
                            </TableCell>
                            <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-emerald-800/40"
                                        aria-label="View tournament"
                                        onClick={() => handleViewDetails(tournament._id)}
                                    >
                                        <Eye className="size-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                    {tournaments.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                                No tournaments found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-800/50 bg-emerald-900/20 px-4 py-3">
                <PageLimit
                    pagination={pagination}
                    onPaginationChange={handlePaginationChange}
                    itemLabel="tournaments"
                />
            </div>

            <TournamentDetailsModal
                isOpen={isDetailsOpen}
                onOpenChange={setIsDetailsOpen}
                tournamentId={selectedTournamentId}
            />
        </Card>
    )
}
