"use client"

import React, { useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export type PlanFeature = {
  id: string
  name: string
  value?: number | null
  enabled: boolean
}

const DURATION_OPTIONS = ["free", "month", "year"] as const
const PLATFORM_OPTIONS = ["apple", "google", "stripe"] as const

// Map UI feature names to API limit keys
const LIMIT_KEYS: Record<string, string> = {
  "Video Upload Limit": "videoUploadLimit",
  "Image Post Limit": "imagePostLimit",
  "Video Duration Limit": "videoDurationLimit",
  "Post Limit": "postLimit",
  "Can Use Ads": "canUseAds",
  "Can Use Analytics": "canUseAnalytics",
}

const INITIAL_LIMITS = [
  { name: "Post Limit", value: 100, type: "number" },
  { name: "Image Post Limit", value: 100, type: "number" },
  { name: "Video Upload Limit", value: 50, type: "number" },
  { name: "Video Duration Limit", value: 60, type: "number" },
  { name: "Can Use Ads", enabled: true, type: "boolean" },
  { name: "Can Use Analytics", enabled: true, type: "boolean" },
]

interface AddPlanSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit?: (data: any) => void
}

export default function AddPlanSheet({
  open,
  onOpenChange,
  onSubmit,
}: AddPlanSheetProps) {
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [duration, setDuration] = useState("month")
  const [platform, setPlatform] = useState("apple")
  const [productId, setProductId] = useState("")
  const [limits, setLimits] = useState<any[]>(() =>
    INITIAL_LIMITS.map((l) => ({ ...l }))
  )

  const resetForm = () => {
    setTitle("")
    setPrice("")
    setDuration("month")
    setPlatform("apple")
    setProductId("")
    setLimits(INITIAL_LIMITS.map((l) => ({ ...l })))
  }

  const handleOpenChange = (next: boolean) => {
    if (!next) resetForm()
    onOpenChange(next)
  }

  const updateLimitValue = (name: string, value: number) => {
    setLimits((prev) =>
      prev.map((l) => (l.name === name ? { ...l, value } : l))
    )
  }

  const toggleLimit = (name: string) => {
    setLimits((prev) =>
      prev.map((l) => (l.name === name ? { ...l, enabled: !l.enabled } : l))
    )
  }

  const handleSubmit = () => {
    const limitsBody: any = {}
    limits.forEach(l => {
      const key = LIMIT_KEYS[l.name]
      if (key) {
        limitsBody[key] = l.type === "number" ? l.value : l.enabled
      }
    })

    const body = {
      title,
      price: parseFloat(price) || 0,
      duration,
      limits: limitsBody,
      platform,
      productId
    }
    
    onSubmit?.(body)
    handleOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-md border-l border-emerald-900/50 bg-emerald-950/95 text-zinc-100 overflow-y-auto"
      >
        <SheetHeader className="border-b border-emerald-800/40 pb-4">
          <SheetTitle className="text-xl font-bold text-white">
            Add New Subscription Plan
          </SheetTitle>
          <SheetDescription className="text-zinc-400">
            Add a new subscription plan to the platform
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-zinc-300">
                Plan Title
              </Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Premium"
                className="border-emerald-800/60 bg-emerald-900/40 text-white placeholder:text-zinc-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-zinc-300">
                Price ($)
              </Label>
              <Input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., 1.99"
                type="number"
                step="0.01"
                className="border-emerald-800/60 bg-emerald-900/40 text-white placeholder:text-zinc-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-zinc-300">
                Duration
              </Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="w-full border-emerald-800/60 bg-emerald-900/40 text-white capitalize [&_svg]:text-zinc-400">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-emerald-800/60 bg-emerald-950">
                  {DURATION_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt}
                      value={opt}
                      className="text-zinc-200 capitalize focus:bg-emerald-800/50 focus:text-zinc-100"
                    >
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-zinc-300">
                Platform
              </Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger className="w-full border-emerald-800/60 bg-emerald-900/40 text-white capitalize [&_svg]:text-zinc-400">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-emerald-800/60 bg-emerald-950">
                  {PLATFORM_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt}
                      value={opt}
                      className="text-zinc-200 capitalize focus:bg-emerald-800/50 focus:text-zinc-100"
                    >
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-zinc-300">
              Product ID
            </Label>
            <Input
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              placeholder="Enter platform product ID"
              className="border-emerald-800/60 bg-emerald-900/40 text-white placeholder:text-zinc-500"
            />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-zinc-300">
              Plan Limits & Features
            </p>
            <ul className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
              {limits.map((l) => (
                <li
                  key={l.name}
                  className="flex items-center gap-2 rounded-lg border border-emerald-800/40 bg-emerald-900/20 p-3"
                >
                  <span className="text-sm text-zinc-200 min-w-0 flex-1">
                    {l.name}
                  </span>
                  {l.type === "number" ? (
                    <Input
                      type="number"
                      min={0}
                      value={l.value}
                      onChange={(e) => {
                        const v = e.target.value
                        updateLimitValue(
                          l.name,
                          v === "" ? 0 : parseInt(v, 10) || 0
                        )
                      }}
                      className="h-9 w-20 border-emerald-800/60 bg-emerald-900/40 text-white text-sm shrink-0"
                    />
                  ) : (
                    <Checkbox
                      checked={l.enabled}
                      onCheckedChange={() => toggleLimit(l.name)}
                      className="border-emerald-600 data-[state=checked]:border-emerald-500 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-white shrink-0"
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <SheetFooter className="border-t border-emerald-800/40 pt-4">
          <Button
            className="w-full sm:w-auto bg-emerald-600 text-white hover:bg-emerald-500"
            onClick={handleSubmit}
          >
            Create Plan
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
