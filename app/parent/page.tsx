"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ClipboardCheck, TrendingUp, DollarSign, Calendar } from "lucide-react"
import { supabase } from "@/lib/supabase" 

export default function ParentDashboard() {
  const [mounted, setMounted] = useState(false)
  const [studentInfo, setStudentInfo] = useState<any>({ name: "Loading...", grade: "" })
  const [grades, setGrades] = useState<any[]>([])
  
  useEffect(() => {
    setMounted(true)
    fetchData()
  }, [])

  async function fetchData() {
    try {
      // Get the first student as the mock "child" for parent
      const { data: sData, error: sError } = await supabase
        .from("students")
        .select(`
            student_id, student_code, status,
            users (full_name),
            classes (class_name)
        `)
        .limit(1)
        .single()
        
      if (!sError && sData) {
          const student = sData as any;
          setStudentInfo({
              name: Array.isArray(student.users) ? student.users[0]?.full_name : student.users?.full_name || "Emily Chen",
              grade: Array.isArray(student.classes) ? student.classes[0]?.class_name : student.classes?.class_name || "10A",
              id: student.student_id
          })
          
          // Only fetch grades if we have a student
          if(sData.student_id) {
               const { data: gData, error: gError } = await supabase
                .from("exam_scores")
                .select(`
                    score,
                    letter_grade,
                    exams (exam_name, subjects(subject_name))
                `)
                .eq("student_id", sData.student_id)
                
               if (!gError && gData) {
                   const mappedGrades = gData.map((g: any) => ({
                       subject: g.exams?.subjects?.subject_name || g.exams?.exam_name || "Subject",
                       grade: g.letter_grade || "N/A",
                       score: g.score || 0
                   }))
                   setGrades(mappedGrades)
               }
          }
      }

    } catch (err) {
      console.error(err)
    }
  }

  if (!mounted) return null
  
  const childGrades = grades;
  const recentUpdates: any[] = [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Parent Dashboard</h1>
        <p className="text-sm text-muted-foreground">Monitoring {studentInfo.name} - Grade {studentInfo.grade}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Attendance Rate" value="96.2%" subtitle="This semester" icon={ClipboardCheck} iconClassName="bg-primary" />
        <StatCard title="Current GPA" value="3.65" subtitle="Semester average" icon={TrendingUp} iconClassName="bg-success" />
        <StatCard title="Fees Pending" value="$225" subtitle="Due Feb 15" icon={DollarSign} iconClassName="bg-warning" />
        <StatCard title="Next Event" value="Feb 12" subtitle="Parent-Teacher Meet" icon={Calendar} iconClassName="bg-accent" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="border-border/50 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">{studentInfo.name}'s Grades Overview</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {childGrades.map((g: any) => (
              <div key={g.subject} className="flex items-center gap-4">
                <span className="min-w-[140px] text-sm font-medium text-foreground">{g.subject}</span>
                <div className="flex-1">
                  <Progress value={g.score} className="h-2" />
                </div>
                <span className="text-sm text-muted-foreground">{g.score.toFixed(1)}%</span>
                <Badge
                  className={
                    g.grade === "A" ? "bg-success text-success-foreground" :
                    g.grade === "B" ? "bg-primary text-primary-foreground" :
                    "bg-warning text-warning-foreground"
                  }
                >
                  {g.grade}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/50 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Recent School Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {recentUpdates.length === 0 ? (
               <p className="text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              recentUpdates.map((u, i) => (
                <div key={i} className="flex flex-col gap-1 rounded-lg border border-border/50 p-3">
                  <p className="text-sm text-foreground"><span className="font-semibold">{u.name}</span> {u.action}</p>
                  <p className="text-xs text-muted-foreground">{u.time}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
