"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Bell,
    Check,
    CheckCheck,
    Clock,
    Info,
    AlertTriangle,
    CheckCircle2,
    AlertCircle,
    User,
} from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import {
    useGetNotificationAllQuery,
    useReadNotificationMutation,
    useReadAllNotificationMutation,
} from "@/features/notification/notificationApi";
import { baseURL } from "@/utils/BaseURL";

// Formatter for relative time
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
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } catch {
        return "";
    }
}

// Map types to styles and icons
const getNotificationTypeConfig = (type: string) => {
    switch (type?.toLowerCase()) {
        case "success":
            return {
                icon: CheckCircle2,
                colorClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                badgeClass: "bg-emerald-500/20 text-emerald-300",
            };
        case "warning":
            return {
                icon: AlertTriangle,
                colorClass: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                badgeClass: "bg-amber-500/20 text-amber-300",
            };
        case "error":
        case "danger":
            return {
                icon: AlertCircle,
                colorClass: "text-red-400 bg-red-500/10 border-red-500/20",
                badgeClass: "bg-red-500/20 text-red-300",
            };
        default:
            return {
                icon: Info,
                colorClass: "text-sky-400 bg-sky-500/10 border-sky-500/20",
                badgeClass: "bg-sky-500/20 text-sky-300",
            };
    }
};

export default function NotificationsPage() {
    const { data: response, isLoading, isError } = useGetNotificationAllQuery({});
    const [readNotification, { isLoading: isReading }] = useReadNotificationMutation();
    const [readAllNotification, { isLoading: isReadingAll }] = useReadAllNotificationMutation();

    const [activeTab, setActiveTab] = useState<"all" | "unread" | "read">("all");

    const notifications = response?.data || [];

    // Filter notifications based on tab
    const filteredNotifications = notifications.filter((notif: any) => {
        if (activeTab === "unread") return !notif.isRead;
        if (activeTab === "read") return notif.isRead;
        return true;
    });

    const unreadCount = notifications.filter((n: any) => !n.isRead).length;

    const handleMarkAsRead = async (id: string) => {
        try {
            await readNotification({ notificationId: id }).unwrap();
            toast.success("Notification marked as read");
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to mark notification as read");
        }
    };

    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0) return;
        try {
            await readAllNotification({}).unwrap();
            toast.success("All notifications marked as read");
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to mark all as read");
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6 py-6 px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48 bg-emerald-900/10 rounded-xl" />
                    <Skeleton className="h-10 w-36 bg-emerald-900/10 rounded-xl" />
                </div>
                <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-20 w-full bg-emerald-900/10 rounded-2xl" />
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="py-12 text-center text-red-400 font-medium bg-red-950/10 border border-red-900/50 rounded-2xl">
                Failed to load notifications. Please try reloading the page.
            </div>
        );
    }

    return (
        <div className="w-full py-6 pb-12 space-y-6">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                        <Bell className="size-7 text-emerald-400 animate-pulse" />
                        Notifications
                        {unreadCount > 0 && (
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                {unreadCount} new
                            </span>
                        )}
                    </h1>
                    <p className="text-zinc-400 text-sm mt-1">
                        Stay updated with real-time activities and system events.
                    </p>
                </div>

                <Button
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0 || isReadingAll}
                    variant="outline"
                    className="border-emerald-800/60 bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-300 hover:text-white rounded-xl flex items-center gap-2 self-start sm:self-center font-medium disabled:opacity-40 disabled:hover:bg-emerald-950/30 disabled:hover:text-emerald-300 transition-all duration-300"
                >
                    <CheckCheck className="size-4" />
                    Mark all read
                </Button>
            </div>

            {/* Main Content Card */}
            <Card className="border-2 border-emerald-900/50 bg-emerald-950/40 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
                {/* Tabs bar */}
                <div className="border-b border-emerald-900/50 bg-emerald-950/60 px-6 py-3 flex gap-2">
                    {(["all", "unread", "read"] as const).map((tab) => {
                        const count =
                            tab === "all"
                                ? notifications.length
                                : tab === "unread"
                                    ? unreadCount
                                    : notifications.length - unreadCount;

                        return (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "px-4 py-1.5 rounded-xl text-sm font-semibold transition-all duration-300 relative capitalize flex items-center gap-2",
                                    activeTab === tab
                                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-md"
                                        : "text-zinc-400 hover:text-zinc-200 hover:bg-emerald-900/10 border border-transparent"
                                )}
                            >
                                {tab}
                                <span
                                    className={cn(
                                        "text-xs px-2 py-0.5 rounded-md",
                                        activeTab === tab
                                            ? "bg-emerald-500/30 text-emerald-200"
                                            : "bg-emerald-950/60 text-zinc-500"
                                    )}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <CardContent className="p-0 divide-y divide-emerald-900/30">
                    {filteredNotifications.length > 0 ? (
                        filteredNotifications.map((notif: any) => {
                            const config = getNotificationTypeConfig(notif.type);
                            const IconComponent = config.icon;

                            // Handle Profile Image Normalization
                            const rawProfile = notif.profile || "";
                            const normalizedProfile = rawProfile
                                ? rawProfile.replace(/\\/g, "/").startsWith("http") || rawProfile.replace(/\\/g, "/").startsWith("blob:")
                                    ? rawProfile.replace(/\\/g, "/")
                                    : `${baseURL}/${rawProfile.replace(/\\/g, "/")}`
                                : null;

                            return (
                                <div
                                    key={notif._id}
                                    className={cn(
                                        "p-5 flex items-start gap-4 transition-all duration-300 group hover:bg-emerald-900/10",
                                        notif.isRead
                                            ? "opacity-75"
                                            : "bg-emerald-950/50 border-l-4 border-emerald-500"
                                    )}
                                >
                                    {/* Icon / Avatar */}
                                    <div className="flex-shrink-0 mt-0.5">
                                        {normalizedProfile ? (
                                            <div className="size-10 rounded-full overflow-hidden border border-emerald-800 bg-emerald-950 shadow-inner">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={normalizedProfile}
                                                    alt="Sender Avatar"
                                                    className="size-full object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className={cn("size-10 rounded-xl flex items-center justify-center border shadow-inner", config.colorClass)}>
                                                <IconComponent className="size-5" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Text Content */}
                                    <div className="flex-1 min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                                            <span className="text-zinc-200 text-sm sm:text-base font-medium break-words leading-relaxed">
                                                {notif.message}
                                            </span>

                                            {!notif.isRead && (
                                                <span className="size-2 rounded-full bg-emerald-500 self-center shadow-lg shadow-emerald-500/50 flex-shrink-0 animate-pulse" />
                                            )}
                                        </div>

                                        <div className="flex items-center gap-4 text-xs text-zinc-500">
                                            {notif.role && (
                                                <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider", config.badgeClass)}>
                                                    {notif.role}
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1">
                                                <Clock className="size-3" />
                                                {formatRelativeTime(notif.createdAt)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action - Mark individual as read */}
                                    {!notif.isRead && (
                                        <Button
                                            onClick={() => handleMarkAsRead(notif._id)}
                                            disabled={isReading}
                                            size="icon"
                                            variant="ghost"
                                            className="size-8 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 flex-shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                            title="Mark as read"
                                        >
                                            <Check className="size-4" />
                                        </Button>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        /* Empty State */
                        <div className="py-20 text-center flex flex-col items-center justify-center space-y-4">
                            <div className="size-16 rounded-full bg-emerald-950/80 border border-emerald-900/50 flex items-center justify-center text-emerald-500 shadow-xl shadow-emerald-950/20">
                                <Bell className="size-8 text-emerald-500/60" />
                            </div>
                            <div className="space-y-1.5 max-w-sm px-4">
                                <h3 className="text-zinc-200 font-bold text-lg">No notifications</h3>
                                <p className="text-zinc-500 text-sm">
                                    {activeTab === "all"
                                        ? "You are all caught up! No recent system events or notification updates."
                                        : activeTab === "unread"
                                            ? "Great! You have no unread notifications right now."
                                            : "You haven't read any notifications yet."}
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}