"use client"

import { useState } from "react"
import SmallPageInfo from "@/components/common/smallPageInfo/smallPageInfo"
import { FilterSearch } from "@/components/common/filter"
import TransactionStats from "./TransactionStats"
import RevenueAnalysis from "./RevenueAnalysis"
import TransactionTable from "./TransactionTable"
import { useGetEarningQuery } from "@/features/subscription/transactionsApi"


const statusOptions = ["All Status", "Completed", "Pending", "Failed"]

function TransactionLayout() {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("All Status");
  const { data: earningData } = useGetEarningQuery(undefined);

  const transactions = earningData?.data?.result?.result || [];

  const filteredTransactions = transactions.filter((txn: any) => {
    const matchesSearch = 
      txn.transactionId?.toLowerCase().includes(search.toLowerCase()) ||
      txn.userId?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      txn.userId?.email?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = 
      status === "All Status" || 
      (status === "Completed" && txn.status === "paid") ||
      txn.status?.toLowerCase() === status.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <SmallPageInfo
        title="Transactions"
        description="Monitor all payment transactions and billing history"
      />
      <TransactionStats 
        totalTransaction={earningData?.data?.result?.totalTransaction} 
        totalAmount={earningData?.data?.result?.totalAmount} 
      />
      <RevenueAnalysis 
        data={earningData?.data?.result?.revenueByMonth} 
      />

      <FilterSearch
        search={{
          placeholder: "Search by transaction ID, user, or email...",
          value: search,
          onChange: setSearch,
        }}
        selects={[
          {
            placeholder: "All Status",
            options: statusOptions,
            value: status,
            onValueChange: setStatus,
            width: "md",
          },
        ]}
        className="rounded-2xl border-emerald-900/60 bg-emerald-950/50"
      />
      <TransactionTable 
        transactions={filteredTransactions}
        meta={earningData?.data?.meta}
      />
    </div>
  )
}

export default TransactionLayout
