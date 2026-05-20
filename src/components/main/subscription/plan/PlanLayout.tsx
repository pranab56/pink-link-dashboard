"use client"

import { useState } from "react"
import SmallPageInfo from "@/components/common/smallPageInfo/smallPageInfo"
import MontlyRevenuePlan from "./MontlyRevenuePlan"
import PlanStats from "./PlanStats"
import PlansTable from "./PlansTable"
import AddPlanSheet from "./AddPlanSheet"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

import { useGetAllPlansQuery, useCreatePlanMutation } from "@/features/subscription/planApi"
import { toast } from "react-hot-toast"
import { Skeleton } from "@/components/ui/skeleton"

export default function PlanLayout() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const { data: plansData, isLoading, isError } = useGetAllPlansQuery(undefined)
  const [createPlan] = useCreatePlanMutation()

  const handleSubmit = async (data: any) => {
    try {
      const res = await createPlan(data).unwrap()
      if (res.success) {
        toast.success(res.message || "Plan created successfully")
        setSheetOpen(false)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to create plan")
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-48 bg-emerald-900/10" />
          <Skeleton className="h-10 w-32 bg-emerald-900/10" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="col-span-3">
            <Skeleton className="h-[320px] bg-emerald-900/10" />
          </div>
          <div className="col-span-1">
            <Skeleton className="h-full bg-emerald-900/10" />
          </div>
        </div>
        <Skeleton className="h-64 bg-emerald-900/10" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-8 text-center text-red-400 bg-red-950/20 border-red-900/50 rounded-3xl">
        Failed to load subscription plans. Please try again later.
      </div>
    )
  }

  const result = plansData?.data?.result || []
  const finalResult = plansData?.data?.finalResult || []
  const totalActivePlan = plansData?.data?.totalActivePlan || 0
  const totalSubscriber = plansData?.data?.totalSubscriber || 0
  const totalRevenue = plansData?.data?.totalRevenue || 0

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <SmallPageInfo
          title="Subscription Plans"
          description="Manage and monitor all subscription plans"
        />
        <Button
          variant="outline"
          className="bg-[#1b4d3c] text-white hover:bg-[#1b4d3c]/90 hover:text-white gap-2"
          onClick={() => setSheetOpen(true)}
        >
          <Plus className="w-4 h-4" />
          Add Plan
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="col-span-3">
          <MontlyRevenuePlan data={finalResult} />
        </div>
        <div className="col-span-1">
          <PlanStats 
            activePlans={totalActivePlan} 
            subscribers={totalSubscriber} 
            revenue={totalRevenue} 
          />
        </div>
      </div>
      <PlansTable plans={result} />
      <AddPlanSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
