"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

const schedule: Record<string, { time: string; subject: string; class: string; room: string }[]> = {
  Monday: [
    { time: "8:00 - 9:15 AM", subject: "Algebra II", class: "10A", room: "204" },
    { time: "9:30 - 10:45 AM", subject: "Geometry", class: "9B", room: "204" },
    { time: "1:00 - 2:15 PM", subject: "Algebra II", class: "10B", room: "204" },
  ],
  Tuesday: [
    { time: "11:00 AM - 12:15 PM", subject: "Calculus", class: "11A", room: "301" },
    { time: "2:30 - 3:45 PM", subject: "Statistics", class: "12A", room: "305" },
  ],
  Wednesday: [
    { time: "8:00 - 9:15 AM", subject: "Algebra II", class: "10A", room: "204" },
    { time: "9:30 - 10:45 AM", subject: "Geometry", class: "9B", room: "204" },
    { time: "1:00 - 2:15 PM", subject: "Algebra II", class: "10B", room: "204" },
  ],
  Thursday: [
    { time: "11:00 AM - 12:15 PM", subject: "Calculus", class: "11A", room: "301" },
    { time: "2:30 - 3:45 PM", subject: "Statistics", class: "12A", room: "305" },
  ],
  Friday: [
    { time: "8:00 - 9:15 AM", subject: "Algebra II", class: "10A", room: "204" },
    { time: "9:30 - 10:45 AM", subject: "Geometry", class: "9B", room: "204" },
    { time: "1:00 - 2:15 PM", subject: "Algebra II", class: "10B", room: "204" },
  ],
}

export default function SchedulePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Weekly Schedule</h1>
        <p className="text-sm text-muted-foreground">Your teaching schedule for this week</p>
      </div>

      <div className="flex flex-col gap-4">
        {days.map((day) => (
          <Card key={day} className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-foreground">{day}</CardTitle>
            </CardHeader>
            <CardContent>
              {schedule[day].length === 0 ? (
                <p className="text-sm text-muted-foreground">No classes scheduled</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {schedule[day].map((s, i) => (
                    <div key={i} className="flex items-center gap-4 rounded-lg bg-muted/50 p-3">
                      <span className="min-w-[140px] text-sm font-medium text-primary">{s.time}</span>
                      <span className="text-sm font-medium text-foreground">{s.subject}</span>
                      <Badge variant="secondary">Grade {s.class}</Badge>
                      <span className="text-sm text-muted-foreground">Room {s.room}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
