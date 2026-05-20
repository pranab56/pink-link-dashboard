"use client"
import React, { useState } from 'react'
import TournamentsStats from './TournamentsStats'
import SmallPageInfo from '@/components/common/smallPageInfo/smallPageInfo'
import { FilterSearch } from '@/components/common/filter'
import TournamentsTable from './TournamentsTable'
import { useGetTournamentsQuery } from '@/features/tournament/tournamentApi'
import { Skeleton } from '@/components/ui/skeleton'

function TournamentsLayout() {
    const [search, setSearch] = useState("")
    const [status, setStatus] = useState("All Status")
    const [page, setPage] = useState(1)

    const { data: response, isLoading, isError } = useGetTournamentsQuery({ page })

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
                <Skeleton className="h-12 bg-emerald-900/10" />
                <Skeleton className="h-64 bg-emerald-900/10" />
            </div>
        )
    }

    if (isError) {
        return (
            <div className="p-8 text-center text-red-400 bg-red-950/20 border-red-900/50 rounded-3xl">
                Failed to load tournaments. Please try again later.
            </div>
        )
    }

    let tournaments = response?.data || []

    // Frontend Search Filter
    if (search) {
        const searchLower = search.toLowerCase()
        tournaments = tournaments.filter((t: any) => {
            return (
                t.name?.toLowerCase().includes(searchLower) ||
                t._id?.toLowerCase().includes(searchLower) ||
                t.userId?.toLowerCase().includes(searchLower)
            )
        })
    }

    // Frontend Status Filter
    if (status !== "All Status") {
        tournaments = tournaments.filter((t: any) => {
            const tStatus = t.isDeleted ? "Inactive" : "Active"
            return tStatus === status
        })
    }

    const meta = response?.meta

    return (
        <div className="space-y-4">
            <SmallPageInfo
                title="Tournament Management"
                description="Monitor and manage all tournaments"
            />
            {/* <TournamentsStats /> */}
            <FilterSearch
                search={{
                    placeholder: "Search by name, creator, or ID...",
                    value: search,
                    onChange: setSearch,
                }}
                selects={[
                    {
                        placeholder: "All Status",
                        options: ["All Status", "Active", "Inactive"],
                        value: status,
                        onValueChange: setStatus,
                        width: "md",
                    },
                ]}
                className="rounded-2xl border-emerald-900/60 bg-emerald-950/50"
            />
            <TournamentsTable
                tournaments={tournaments}
                meta={search || status !== "All Status" ? { ...meta, total: tournaments.length } : meta}
                onPageChange={setPage}
            />
        </div>
    )
}

export default TournamentsLayout