"use client"

import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface WeeklyEngagementProps {
    data?: { date: string; tournamentCount: number; postCount: number }[]
}

export default function WeeklyEngagement({ data = [] }: WeeklyEngagementProps) {
    const chartData = data.map(item => ({
        day: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }),
        date: item.date,
        posts: item.postCount,
        tournaments: item.tournamentCount
    }))

    const POSTS_COLOR = "hsl(160 55% 32%)" // darker green
    const TOURNAMENTS_COLOR = "#B5EAD7" // lighter green/yellowish
    return (
        <Card className="bg-card border-2 rounded-3xl shadow-none">
            <CardHeader>
                <CardTitle className="text-white">Weekly Engagement</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="rgba(255,255,255,0.1)"
                                vertical
                            />
                            <XAxis
                                dataKey="day"
                                tickLine
                                axisLine={false}
                                tick={{ fontSize: 12, fill: "rgba(255,255,255,0.7)" }}
                            />
                            <YAxis
                                domain={[0, 'auto']}
                                tickLine
                                axisLine={false}
                                tick={{ fontSize: 12, fill: "rgba(255,255,255,0.7)" }}
                                tickFormatter={(value) => value.toString()}
                            />
                            <Tooltip
                                cursor={false}
                                contentStyle={{
                                    borderRadius: "var(--radius)",
                                    border: "1px solid hsl(var(--border))",
                                }}
                                formatter={(value, name) => [value != null ? value : "—", name]}
                                labelFormatter={(label) => `Day: ${label}`}
                            />
                            <Legend
                                align="center"
                                verticalAlign="bottom"
                                iconType="square"
                                iconSize={10}
                                formatter={(value) => (
                                    <span className="text-emerald-400/90">{value}</span>
                                )}
                                wrapperStyle={{ paddingTop: 16 }}
                            />
                            <Bar
                                dataKey="posts"
                                name="posts"
                                fill={POSTS_COLOR}
                                radius={[4, 4, 0, 0]}
                            />
                            <Bar
                                dataKey="tournaments"
                                name="tournaments"
                                fill={TOURNAMENTS_COLOR}
                                radius={[4, 4, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
