


import {
    Users,
    UserCheck,
    CreditCard,
    Trophy,
    DollarSign,
    type LucideIcon,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

type StatItem = {
    title: string
    value: string | number
    icon: LucideIcon
}

type StatsProps = {
    data?: {
        totalUser: number
        activeUsers: number
        proSubscriptionUsers: number
        totalRatedCourse: number
        totalRevenue: number
    }
}

function Stats({ data }: StatsProps) {
    const items: StatItem[] = [
        { title: "Total Users", value: data?.totalUser || 0, icon: Users },
        { title: "Active Users", value: data?.activeUsers || 0, icon: UserCheck },
        { title: "Pro Subscribers", value: data?.proSubscriptionUsers || 0, icon: CreditCard },
        { title: "Total Rated Courses", value: data?.totalRatedCourse || 0, icon: Trophy },
        { title: "Total Revenue", value: `$${data?.totalRevenue || 0}`, icon: DollarSign },
    ]

    return (
        <div className="flex flex-wrap gap-4 lg:h-28">
            {items.map((item) => {
                const Icon = item.icon
                return (
                    <Card
                        key={item.title}
                        className="flex flex-1 min-w-[180px] h-full flex-row items-center justify-between gap-4 border-2 rounded-3xl  px-5 py-4 text-white shadow-none"
                    >
                        <CardContent className="flex flex-1 flex-row items-center justify-between gap-4 p-0 h-full">
                            <div className="flex flex-col gap-0.5">
                                <span className="text-sm font-medium text-emerald-100/90">
                                    {item.title}
                                </span>
                                <span className="text-2xl font-bold tracking-tight">
                                    {item.value}
                                </span>
                            </div>
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-700/80">
                                <Icon className="h-5 w-5 text-white" strokeWidth={2} />
                            </div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}

export default Stats
