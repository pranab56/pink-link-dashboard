"use client"

import BackButton from "@/components/common/backbutton/BackButton"
import { Button } from "@/components/ui/button"

type UserDetailsHeaderProps = {
  onSuspend?: () => void
  isActive?: boolean
}

export default function UserDetailsHeader({ onSuspend, isActive }: UserDetailsHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <BackButton href="/dashboard/users" label="Back to Users" />
      <Button
        variant="outline"
        className={cn(
          "rounded-lg",
          isActive 
            ? "bg-red-500/10 hover:bg-red-500/20 text-red-500 border-red-500" 
            : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border-emerald-500"
        )}
        onClick={onSuspend}
      >
        {isActive ? "Suspend Account" : "Activate Account"}
      </Button>
    </div>
  )
}

import { cn } from "@/lib/utils"
