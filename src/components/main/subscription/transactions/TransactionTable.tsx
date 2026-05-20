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
import { Card } from "@/components/ui/card"
import PageLimit from "@/components/common/pagelimit/PageLimit"
import type { PaginationData } from "@/components/common/pagelimit/PageLimit"
import { cn } from "@/lib/utils"

type TransactionTableProps = {
  transactions?: any[]
  meta?: any
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium capitalize",
        status === "paid" && "bg-emerald-500/90 text-white",
        status === "pending" && "bg-amber-500/80 text-white",
        status === "failed" && "bg-red-500/80 text-white"
      )}
    >
      {status}
    </span>
  )
}

export default function TransactionTable({ transactions = [], meta }: TransactionTableProps) {
  const [pagination, setPagination] = useState<PaginationData>({
    page: 1,
    pageSize: 10,
    totalCount: 0,
  })

  React.useEffect(() => {
    if (meta) {
      setPagination(prev => ({
        ...prev,
        totalCount: meta.total,
        page: meta.page,
        pageSize: meta.limit
      }))
    }
  }, [meta])

  return (
    <Card className="overflow-hidden rounded-3xl border border-emerald-900/50 bg-emerald-950/30 shadow-none">
      <Table>
        <TableHeader>
          <TableRow className="border-emerald-800/50 bg-emerald-900/40 hover:bg-emerald-900/40">
            <TableHead className="text-zinc-300 font-medium">
              Transaction ID
            </TableHead>
            <TableHead className="text-zinc-300 font-medium">User</TableHead>
            <TableHead className="text-zinc-300 font-medium">Method</TableHead>
            <TableHead className="text-zinc-300 font-medium text-right">
              Amount
            </TableHead>
            <TableHead className="text-zinc-300 font-medium">Status</TableHead>
            <TableHead className="text-zinc-300 font-medium">
              Date
            </TableHead>
            <TableHead className="text-zinc-300 font-medium">
              Refunded
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((txn, index) => (
            <TableRow
              key={txn._id}
              className={cn(
                "border-emerald-800/30",
                index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                "hover:bg-emerald-900/30"
              )}
            >
              <TableCell className="font-mono text-sm text-zinc-200">
                {txn.transactionId}
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium text-white">{txn.userId?.fullName}</span>
                  <span className="text-xs text-zinc-400">{txn.userId?.email}</span>
                </div>
              </TableCell>
              <TableCell className="text-zinc-300 capitalize">{txn.method}</TableCell>
              <TableCell className="text-right text-zinc-200 font-medium">
                ${txn.amount}
              </TableCell>
              <TableCell>
                <StatusBadge status={txn.status} />
              </TableCell>
              <TableCell className="text-zinc-300">
                {new Date(txn.transactionDate).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-zinc-300">
                {txn.isRefund ? "Yes" : "No"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-800/50 bg-emerald-900/20 px-4 py-3">
        <PageLimit
          pagination={pagination}
          onPaginationChange={setPagination}
          itemLabel="transactions"
        />
      </div>
    </Card>
  )
}
