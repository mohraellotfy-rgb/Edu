"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { GraduationCap, Users, ClipboardCheck, DollarSign, TrendingUp } from "lucide-react"
import { supabase } from "@/lib/supabase" // Connected to Supabase

export default function AdminDashboard() {
  const [mounted, setMounted] = useState(false)
  const [students, setStudents] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])

  useEffect(() => {
    setMounted(true)
    fetchData()
  }, [])

  async function fetchData() {
    const { data: studentsData, error: sError } = await supabase.from("students").select("*")
    console.log("DATA:", studentsData)
    if (!sError && studentsData) setStudents(studentsData)

    const { data: teachersData, error: tError } = await supabase.from("teachers").select("*")
    console.log("DATA:", teachersData)
    if (!tError && teachersData) setTeachers(teachersData)

    const { data: activitiesData, error: aError } = await supabase.from("activities").select("*")
    console.log("DATA:", activitiesData)
    if (!aError && activitiesData) setActivities(activitiesData)

    const { data: eventsData, error: eError } = await supabase.from("events").select("*")
    console.log("DATA:", eventsData)
    if (!eError && eventsData) setEvents(eventsData)
  }

  const formatActivityTime = (time: string) => {
    // Basic mapping, in a real app would use date-fns
    return time || "Recent"
  }

  if (!mounted) return null

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, here is your school overview</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={students.length.toString()}
          subtitle="Active enrollment"
          icon={GraduationCap}
          trend={{ value: "12%", positive: true }}
          iconClassName="bg-primary"
        />
        <StatCard
          title="Total Teachers"
          value={teachers.length.toString()}
          subtitle="Across all departments"
          icon={Users}
          trend={{ value: "3%", positive: true }}
          iconClassName="bg-success"
        />
        <StatCard
          title="Attendance Rate"
          value="94.2%"
          subtitle="This week's average"
          icon={ClipboardCheck}
          trend={{ value: "1.5%", positive: true }}
          iconClassName="bg-accent"
        />
        <StatCard
          title="Fees Collected"
          value="$384K"
          subtitle="This semester"
          icon={DollarSign}
          trend={{ value: "8%", positive: true }}
          iconClassName="bg-warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Recent Activity */}
        <Card className="border-border/50 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {activities.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
            ) : activities.slice(0, 5).map((item, i) => (
              <div key={item.id || i} className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    {item.initials || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{item.name || "User"}</span>{" "}
                    <span className="text-muted-foreground">{item.action || "did something"}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{formatActivityTime(item.time)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="border-border/50 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Upcoming Events</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {events.length === 0 ? (
               <p className="text-sm text-muted-foreground py-2 text-center">No upcoming events.</p>
            ) : events.slice(0, 4).map((item, i) => (
              <div key={item.id || i} className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.event || "Event Name"}</p>
                  <p className="text-xs text-muted-foreground">{item.date || "TBD"}</p>
                </div>
                <Badge variant="secondary" className="text-xs">{item.type || "General"}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Departmental overview */}
      <Card className="border-border/50">
        <CardHeader className="flex flex-row items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg font-semibold text-foreground">Department Performance</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {[
            { dept: "Science", students: Math.round(students.length * 0.25), attendance: 96, score: 88 },
            { dept: "Mathematics", students: Math.round(students.length * 0.23), attendance: 93, score: 82 },
            { dept: "English", students: Math.round(students.length * 0.24), attendance: 95, score: 85 },
            { dept: "Social Studies", students: Math.round(students.length * 0.15), attendance: 91, score: 79 },
            { dept: "Arts & Music", students: Math.round(students.length * 0.13), attendance: 89, score: 92 },
          ].map((d) => (
            <div key={d.dept} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{d.dept}</span>
                <span className="text-sm text-muted-foreground">{d.students} students</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                    <span>Attendance: {d.attendance}%</span>
                    <span>Avg Score: {d.score}%</span>
                  </div>
                  <Progress value={d.attendance} className="h-2" />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
