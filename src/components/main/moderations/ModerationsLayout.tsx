"use client"
import SmallPageInfo from '@/components/common/smallPageInfo/smallPageInfo'
import ModerationStats from './ModerationStats'
import ContentModerationTrends from './ContentModerationTrends'
import PostTable from './PostTable'
import { FilterSearch } from '@/components/common/filter'
import { useState } from 'react'
import { useGetPostReportQuery, useRemovePostReportMutation } from '@/features/posts/postsApi'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'react-hot-toast'

function ModerationsLayout() {
    const [search, setSearch] = useState("")
    const [status, setStatus] = useState("All Status")
    const [page, setPage] = useState(1)

    const { data: response, isLoading, isError } = useGetPostReportQuery({ page })
    const [removePostReport] = useRemovePostReportMutation()

    const handleRemoveReport = async (id: string) => {
        if (window.confirm("Are you sure you want to remove/resolve this reported post?")) {
            try {
                await removePostReport({ id }).unwrap()
                toast.success("Report action completed")
            } catch (error: any) {
                toast.error(error?.data?.message || "Failed to complete action")
            }
        }
    }

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-10 w-48 bg-emerald-900/10" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Skeleton className="h-24 bg-emerald-900/10" />
                    <Skeleton className="h-24 bg-emerald-900/10" />
                    <Skeleton className="h-24 bg-emerald-900/10" />
                </div>
                <Skeleton className="h-64 bg-emerald-900/10" />
            </div>
        )
    }

    if (isError) {
        return (
            <div className="p-8 text-center text-red-400 bg-red-950/20 border-red-900/50 rounded-3xl">
                Failed to load moderation reports. Please try again later.
            </div>
        )
    }

    let reports = response?.data?.result || []

    if (search) {
        const searchLower = search.toLowerCase()
        reports = reports.filter((r: any) => {
            return (
                r.postId?._id?.toLowerCase().includes(searchLower) ||
                r.userId?.fullName?.toLowerCase().includes(searchLower) ||
                r.text?.toLowerCase().includes(searchLower)
            )
        })
    }

    if (status !== "All Status") {
        reports = reports.filter((r: any) => {
            const mappedStatus = r.isDeleted ? "Removed" : "Reported"
            return mappedStatus === status
        })
    }

    const meta = response?.meta

    return (
        <div className="space-y-4">
            <SmallPageInfo
                title="Posts Moderation"
                description="Review and moderate user-generated content"
            />
            {/* <ModerationStats /> */}
            <ContentModerationTrends />
            <FilterSearch
                search={{
                    placeholder: "Search by post ID, user, or reason...",
                    value: search,
                    onChange: setSearch,
                }}
                selects={[
                    {
                        placeholder: "All Status",
                        options: ["All Status", "Reported", "Removed"],
                        value: status,
                        onValueChange: setStatus,
                        width: "md",
                    },
                ]}
                className="rounded-2xl border-emerald-900/60 bg-emerald-950/50"
            />
            <PostTable
                posts={reports}
                meta={search || status !== "All Status" ? { ...meta, total: reports.length } : meta}
                onPageChange={setPage}
                onRemoveAction={handleRemoveReport}
            />
        </div>
    )
}

export default ModerationsLayout