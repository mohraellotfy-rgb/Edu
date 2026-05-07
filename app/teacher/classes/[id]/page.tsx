"use client"

import { use, useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Users, Calendar, MapPin, CheckSquare, FileText, BarChart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/dashboard/data-table"
import { supabase } from "@/lib/supabase"

const rawClasses = [
  { id: "CLS001", name: "Algebra II", subject: "Mathematics", grade: "10A", schedule: "Mon, Wed, Fri - 8:00 AM", room: "Room 204", nextClasses: ["Today, 8:00 AM", "Wed, 8:00 AM", "Fri, 8:00 AM"] },
  { id: "CLS002", name: "Geometry", subject: "Mathematics", grade: "9B", schedule: "Mon, Wed, Fri - 9:30 AM", room: "Room 204", nextClasses: ["Today, 9:30 AM", "Wed, 9:30 AM", "Fri, 9:30 AM"] },
  { id: "CLS003", name: "Calculus", subject: "Mathematics", grade: "11A", schedule: "Tue, Thu - 11:00 AM", room: "Room 301", nextClasses: ["Tomorrow, 11:00 AM", "Thu, 11:00 AM"] },
  { id: "CLS004", name: "Algebra II", subject: "Mathematics", grade: "10B", schedule: "Mon, Wed, Fri - 1:00 PM", room: "Room 204", nextClasses: ["Today, 1:00 PM", "Wed, 1:00 PM", "Fri, 1:00 PM"] },
  { id: "CLS005", name: "Statistics", subject: "Mathematics", grade: "12A", schedule: "Tue, Thu - 2:30 PM", room: "Room 305", nextClasses: ["Tomorrow, 2:30 PM", "Thu, 2:30 PM"] },
]

export default function ClassDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params)
  const classId = unwrappedParams.id
  const [classStudents, setClassStudents] = useState<any[]>([])

  const classData = rawClasses.find(c => c.id === classId)

  useEffect(() => {
    async function fetchStudents() {
      if (!classData) return;
      const { data } = await supabase.from('students').select('student_code, users(full_name), classes(class_name)')
      if (data) {
        const filtered = data.filter((s:any) => s.classes?.class_name === classData.grade).map((s:any) => ({
          name: s.users?.full_name || "N/A",
          id: s.student_code || "N/A",
          attendance: "95%",
          grade: "A"
        }))
        setClassStudents(filtered)
      }
    }
    fetchStudents()
  }, [classData])

  if (!classData) {
    return (
      <div className="flex flex-col gap-6">
        <Button variant="ghost" className="w-fit" asChild>
          <Link href="/teacher/classes">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Classes
          </Link>
        </Button>
        <p className="text-muted-foreground">Class not found.</p>
      </div>
    )
  }

  const columns = [
    { key: "name", label: "Name" },
    { key: "id", label: "ID" },
    { key: "attendance", label: "Attendance %" },
    { key: "grade", label: "Grade" } 
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/teacher/classes">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{classData.name} - Grade {classData.grade}</h1>
          <p className="text-sm text-muted-foreground">{classData.subject}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Details */}
        <Card className="border-border/50 md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Class Information</CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Schedule</span>
              <div className="flex items-center gap-2 font-medium">
                <Calendar className="h-4 w-4 text-primary" />
                {classData.schedule}
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Room</span>
              <div className="flex items-center gap-2 font-medium">
                <MapPin className="h-4 w-4 text-primary" />
                {classData.room}
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Students Count</span>
              <div className="flex items-center gap-2 font-medium">
                <Users className="h-4 w-4 text-primary" />
                {classStudents.length} Students
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button className="w-full justify-start gap-2" variant="outline" asChild>
              <Link href="/teacher/attendance">
                <CheckSquare className="h-4 w-4" />
                Take Attendance
              </Link>
            </Button>
            <Button className="w-full justify-start gap-2" variant="outline" asChild>
              <Link href="/teacher/assignments">
                <FileText className="h-4 w-4" />
                Add Assignment
              </Link>
            </Button>
            <Button className="w-full justify-start gap-2" variant="outline" asChild>
              <Link href="/teacher/grades">
                <BarChart className="h-4 w-4" />
                Enter Grades
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <DataTable
            title="Students List"
            columns={columns}
            data={classStudents}
            searchPlaceholder="Search students..."
          />
        </div>
        
        {/* Upcoming Sessions */}
        <Card className="border-border/50 h-fit">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Upcoming Sessions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {classData.nextClasses.map((session, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <Calendar className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{session}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
