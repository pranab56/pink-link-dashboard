"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
    LifeBuoy,
    Search,
    Mail,
    Clock,
    User,
    ChevronRight,
    CheckCircle,
    HelpCircle,
    ArrowUpRight,
    Inbox,
} from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { useGetAllSupportQuery } from "@/features/support/supportApi";
import { baseURL } from "@/utils/BaseURL";

// Relative date formatter
function formatRelativeTime(dateString: string) {
    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
        return "";
    }
}

export default function SupportPage() {
    const { data: response, isLoading, isError } = useGetAllSupportQuery({});
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "resolved">("all");
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

    const tickets = response?.data || [];

    // Filter tickets
    const filteredTickets = tickets.filter((ticket: any) => {
        const matchesSearch =
            ticket.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.userId?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.userId?.email?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "pending" && !ticket.isAction) ||
            (statusFilter === "resolved" && ticket.isAction);

        return matchesSearch && matchesStatus;
    });

    // Auto-select the first ticket if nothing is selected or if the currently selected one is filtered out
    const activeTicket =
        filteredTickets.find((t: any) => t._id === selectedTicketId) ||
        filteredTickets[0] ||
        null;

    const totalCount = tickets.length;
    const pendingCount = tickets.filter((t: any) => !t.isAction).length;
    const resolvedCount = totalCount - pendingCount;

    const handleReplyEmail = (ticket: any) => {
        if (!ticket?.userId?.email) {
            toast.error("User email is not available");
            return;
        }

        const email = ticket.userId.email;
        const subject = encodeURIComponent(`Support Inquiry: ${ticket.title || "Request"}`);
        const body = encodeURIComponent(
            `Hi ${ticket.userId.fullName || "User"},\n\nRegarding your support request:\n"${ticket.message}"\n\n[Write your response here]\n\nBest regards,\nSupport Team`
        );

        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${subject}&body=${body}`;
        window.open(gmailUrl, "_blank");
        toast.success(`Opening Gmail to reply to ${email}`);
    };

    if (isLoading) {
        return (
            <div className="space-y-6 py-6 px-4 sm:px-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48 bg-emerald-900/10 rounded-xl" />
                    <Skeleton className="h-10 w-36 bg-emerald-900/10 rounded-xl" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-28 bg-emerald-900/10 rounded-2xl md:col-span-1" />
                    <Skeleton className="h-28 bg-emerald-900/10 rounded-2xl md:col-span-1" />
                    <Skeleton className="h-28 bg-emerald-900/10 rounded-2xl md:col-span-1" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Skeleton className="h-[500px] bg-emerald-900/10 rounded-3xl lg:col-span-1" />
                    <Skeleton className="h-[500px] bg-emerald-900/10 rounded-3xl lg:col-span-2" />
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="py-12 text-center text-red-400 font-medium max-w-lg mx-auto bg-red-950/10 border border-red-900/50 rounded-2xl">
                Failed to load support tickets. Please try reloading the page.
            </div>
        );
    }

    return (
        <div className="w-full py-6 pb-12 space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                    <LifeBuoy className="size-7 text-emerald-400" />
                    Support Desk
                </h1>
                <p className="text-zinc-400 text-sm mt-1">
                    Manage and respond to user queries, feedback, and support inquiries.
                </p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="border border-emerald-900/40 bg-emerald-950/30 rounded-2xl p-5 flex items-center justify-between">
                    <div>
                        <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Total Tickets</p>
                        <h3 className="text-2xl font-black text-white mt-1">{totalCount}</h3>
                    </div>
                    <div className="size-10 rounded-xl bg-zinc-800/40 flex items-center justify-center border border-zinc-700/50">
                        <Inbox className="size-5 text-zinc-400" />
                    </div>
                </Card>

                <Card className="border border-emerald-900/40 bg-emerald-950/30 rounded-2xl p-5 flex items-center justify-between">
                    <div>
                        <p className="text-emerald-400/80 text-xs font-semibold uppercase tracking-wider">Pending Reply</p>
                        <h3 className="text-2xl font-black text-emerald-400 mt-1">{pendingCount}</h3>
                    </div>
                    <div className="size-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <HelpCircle className="size-5 text-emerald-400" />
                    </div>
                </Card>

                <Card className="border border-emerald-900/40 bg-emerald-950/30 rounded-2xl p-5 flex items-center justify-between">
                    <div>
                        <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Resolved</p>
                        <h3 className="text-2xl font-black text-zinc-300 mt-1">{resolvedCount}</h3>
                    </div>
                    <div className="size-10 rounded-xl bg-zinc-800/40 flex items-center justify-center border border-zinc-700/50">
                        <CheckCircle className="size-5 text-zinc-500" />
                    </div>
                </Card>
            </div>

            {/* Controls / Filter Bar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                {/* Search Bar */}
                <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-500" />
                    <Input
                        type="text"
                        placeholder="Search by title, message, name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 border-emerald-900/60 bg-emerald-950/40 text-white placeholder:text-zinc-500 focus-visible:ring-emerald-500/30 rounded-xl w-full"
                    />
                </div>

                {/* Status Tabs */}
                <div className="flex bg-emerald-950/60 p-1.5 rounded-xl border border-emerald-900/50 self-end md:self-auto flex-shrink-0">
                    {(["all", "pending", "resolved"] as const).map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setStatusFilter(filter)}
                            className={cn(
                                "px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 capitalize",
                                statusFilter === filter
                                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                                    : "text-zinc-400 hover:text-zinc-200"
                            )}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* Inbox Section */}
            {filteredTickets.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left Sidebar List */}
                    <div className="space-y-3 lg:col-span-1 max-h-[550px] overflow-y-auto pr-1">
                        {filteredTickets.map((ticket: any) => {
                            const isSelected = activeTicket?._id === ticket._id;
                            const isPending = !ticket.isAction;

                            // Handle Avatar normalization
                            const rawProfile = ticket.userId?.profile || "";
                            const normalizedProfile = rawProfile
                                ? rawProfile.replace(/\\/g, "/").startsWith("http")
                                    ? rawProfile.replace(/\\/g, "/")
                                    : `${baseURL}/${rawProfile.replace(/\\/g, "/")}`
                                : null;

                            return (
                                <Card
                                    key={ticket._id}
                                    onClick={() => setSelectedTicketId(ticket._id)}
                                    className={cn(
                                        "cursor-pointer border transition-all duration-300 rounded-2xl overflow-hidden hover:bg-emerald-900/10",
                                        isSelected
                                            ? "border-emerald-500 bg-emerald-950/60 shadow-lg shadow-emerald-950/30"
                                            : "border-emerald-900/30 bg-emerald-950/20",
                                        !isSelected && isPending && "border-emerald-800/40"
                                    )}
                                >
                                    <CardContent className="p-4 space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            {/* User display */}
                                            <div className="flex items-center gap-2">
                                                {normalizedProfile ? (
                                                    <div className="size-6 rounded-full overflow-hidden border border-emerald-800 bg-emerald-950">
                                                        <img
                                                            src={normalizedProfile}
                                                            alt="User Avatar"
                                                            className="size-full object-cover"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="size-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                                                        <User className="size-3.5 text-zinc-400" />
                                                    </div>
                                                )}
                                                <span className="text-zinc-200 text-xs font-bold truncate max-w-[100px]">
                                                    {ticket.userId?.fullName || "Guest User"}
                                                </span>
                                            </div>

                                            {/* Status Dot */}
                                            <span
                                                className={cn(
                                                    "px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider",
                                                    isPending
                                                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse"
                                                        : "bg-zinc-800 text-zinc-500 border border-zinc-700/30"
                                                )}
                                            >
                                                {isPending ? "Pending" : "Resolved"}
                                            </span>
                                        </div>

                                        <div className="space-y-1">
                                            <h4 className="text-white text-sm font-bold truncate leading-snug">
                                                {ticket.title || "No Subject"}
                                            </h4>
                                            <p className="text-zinc-400 text-xs line-clamp-2 leading-relaxed">
                                                {ticket.message}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-emerald-900/10">
                                            <span className="flex items-center gap-1 font-medium">
                                                <Clock className="size-3" />
                                                {formatRelativeTime(ticket.createdAt)}
                                            </span>
                                            <ChevronRight className="size-3.5 text-zinc-600" />
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Right Details Panel */}
                    <div className="lg:col-span-2">
                        {activeTicket ? (
                            <Card className="border-2 border-emerald-900/50 bg-emerald-950/40 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
                                <CardContent className="p-6 sm:p-8 space-y-6">
                                    {/* Sender Details Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-emerald-900/30">
                                        <div className="flex items-center gap-4">
                                            {activeTicket.userId?.profile ? (
                                                <div className="size-12 rounded-full overflow-hidden border-2 border-emerald-800 bg-emerald-950 shadow-md">
                                                    <img
                                                        src={
                                                            activeTicket.userId.profile.replace(/\\/g, "/").startsWith("http")
                                                                ? activeTicket.userId.profile.replace(/\\/g, "/")
                                                                : `${baseURL}/${activeTicket.userId.profile.replace(/\\/g, "/")}`
                                                        }
                                                        alt="Sender Avatar"
                                                        className="size-full object-cover"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="size-12 rounded-full bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center shadow-md">
                                                    <User className="size-6 text-zinc-400" />
                                                </div>
                                            )}

                                            <div>
                                                <h3 className="text-white font-bold text-base sm:text-lg flex items-center gap-2">
                                                    {activeTicket.userId?.fullName || "Guest User"}
                                                    {activeTicket.userId?.role && (
                                                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                                            {activeTicket.userId.role}
                                                        </span>
                                                    )}
                                                </h3>
                                                <p className="text-zinc-400 text-xs sm:text-sm mt-0.5 flex items-center gap-1.5">
                                                    <Mail className="size-3.5 text-zinc-500" />
                                                    {activeTicket.userId?.email || "No Email Provided"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-left sm:text-right space-y-1.5">
                                            <span className="flex items-center sm:justify-end gap-1.5 text-xs text-zinc-500">
                                                <Clock className="size-3.5" />
                                                {new Date(activeTicket.createdAt).toLocaleString("en-US", {
                                                    dateStyle: "medium",
                                                    timeStyle: "short",
                                                })}
                                            </span>

                                            <div className="flex sm:justify-end">
                                                <span
                                                    className={cn(
                                                        "px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border",
                                                        !activeTicket.isAction
                                                            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                                            : "bg-zinc-800 text-zinc-400 border-zinc-700/50"
                                                    )}
                                                >
                                                    {!activeTicket.isAction ? "Pending Answer" : "Resolved"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Inquiry Message */}
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                                                SUBJECT / TITLE
                                            </span>
                                            <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                                                {activeTicket.title || "No Subject"}
                                            </h2>
                                        </div>

                                        <div className="space-y-2 bg-emerald-950/60 border border-emerald-900/30 rounded-2xl p-5 sm:p-6 shadow-inner">
                                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
                                                USER MESSAGE
                                            </span>
                                            <p className="text-zinc-200 text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                                                {activeTicket.message}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Reply Button */}
                                    <div className="pt-6 border-t border-emerald-900/30 flex justify-end">
                                        <Button
                                            onClick={() => handleReplyEmail(activeTicket)}
                                            className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center gap-2"
                                        >
                                            <Mail className="size-4" />
                                            Reply to User Email
                                            <ArrowUpRight className="size-4 opacity-75" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ) : null}
                    </div>
                </div>
            ) : (
                /* Filtered Empty State */
                <Card className="border border-emerald-900/40 bg-emerald-950/20 rounded-3xl py-20 text-center flex flex-col items-center justify-center space-y-4">
                    <div className="size-16 rounded-full bg-emerald-950/80 border border-emerald-900/50 flex items-center justify-center text-emerald-500 shadow-xl shadow-emerald-950/20">
                        <LifeBuoy className="size-8 text-emerald-500/60" />
                    </div>
                    <div className="space-y-1.5 max-w-sm px-4">
                        <h3 className="text-zinc-200 font-bold text-lg">No support tickets found</h3>
                        <p className="text-zinc-500 text-sm">
                            {statusFilter === "all"
                                ? "There are currently no support inquiries submitted by users."
                                : statusFilter === "pending"
                                    ? "Great! There are no pending inquiries requiring your attention."
                                    : "You haven't resolved or replied to any inquiries yet."}
                        </p>
                    </div>
                </Card>
            )}
        </div>
    );
}