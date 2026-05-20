"use client";
import SmallPageInfo from '@/components/common/smallPageInfo/smallPageInfo'
import Stats from './Stats'
import UserGrowth from './charts/UserGrowth'
import RevenueGrowth from './charts/RevenueGrowth'
import ActiveVsInactiveUsers from './charts/ActiveVsInactiveUsers'
import WeeklyEngagement from './charts/WeeklyEngagement'
import RecentActivity from './RecentActivity'
import { Loader } from 'lucide-react'
import { useGetOverviewAllQuery } from '@/features/overview/overviewApi'


function OverviewLayout() {
    const { data: response, isLoading } = useGetOverviewAllQuery(undefined)
    const data = response?.data

    if (isLoading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader className="h-8 w-8 animate-spin text-emerald-500" />
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <SmallPageInfo title="Dashboard Overview" description="Welcome back! Here's what's happening with PinLinks today." />
            <Stats data={data} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <UserGrowth data={data?.userGrowthByMonth} />
                <RevenueGrowth data={data?.revenueByMonth} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ActiveVsInactiveUsers data={data?.activeInactiveUsers} />
                <WeeklyEngagement data={data?.finalResult} />
            </div>
            <RecentActivity data={data?.recentActivity} />
        </div>
    )
}

export default OverviewLayout