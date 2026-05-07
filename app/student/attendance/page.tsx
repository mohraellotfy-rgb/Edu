"use client"

import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ClipboardCheck, CheckCircle, XCircle, Clock } from "lucide-react"

const attendanceRecords = [
  { date: "Feb 8, 2026", day: "Sunday", status: "Present", checkIn: "7:55 AM" },
  { date: "Feb 7, 2026", day: "Saturday", status: "Weekend", checkIn: "-" },
  { date: "Feb 6, 2026", day: "Friday", status: "Present", checkIn: "7:50 AM" },
  { date: "Feb 5, 2026", day: "Thursday", status: "Present", checkIn: "7:58 AM" },
  { date: "Feb 4, 2026", day: "Wednesday", status: "Late", checkIn: "8:12 AM" },
  { date: "Feb 3, 2026", day: "Tuesday", status: "Present", checkIn: "7:48 AM" },
  { date: "Feb 2, 2026", day: "Monday", status: "Present", checkIn: "7:52 AM" },
  { date: "Jan 31, 2026", day: "Friday", status: "Absent", checkIn: "-" },
  { date: "Jan 30, 2026", day: "Thursday", status: "Present", checkIn: "7:55 AM" },
  { date: "Jan 29, 2026", day: "Wednesday", status: "Present", checkIn: "7:49 AM" },
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "Present": return <CheckCircle className="h-4 w-4 text-success" />
    case "Absent": return <XCircle className="h-4 w-4 text-destructive" />
    case "Late": return <Clock className="h-4 w-4 text-warning" />
    default: return null
  }
}

const getStatusBadge = (status: string) => {
  const className = status === "Present" ? "bg-success text-success-foreground" :
    status === "Absent" ? "bg-destructive text-destructive-foreground" :
    status === "Late" ? "bg-warning text-warning-foreground" :
    "bg-muted text-muted-foreground"
  return <Badge className={className}>{status}</Badge>
}

export default function StudentAttendancePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Attendance</h1>
        <p className="text-sm text-muted-foreground">Track your attendance record</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Attendance Rate" value="96.2%" icon={ClipboardCheck} iconClassName="bg-primary" />
        <StatCard title="Days Present" value="98" icon={CheckCircle} iconClassName="bg-success" />
        <StatCard title="Days Absent" value="2" icon={XCircle} iconClassName="bg-destructive" />
        <StatCard title="Late Arrivals" value="3" icon={Clock} iconClassName="bg-warning" />
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Recent Attendance</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {attendanceRecords.map((r, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
              <div className="flex items-center gap-3">
                {getStatusIcon(r.status)}
                <div>
                  <p className="text-sm font-medium text-foreground">{r.date}</p>
                  <p className="text-xs text-muted-foreground">{r.day}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {r.checkIn !== "-" && (
                  <span className="text-sm text-muted-foreground">Check-in: {r.checkIn}</span>
                )}
                {getStatusBadge(r.status)}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
