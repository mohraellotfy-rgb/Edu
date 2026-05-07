"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

const subjects = [
  { name: "Algebra II", teacher: "Mr. Wilson", midterm: 88, quiz1: 92, quiz2: 85, assignment: 90, total: 88.8, grade: "A", trend: "up" },
  { name: "Physics", teacher: "Dr. Patel", midterm: 92, quiz1: 88, quiz2: 90, assignment: 94, total: 91.0, grade: "A", trend: "up" },
  { name: "English Literature", teacher: "Ms. Brown", midterm: 85, quiz1: 80, quiz2: 82, assignment: 88, total: 83.8, grade: "B", trend: "stable" },
  { name: "Chemistry", teacher: "Mrs. Ross", midterm: 76, quiz1: 72, quiz2: 78, assignment: 80, total: 76.5, grade: "C", trend: "down" },
  { name: "History", teacher: "Mr. Kim", midterm: 82, quiz1: 85, quiz2: 80, assignment: 78, total: 81.3, grade: "B", trend: "stable" },
  { name: "Art", teacher: "Mr. Clark", midterm: 95, quiz1: 92, quiz2: 98, assignment: 96, total: 95.3, grade: "A", trend: "up" },
]

const gradeColor = (g: string) => {
  if (g === "A") return "bg-success text-success-foreground"
  if (g === "B") return "bg-primary text-primary-foreground"
  if (g === "C") return "bg-warning text-warning-foreground"
  return "bg-destructive text-destructive-foreground"
}

export default function StudentGradesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Grades</h1>
        <p className="text-sm text-muted-foreground">View your academic performance across all subjects</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card className="border-border/50 bg-primary/5">
          <CardContent className="p-6 text-center">
            <p className="text-sm font-medium text-muted-foreground">Current GPA</p>
            <p className="mt-2 text-4xl font-bold text-primary">3.65</p>
            <p className="mt-1 text-xs text-muted-foreground">Out of 4.0</p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-success/5">
          <CardContent className="p-6 text-center">
            <p className="text-sm font-medium text-muted-foreground">Semester Average</p>
            <p className="mt-2 text-4xl font-bold text-success">86.1%</p>
            <p className="mt-1 text-xs text-muted-foreground">Across all subjects</p>
          </CardContent>
        </Card>
        <Card className="border-border/50 bg-accent/5">
          <CardContent className="p-6 text-center">
            <p className="text-sm font-medium text-muted-foreground">Class Rank</p>
            <p className="mt-2 text-4xl font-bold text-accent">5th</p>
            <p className="mt-1 text-xs text-muted-foreground">Out of 35 students</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        {subjects.map((s) => (
          <Card key={s.name} className="border-border/50">
            <CardContent className="p-5">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">{s.name}</h3>
                    <p className="text-xs text-muted-foreground">{s.teacher}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-foreground">{s.total}%</span>
                    <Badge className={gradeColor(s.grade)}>{s.grade}</Badge>
                  </div>
                </div>
                <Progress value={s.total} className="h-2" />
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Midterm</p>
                    <p className="text-sm font-semibold text-foreground">{s.midterm}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Quiz 1</p>
                    <p className="text-sm font-semibold text-foreground">{s.quiz1}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Quiz 2</p>
                    <p className="text-sm font-semibold text-foreground">{s.quiz2}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Assignment</p>
                    <p className="text-sm font-semibold text-foreground">{s.assignment}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
