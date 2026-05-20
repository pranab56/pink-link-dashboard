"use client"

import UserDetailsHeader from "./UserDetailsHeader"
import UserDetailsProfile from "./UserDetailsProfile"
import PersonalInformationCard from "./PersonalInformationCard"
import GolfStatsCard from "./GolfStatsCard"
import SubscriptionCard from "./SubscriptionCard"
import SubscriptionHistoryCard from "./SubscriptionHistoryCard"
import PointsBreakdownCard from "./PointsBreakdownCard"
import ReportContentCard from "./ReportContentCard"
import TournamentParticipationCard from "./TournamentParticipationCard"

import { useGetSingleUserQuery, useBlockUserMutation } from "@/features/users/usersApi"
import { Skeleton } from "@/components/ui/skeleton"
import toast from "react-hot-toast"


type UserDetailsLayoutProps = {
  userId: string
}

export default function UserDetailsLayout({ userId }: UserDetailsLayoutProps) {
  const { data: userData, isLoading, isError } = useGetSingleUserQuery(userId)
  const [blockUser] = useBlockUserMutation()

  const handleBlock = async () => {
    try {
      const res = await blockUser(userId).unwrap()
      if (res.success) {
        toast.success(res.message || "User status updated successfully")
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update user status")
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-full bg-emerald-900/10" />
        <Skeleton className="h-32 w-full bg-emerald-900/10" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40 bg-emerald-900/10" />
          <Skeleton className="h-40 bg-emerald-900/10" />
          <Skeleton className="h-40 bg-emerald-900/10" />
        </div>
      </div>
    )
  }

  if (isError || !userData?.data) {
    return (
      <div className="p-8 text-center text-red-400 bg-red-950/20 border-red-900/50 rounded-3xl">
        Failed to load user details. Please try again later.
      </div>
    )
  }

  const user = userData.data

  return (
    <div className="space-y-6">
      <UserDetailsHeader onSuspend={handleBlock} isActive={user.isActive} />

      <UserDetailsProfile
        name={user.fullName}
        userId={user._id.slice(-8).toUpperCase()}
        status={user.isActive ? "active" : "blocked"}
        profile={user.profile}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 ">
        <PersonalInformationCard
          email={user.email}
          phone={user.phone || "N/A"}
          location={user.address || "N/A"}
          joinedDate={new Date(user.createdAt).toLocaleDateString()}
        />
        <GolfStatsCard
          handicap={user.handicap || "0"}
          totalPoints={user.pointCount.toString()}
          tournamentsPlayed={user.tournamentParticipation?.length || 0}
        />
        <SubscriptionCard
          plan={user.currectSubscription?.name || "Free"}
          memberSince={new Date(user.createdAt).toLocaleDateString()}
          lastActive="Recent" // API doesn't seem to have lastActive directly in the sample
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="md:col-span-2">
          <SubscriptionHistoryCard rows={user.subscription || []} />
        </div>
        <PointsBreakdownCard totalPoints={user.pointCount.toString()} rows={[]} /> {/* Points breakdown not in sample */}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <ReportContentCard reportCount={user.reportContent?.length || 0} rows={user.reportContent || []} />
        <div className="md:col-span-2">
          <TournamentParticipationCard
            tournamentCount={user.tournamentParticipation?.length || 0}
            tournaments={user.tournamentParticipation?.map((t: any) => t.name) || []}
          />
        </div>
      </div>
    </div>
  )
}
