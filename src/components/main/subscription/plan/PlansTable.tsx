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
import { Switch } from "@/components/ui/switch"
import PageLimit from "@/components/common/pagelimit/PageLimit"
import type { PaginationData } from "@/components/common/pagelimit/PageLimit"
import { Pencil } from "lucide-react"
import { cn } from "@/lib/utils"

import { useUpdatePlanMutation, useDeletePlanMutation } from "@/features/subscription/planApi"
import { toast } from "react-hot-toast"
import { Trash2 } from "lucide-react"

type PlansTableProps = {
    plans?: any[]
}

export default function PlansTable({ plans = [] }: PlansTableProps) {
    const [pagination, setPagination] = useState<PaginationData>({
        page: 1,
        pageSize: 10,
        totalCount: plans.length,
    })

    const [updatePlan] = useUpdatePlanMutation()
    const [deletePlan] = useDeletePlanMutation()

    const togglePlan = async (id: string, currentActive: boolean) => {
        try {
            await updatePlan({ id, data: { isActive: !currentActive } }).unwrap()
            toast.success("Plan status updated")
        } catch (error: any) {
            toast.error("Failed to update status")
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this plan?")) return
        try {
            await deletePlan(id).unwrap()
            toast.success("Plan deleted")
        } catch (error: any) {
            toast.error("Failed to delete plan")
        }
    }

    return (
        <Card className="overflow-hidden rounded-3xl border border-emerald-900/50 bg-emerald-950/30 shadow-none py-0">
            <Table>
                <TableHeader>
                    <TableRow className="border-emerald-800/50 bg-emerald-900/40 hover:bg-emerald-900/40">
                        <TableHead className="text-zinc-300 font-medium">Plan ID</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Name</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Duration</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Price</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Platform</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-right">
                            Post Limit
                        </TableHead>
                        <TableHead className="text-zinc-300 font-medium">Status</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-center">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {plans.map((plan, index) => (
                        <TableRow
                            key={plan._id}
                            className={cn(
                                "border-emerald-800/30",
                                index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                                "hover:bg-emerald-900/30"
                            )}
                        >
                            <TableCell className="font-mono text-xs text-zinc-400">
                                {plan._id.slice(-8).toUpperCase()}
                            </TableCell>
                            <TableCell className="font-semibold text-white capitalize">
                                {plan.title.replace(/_/g, " ")}
                            </TableCell>
                            <TableCell className="text-zinc-300 capitalize">{plan.duration}</TableCell>
                            <TableCell className="text-zinc-200">${plan.price}</TableCell>
                            <TableCell className="text-zinc-400 capitalize">
                                {plan.platform}
                            </TableCell>
                            <TableCell className="text-right text-zinc-200">
                                {plan.limits?.postLimit || 0}
                            </TableCell>
                            <TableCell>
                                <Switch
                                    checked={plan.isActive}
                                    onCheckedChange={() => togglePlan(plan._id, plan.isActive)}
                                    className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-zinc-600"
                                />
                            </TableCell>
                            <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-emerald-800/40"
                                        aria-label="Edit plan"
                                    >
                                        <Pencil className="size-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                                        onClick={() => handleDelete(plan._id)}
                                        aria-label="Delete plan"
                                    >
                                        <Trash2 className="size-4" />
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
                    itemLabel="plans"
                />
            </div>
        </Card>
    )
}
