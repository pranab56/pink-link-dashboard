"use client"

import React, { useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import PageLimit from "@/components/common/pagelimit/PageLimit"
import type { PaginationData } from "@/components/common/pagelimit/PageLimit"
import { Pencil, Trash2, Star } from "lucide-react"
import { cn } from "@/lib/utils"

type RankRating = { stars: number; value?: string } | null

export type Course = {
    id: string
    name: string
    location: string
    overallFavorite: RankRating
    courseScenary: RankRating
    pinLinks5: boolean
}

const courses: Course[] = [
    {
        id: "CRS-001",
        name: "Pebble Beach Golf Links",
        location: "Pebble Beach, CA",
        overallFavorite: { stars: 5, value: "5.0" },
        courseScenary: { stars: 5 },
        pinLinks5: true,
    },
    {
        id: "CRS-002",
        name: "Augusta National Golf Club",
        location: "Augusta, GA",
        overallFavorite: { stars: 5, value: "5.0" },
        courseScenary: { stars: 5 },
        pinLinks5: true,
    },
    {
        id: "CRS-003",
        name: "St Andrews Old Course",
        location: "St Andrews, Scotland",
        overallFavorite: null,
        courseScenary: null,
        pinLinks5: true,
    },
    {
        id: "CRS-004",
        name: "Cypress Point Club",
        location: "Pebble Beach, CA",
        overallFavorite: { stars: 5, value: "5.0" },
        courseScenary: { stars: 5 },
        pinLinks5: false,
    },
    {
        id: "CRS-005",
        name: "Pine Valley Golf Club",
        location: "Pine Valley, NJ",
        overallFavorite: null,
        courseScenary: null,
        pinLinks5: true,
    },
    {
        id: "CRS-006",
        name: "Shinnecock Hills Golf Club",
        location: "Southampton, NY",
        overallFavorite: { stars: 5, value: "5.0" },
        courseScenary: { stars: 5 },
        pinLinks5: false,
    },
]

// RankCell and Stars components removed.

type CourseTableProps = {
    courses?: any[]
    meta?: any
    onEditCourse?: (course: any) => void
    onDeleteCourse?: (id: string) => void
}

export default function CourseTable({ courses = [], meta, onEditCourse, onDeleteCourse }: CourseTableProps) {
    const [pagination, setPagination] = useState<PaginationData>({
        page: meta?.page || 1,
        pageSize: meta?.limit || 10,
        totalCount: meta?.total || courses.length,
    })

    return (
        <Card className="overflow-hidden rounded-3xl bg-card border-2  py-0 shadow-none">
            <Table>
                <TableHeader>
                    <TableRow className="border-emerald-800/50 bg-emerald-900/40 hover:bg-emerald-900/40">
                        <TableHead className="text-zinc-300 font-medium">Course ID</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Name</TableHead>
                        <TableHead className="text-zinc-300 font-medium">Location</TableHead>
                        <TableHead className="text-zinc-300 font-medium">PinLinks 5</TableHead>
                        <TableHead className="text-zinc-300 font-medium text-center">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {courses.map((course, index) => (
                        <TableRow
                            key={course._id}
                            className={cn(
                                "border-emerald-800/30",
                                index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                                "hover:bg-emerald-900/30"
                            )}
                        >
                            <TableCell className="font-mono text-xs text-zinc-400">
                                {course._id.slice(-8).toUpperCase()}
                            </TableCell>
                            <TableCell className="font-semibold text-white">
                                {course.name}
                            </TableCell>
                            <TableCell className="text-zinc-300">{course.locationName || course.location}</TableCell>
                            <TableCell>
                                {course.isPinkLink5 ? (
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/80 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                                    >
                                        <Star className="size-3.5 fill-amber-400 text-amber-400" strokeWidth={0} />
                                        PinLinks 5
                                    </button>
                                ) : (
                                    <span className="text-zinc-500">—</span>
                                )}
                            </TableCell>
                            <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-emerald-800/40"
                                        aria-label="Edit course"
                                        onClick={() => onEditCourse?.(course)}
                                    >
                                        <Pencil className="size-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                                        aria-label="Delete course"
                                        onClick={() => onDeleteCourse?.(course._id)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-800/50 bg-emerald-900/20 px-4 py-3">
                <PageLimit
                    pagination={pagination}
                    onPaginationChange={setPagination}
                    itemLabel="courses"
                />
            </div>
        </Card>
    )
}
