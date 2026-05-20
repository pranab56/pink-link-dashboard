"use client"

import React, { useState, useEffect } from "react"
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
import Link from "next/link"
import { Eye, Ban } from "lucide-react"
import { cn } from "@/lib/utils"
import { useGetAllUserQuery, useBlockUserMutation } from "@/features/users/usersApi"

import { Skeleton } from "@/components/ui/skeleton"
import toast from "react-hot-toast"

type UsersTableProps = {
    search: string
    subscription: string
    status: string
}

export default function UsersTable({ search, subscription, status }: UsersTableProps) {
    const [pagination, setPagination] = useState<PaginationData>({
        page: 1,
        pageSize: 10,
        totalCount: 0,
    })

    const { data: usersData, isLoading, isError } = useGetAllUserQuery({
        page: pagination.page,
        limit: pagination.pageSize,
        searchTerm: search,
        subscription: subscription === "All Subscriptions" ? undefined : subscription,
        isActive: status === "All Status" ? undefined : status === "Active",
    })

    const [blockUser] = useBlockUserMutation()

    const handleBlock = async (id: string) => {
        try {
            const res = await blockUser(id).unwrap()
            if (res.success) {
                toast.success(res.message || "User status updated successfully")
            }
        } catch (error: any) {
            toast.error(error?.data?.message || "Failed to update user status")
        }
    }

    const users = usersData?.data || []
    const meta = usersData?.meta

    // Update total count when meta changes
    React.useEffect(() => {
        if (meta) {
            setPagination(prev => ({
                ...prev,
                totalCount: meta.total
            }))
        }
    }, [meta])

    if (isLoading) {
        return (
            <Card className="overflow-hidden rounded-3xl border bg-card shadow-none py-4 px-6 space-y-4">
                {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full bg-emerald-900/10" />
                ))}
            </Card>
        )
    }

    if (isError) {
        return (
            <Card className="p-8 text-center text-red-400 bg-red-950/20 border-red-900/50">
                Failed to load users. Please try again later.
            </Card>
        )
    }

    return (
        <Card className="overflow-hidden rounded-3xl border bg-card shadow-none py-0">
            <Table>
                <TableHeader>
                    <TableRow className=" ">
                        <TableHead className="text-zinc-300 font-medium">User ID</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Name</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Email</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-right">Handicap</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Role</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-right">Points</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Join Date</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Status</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-center">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user: any, index: number) => (
                        <TableRow
                            key={user._id}
                            className={cn(
                                "border-emerald-800/30 transition-colors",
                                index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                                "hover:bg-emerald-900/30"
                            )}
                        >
                            <TableCell className="text-zinc-200 font-mono text-sm">{user._id.slice(-8).toUpperCase()}</TableCell>
                            <TableCell className="text-zinc-200">{user.fullName}</TableCell>
                            <TableCell className="text-zinc-300">{user.email}</TableCell>
                            <TableCell className="text-right text-zinc-200">{user.handicap || "N/A"}</TableCell>
                            <TableCell>
                                <span className="capitalize text-zinc-400 text-xs px-2 py-1 rounded bg-zinc-800/50">
                                    {user.role.replace("_", " ")}
                                </span>
                            </TableCell>
                            <TableCell className="text-right text-zinc-200">{user.pointCount}</TableCell>
                            <TableCell className="text-zinc-300">
                                {new Date(user.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                                <span className={cn(
                                    "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                                    user.isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                                )}>
                                    {user.isActive ? "Active" : "Blocked"}
                                </span>
                            </TableCell>
                            <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-emerald-800/40"
                                        aria-label="View user"
                                        asChild
                                    >
                                        <Link href={`/dashboard/users/${user._id}`}>
                                            <Eye className="size-4" />
                                        </Link>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className={cn(
                                            "h-8 w-8 transition-colors",
                                            user.isActive
                                                ? "text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                                                : "text-red-400 hover:text-emerald-400 hover:bg-emerald-500/10"
                                        )}
                                        aria-label={user.isActive ? "Block user" : "Unblock user"}
                                        onClick={() => handleBlock(user._id)}
                                    >
                                        <Ban className="size-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-800/50 bg-emerald-900/20 px-4 py-3">
                <PageLimit
                    pagination={pagination}
                    onPaginationChange={setPagination}
                    itemLabel="users"
                />
            </div>
        </Card>
    )
}
