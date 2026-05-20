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

interface RevenueGrowthProps {
    data?: { month: string; total: number }[]
}

export default function RevenueGrowth({ data = [] }: RevenueGrowthProps) {
    const chartData = data.map(item => ({
        month: item.month,
        revenue: item.total
    }))

    const BAR_COLOR = "hsl(160 60% 35%)" // dark green
    return (
        <Card className="bg-card border-2 rounded-3xl shadow-none">
            <CardHeader>
                <CardTitle className="text-white">Revenue Growth</CardTitle>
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
                                dataKey="month"
                                tickLine
                                axisLine={false}
                                tick={{ fontSize: 12, fill: "rgba(255,255,255,0.7)" }}
                            />
                            <YAxis
                                domain={[0, 'auto']}
                                tickLine
                                axisLine={false}
                                tick={{ fontSize: 12, fill: "rgba(255,255,255,0.7)" }}
                                tickFormatter={(value) => value.toLocaleString()}

                            />
                            <Tooltip
                                cursor={false}
                                contentStyle={{
                                    borderRadius: "var(--radius)",
                                    border: "1px solid hsl(var(--border))",
                                }}
                                formatter={(value) =>
                                    [
                                        value != null ? `$${Number(value).toLocaleString()}` : "—",
                                        "revenue",
                                    ]
                                }
                                labelFormatter={(label) => `Month: ${label}`}
                            />
                            <Legend
                                align="center"
                                verticalAlign="bottom"
                                iconType="square"
                                iconSize={10}
                                formatter={() => (
                                    <span className="text-emerald-400">revenue</span>
                                )}
                                wrapperStyle={{ paddingTop: 16 }}
                            />
                            <Bar
                                dataKey="revenue"
                                fill={BAR_COLOR}
                                radius={[4, 4, 0, 0]}

                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
