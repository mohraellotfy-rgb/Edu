"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Users, ClipboardCheck, TrendingUp } from "lucide-react"
import { supabase } from "@/lib/supabase" // Connection to Supabase

export default function TeacherDashboard() {
  const [mounted, setMounted] = useState(false)
  const [schedule, setSchedule] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])

  useEffect(() => {
    setMounted(true)
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const { data: scheduleData, error: schedError } = await supabase.from("schedules").select("*")
      const { data: studentsData, error: studError } = await supabase.from("students").select("*")

      if (schedError) console.error("Schedule error:", schedError)
      if (studError) console.error("Students error:", studError)

      setSchedule(scheduleData || [])
      setStudents(studentsData || [])
    } catch (error) {
      console.error(error)
      setSchedule([])
      setStudents([])
    }
  }

  if (!mounted) return null

  // Calculate dynamic class sizes from students
  const classPerformance = schedule.map(sch => {
    const classStudents = students.filter(s => s.grade === sch.class || s.class === sch.class)
    return {
      class: `Grade ${sch.class || "Unknown"}`,
      students: classStudents.length || 0,
      avgScore: 82 + Math.floor(Math.random() * 10), // mock varying score (can be tied to grades table later)
      attendance: 90 + Math.floor(Math.random() * 8), // mock var attendance (can be tied to attendance later)
    }
  })

  // Total students taught by this teacher
  const totalStudentsTaught = classPerformance.reduce((acc, curr) => acc + curr.students, 0)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Teacher Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, Mr. James Wilson</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="My Classes" value={schedule.length.toString()} subtitle="Active classes" icon={BookOpen} iconClassName="bg-primary" />
        <StatCard title="Total Students" value={totalStudentsTaught.toString()} subtitle="Across all classes" icon={Users} iconClassName="bg-success" />
        <StatCard title="Avg Attendance" value="93.8%" subtitle="This week" icon={ClipboardCheck} iconClassName="bg-accent" />
        <StatCard title="Avg Score" value="81.8%" subtitle="Last assessment" icon={TrendingUp} iconClassName="bg-warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border-border/50 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">{"Today's Schedule"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {schedule.length === 0 ? (
               <p className="text-sm text-muted-foreground py-2 text-center">No schedule available.</p>
            ) : schedule.map((item, i) => (
              <div key={item.id || i} className="flex items-center gap-4 rounded-lg border border-border/50 p-3">
                <div className="text-center">
                  <p className="text-xs font-semibold text-primary">{item.time || "TBA"}</p>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{item.subject || "Subject"}</p>
                  <p className="text-xs text-muted-foreground">Grade {item.class || "N/A"} - {item.room || "Room"}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/50 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Class Performance</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {classPerformance.length === 0 ? (
               <p className="text-sm text-muted-foreground py-2 text-center">No performance data available.</p>
            ) : classPerformance.map((c, i) => (
              <div key={i} className="flex flex-col gap-2 rounded-lg border border-border/50 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">{c.class}</h3>
                  <Badge variant="secondary">{c.students} students</Badge>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Avg Score</span>
                      <span>{c.avgScore}%</span>
                    </div>
                    <Progress value={c.avgScore} className="mt-1 h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Attendance</span>
                      <span>{c.attendance}%</span>
                    </div>
                    <Progress value={c.attendance} className="mt-1 h-2" />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
