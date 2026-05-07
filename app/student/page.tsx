"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ClipboardCheck, BookOpen, Calendar, TrendingUp } from "lucide-react"
import { supabase } from "@/lib/supabase" // Connection to Supabase
import { useAuth } from "@/lib/auth-context"

export default function StudentDashboard() {
  const [mounted, setMounted] = useState(false)
  const { user } = useAuth()
  const [assignments, setAssignments] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])

  useEffect(() => {
    setMounted(true)
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const { data: assignmentsData, error: aError } = await supabase.from("assignments").select("*")
      const { data: gradesData, error: gError } = await supabase.from("grades").select("*")

      if (aError) console.error("Error fetching assignments:", aError)
      if (gError) console.error("Error fetching grades:", gError)

      setAssignments(assignmentsData || [])
      setGrades(gradesData || [])
    } catch (err) {
      console.error(err)
    }
  }

  // Filter assignments for student's simulated class
  const studentAssignments = assignments.filter((a) => a.class === "Grade 10A" || a.class === "10A" || !a.class)

  if (!mounted) return null

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Student Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, {user?.full_name || "Student"}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Attendance" value="96.2%" subtitle="This semester" icon={ClipboardCheck} iconClassName="bg-primary" />
        <StatCard title="GPA" value="3.65" subtitle="Current semester" icon={TrendingUp} iconClassName="bg-success" />
        <StatCard title="Assignments Due" value={studentAssignments.length.toString()} subtitle="This week" icon={BookOpen} iconClassName="bg-warning" />
        <StatCard title="Next Exam" value="Feb 18" subtitle="Mid-Term Math" icon={Calendar} iconClassName="bg-accent" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Assignments */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Upcoming Assignments</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {studentAssignments.length === 0 ? (
               <p className="text-sm text-muted-foreground py-2 text-center">No assignments due.</p>
            ) : (
              studentAssignments.slice(0, 4).map((a, i) => (
                <div key={a.id || i} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{a.title || "Untitled"}</p>
                    <p className="text-xs text-muted-foreground">{(a as any).subject || "General"} - Due: {a.dueDate || "N/A"}</p>
                  </div>
                  <Badge
                    className={
                      a.status === "Active" || a.status === "Pending" ? "bg-warning text-warning-foreground" : "bg-muted text-muted-foreground"
                    }
                  >
                    Pending
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Grades */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Recent Grades</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {grades.length === 0 ? (
               <p className="text-sm text-muted-foreground py-2 text-center">No recent grades.</p>
            ) : (
              grades.slice(0, 5).map((g, i) => (
                <div key={g.id || i} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{g.subject || "Unknown Subject"}</p>
                      <p className="text-xs text-muted-foreground">{g.assessment || "Assessment"}</p>
                    </div>
                    <div className="text-right">
                      <Badge
                        className={
                          g.grade === "A" ? "bg-success text-success-foreground" :
                          g.grade === "B" ? "bg-primary text-primary-foreground" :
                          "bg-warning text-warning-foreground"
                        }
                      >
                        {g.grade || "N/A"}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={g.score || 0} className="h-2 flex-1" />
                    <span className="text-xs font-medium text-muted-foreground">{g.score || 0}/{g.total || 100}</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
