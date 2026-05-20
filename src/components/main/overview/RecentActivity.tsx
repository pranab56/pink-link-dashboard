"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface RecentActivityProps {
  data?: {
    _id: string
    title: string
    details: string
    createdAt: string
  }[]
}

export default function RecentActivity({ data = [] }: RecentActivityProps) {
  const activities = data.map(item => ({
    name: item.title,
    action: item.details,
    time: new Date(item.createdAt).toLocaleString(),
    initials: item.title.substring(0, 2).toUpperCase(),
    profile: ""
  }))

  return (
    <Card className="border-2 rounded-3xl shadow-none bg-card">
      <CardHeader>
        <CardTitle className="text-white font-bold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-0 px-6 pb-6">
        <ul className="divide-y-2 divide-border">
          {activities.map((item) => (
            <li
              key={`${item.name}-${item.time}`}
              className="flex gap-4 py-4 first:pt-0 last:pb-0"
            >
              <Avatar size="sm" className="size-10 shrink-0 rounded-full bg-emerald-800 text-white border-0" >
                <AvatarImage src={item.profile} alt={item.name} />
                <AvatarFallback className="bg-emerald-800 text-white text-sm font-medium">
                  {item.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-white">
                  <span className="font-bold">{item.name}</span>{" "}
                  <span className="font-normal">{item.action}</span>
                </p>
                <p className="text-sm text-emerald-200/70">{item.time}</p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
