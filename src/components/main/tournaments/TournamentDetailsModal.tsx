"use client"

import React, { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useGetSingleTournamentsQuery } from "@/features/tournament/tournamentApi"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Calendar,
    User,
    Clock,
    Users,
    Activity,
    Copy,
    Check,
    Tag,
} from "lucide-react"

type TournamentDetailsModalProps = {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    tournamentId: string | null
}

export default function TournamentDetailsModal({
    isOpen,
    onOpenChange,
    tournamentId,
}: TournamentDetailsModalProps) {
    const [copiedField, setCopiedField] = useState<string | null>(null)

    // Call hook only if modal is open and tournamentId exists
    const { data: response, isLoading, isError } = useGetSingleTournamentsQuery(
        { id: tournamentId || "" },
        { skip: !isOpen || !tournamentId }
    )

    const tournament = response?.data

    const handleCopy = (text: string, field: string) => {
        navigator.clipboard.writeText(text)
        setCopiedField(field)
        setTimeout(() => setCopiedField(null), 2000)
    }

    const formatDate = (dateStr: string) => {
        if (!dateStr) return "N/A"
        return new Date(dateStr).toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const formatShortDate = (dateStr: string) => {
        if (!dateStr) return "N/A"
        return new Date(dateStr).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl border-2 border-emerald-900/50 bg-emerald-950/95 text-zinc-100 shadow-2xl backdrop-blur-md rounded-3xl">
                <DialogHeader className="border-b border-emerald-900/40 pb-4">
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold text-white">
                        <Activity className="size-5 text-emerald-400 animate-pulse" />
                        Tournament Details
                    </DialogTitle>
                    <DialogDescription className="text-zinc-400">
                        Detailed overview of the selected tournament and its configuration.
                    </DialogDescription>
                </DialogHeader>

                {isLoading ? (
                    <div className="space-y-6 py-4">
                        <div className="space-y-2">
                            <Skeleton className="h-7 w-1/3 bg-emerald-900/20" />
                            <Skeleton className="h-4 w-2/3 bg-emerald-900/20" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Skeleton className="h-20 bg-emerald-900/20 rounded-2xl" />
                            <Skeleton className="h-20 bg-emerald-900/20 rounded-2xl" />
                            <Skeleton className="h-20 bg-emerald-900/20 rounded-2xl" />
                            <Skeleton className="h-20 bg-emerald-900/20 rounded-2xl" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-6 w-1/4 bg-emerald-900/20" />
                            <Skeleton className="h-12 bg-emerald-900/20 rounded-2xl" />
                        </div>
                    </div>
                ) : isError ? (
                    <div className="py-8 text-center text-red-400 bg-red-950/20 border border-red-900/50 rounded-2xl">
                        Failed to fetch tournament details. Please try again.
                    </div>
                ) : !tournament ? (
                    <div className="py-8 text-center text-zinc-400">
                        No tournament details found.
                    </div>
                ) : (
                    <div className="space-y-6 py-4 max-h-[75vh] overflow-y-auto pr-1">
                        {/* Tournament Name Header Block */}
                        <div className="bg-emerald-900/20 border border-emerald-800/40 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">Tournament Name</span>
                                <h3 className="text-2xl font-bold text-white mt-1 leading-snug">{tournament.name}</h3>
                            </div>
                            <div className="flex flex-col items-start md:items-end gap-1">
                                <span className="text-xs text-zinc-400 font-medium">Status</span>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${!tournament.isDeleted
                                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                            : "bg-zinc-500/20 text-zinc-300 border border-zinc-500/30"
                                        }`}
                                >
                                    <span className={`size-1.5 rounded-full ${!tournament.isDeleted ? "bg-emerald-400" : "bg-zinc-400"}`} />
                                    {!tournament.isDeleted ? "Active" : "Inactive"}
                                </span>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Tournament ID */}
                            <div className="bg-emerald-900/10 border border-emerald-900/30 rounded-2xl p-4 flex flex-col justify-between hover:bg-emerald-900/20 transition duration-200">
                                <span className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium mb-1">
                                    <Tag className="size-3.5 text-emerald-400" />
                                    Tournament ID
                                </span>
                                <div className="flex items-center justify-between gap-2 mt-2">
                                    <span className="font-mono text-sm text-zinc-200 break-all select-all">
                                        {tournament._id}
                                    </span>
                                    <button
                                        onClick={() => handleCopy(tournament._id, "id")}
                                        className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-emerald-800/40 transition duration-150 flex-shrink-0"
                                        title="Copy Tournament ID"
                                    >
                                        {copiedField === "id" ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Creator / Owner ID */}
                            <div className="bg-emerald-900/10 border border-emerald-900/30 rounded-2xl p-4 flex flex-col justify-between hover:bg-emerald-900/20 transition duration-200">
                                <span className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium mb-1">
                                    <User className="size-3.5 text-emerald-400" />
                                    Creator / User ID
                                </span>
                                <div className="flex items-center justify-between gap-2 mt-2">
                                    <span className="font-mono text-sm text-zinc-200 break-all select-all">
                                        {tournament.userId}
                                    </span>
                                    <button
                                        onClick={() => handleCopy(tournament.userId, "creator")}
                                        className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-emerald-800/40 transition duration-150 flex-shrink-0"
                                        title="Copy Creator ID"
                                    >
                                        {copiedField === "creator" ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Start Date */}
                            <div className="bg-emerald-900/10 border border-emerald-900/30 rounded-2xl p-4 flex items-center gap-3.5 hover:bg-emerald-900/20 transition duration-200">
                                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                                    <Calendar className="size-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-zinc-400 font-medium">Start Date</span>
                                    <span className="text-sm font-semibold text-white mt-0.5">
                                        {formatShortDate(tournament.startDate)}
                                    </span>
                                </div>
                            </div>

                            {/* End Date */}
                            <div className="bg-emerald-900/10 border border-emerald-900/30 rounded-2xl p-4 flex items-center gap-3.5 hover:bg-emerald-900/20 transition duration-200">
                                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                                    <Calendar className="size-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-zinc-400 font-medium">End Date</span>
                                    <span className="text-sm font-semibold text-white mt-0.5">
                                        {formatShortDate(tournament.endDate)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Friend List (Participants) Section */}
                        <div className="border border-emerald-900/30 bg-emerald-950/40 rounded-2xl p-4 space-y-3">
                            <h4 className="flex items-center gap-2 text-sm font-bold text-white border-b border-emerald-900/30 pb-2">
                                <Users className="size-4.5 text-emerald-400" />
                                Participants / Friend List ({tournament.friendList?.length || 0})
                            </h4>

                            {!tournament.friendList || tournament.friendList.length === 0 ? (
                                <p className="text-xs text-zinc-500 italic py-2">
                                    No participants enrolled in this tournament.
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-2 pt-1 max-h-40 overflow-y-auto">
                                    {tournament.friendList.map((friendId: string, idx: number) => (
                                        <div
                                            key={friendId}
                                            className="group flex items-center gap-1.5 bg-emerald-900/20 hover:bg-emerald-900/40 border border-emerald-800/40 px-3 py-1.5 rounded-xl transition duration-150"
                                        >
                                            <span className="size-1.5 rounded-full bg-emerald-500" />
                                            <span className="font-mono text-xs text-zinc-300 select-all">
                                                {friendId}
                                            </span>
                                            <button
                                                onClick={() => handleCopy(friendId, `friend-${idx}`)}
                                                className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-zinc-400 hover:text-white transition duration-150"
                                                title="Copy Friend ID"
                                            >
                                                {copiedField === `friend-${idx}` ? (
                                                    <Check className="size-3 text-emerald-400" />
                                                ) : (
                                                    <Copy className="size-3" />
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
