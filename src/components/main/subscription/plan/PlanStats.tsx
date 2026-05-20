"use client"

import { Card, CardContent } from "@/components/ui/card"

type PlanStatsProps = {
    activePlans: number
    subscribers: number
    revenue: number
}

export default function PlanStats({ activePlans, subscribers, revenue }: PlanStatsProps) {
    const stats = [
        { label: "Total Active Plans", value: activePlans.toString() },
        { label: "Total Subscribers", value: subscribers.toLocaleString() },
        { label: "Monthly Revenue", value: `$${revenue.toLocaleString()}` },
    ]

    return (
        <div className="flex flex-col gap-4 h-full">
            {stats.map((item) => (
                <Card
                    key={item.label}
                    className="rounded-2xl  h-full  bg-card border-2 px-5 py-4 shadow-none"
                >
                    <CardContent className="p-0">
                        <p className="text-sm font-medium text-zinc-400">{item.label}</p>
                        <p className="mt-1 text-2xl font-bold tracking-tight text-white">
                            {item.value}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
