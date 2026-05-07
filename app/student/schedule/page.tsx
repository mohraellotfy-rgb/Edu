"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

const schedule: Record<string, { time: string; subject: string; teacher: string; room: string }[]> = {
  Monday: [
    { time: "8:00 - 9:15 AM", subject: "Algebra II", teacher: "Mr. Wilson", room: "204" },
    { time: "9:30 - 10:45 AM", subject: "Physics", teacher: "Dr. Patel", room: "Lab 2" },
    { time: "11:00 AM - 12:15 PM", subject: "English Literature", teacher: "Ms. Brown", room: "108" },
    { time: "1:00 - 2:15 PM", subject: "Chemistry", teacher: "Mrs. Ross", room: "Lab 1" },
  ],
  Tuesday: [
    { time: "8:00 - 9:15 AM", subject: "History", teacher: "Mr. Kim", room: "112" },
    { time: "9:30 - 10:45 AM", subject: "Algebra II", teacher: "Mr. Wilson", room: "204" },
    { time: "11:00 AM - 12:15 PM", subject: "Art", teacher: "Mr. Clark", room: "Art Studio" },
    { time: "1:00 - 2:15 PM", subject: "Physical Education", teacher: "Coach Adams", room: "Gym" },
  ],
  Wednesday: [
    { time: "8:00 - 9:15 AM", subject: "Physics", teacher: "Dr. Patel", room: "Lab 2" },
    { time: "9:30 - 10:45 AM", subject: "English Literature", teacher: "Ms. Brown", room: "108" },
    { time: "11:00 AM - 12:15 PM", subject: "Chemistry", teacher: "Mrs. Ross", room: "Lab 1" },
    { time: "1:00 - 2:15 PM", subject: "Algebra II", teacher: "Mr. Wilson", room: "204" },
  ],
  Thursday: [
    { time: "8:00 - 9:15 AM", subject: "Art", teacher: "Mr. Clark", room: "Art Studio" },
    { time: "9:30 - 10:45 AM", subject: "History", teacher: "Mr. Kim", room: "112" },
    { time: "11:00 AM - 12:15 PM", subject: "Physics", teacher: "Dr. Patel", room: "Lab 2" },
    { time: "1:00 - 2:15 PM", subject: "English Literature", teacher: "Ms. Brown", room: "108" },
  ],
  Friday: [
    { time: "8:00 - 9:15 AM", subject: "Algebra II", teacher: "Mr. Wilson", room: "204" },
    { time: "9:30 - 10:45 AM", subject: "Chemistry", teacher: "Mrs. Ross", room: "Lab 1" },
    { time: "11:00 AM - 12:15 PM", subject: "History", teacher: "Mr. Kim", room: "112" },
    { time: "1:00 - 2:15 PM", subject: "Physical Education", teacher: "Coach Adams", room: "Gym" },
  ],
}

export default function StudentSchedulePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Schedule</h1>
        <p className="text-sm text-muted-foreground">Your class schedule for this week</p>
      </div>

      <div className="flex flex-col gap-4">
        {days.map((day) => (
          <Card key={day} className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-foreground">{day}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                {schedule[day].map((s, i) => (
                  <div key={i} className="flex items-center gap-4 rounded-lg bg-muted/50 p-3">
                    <span className="min-w-[150px] text-sm font-medium text-primary">{s.time}</span>
                    <span className="min-w-[140px] text-sm font-medium text-foreground">{s.subject}</span>
                    <span className="text-sm text-muted-foreground">{s.teacher}</span>
                    <Badge variant="secondary" className="ml-auto">{s.room}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
