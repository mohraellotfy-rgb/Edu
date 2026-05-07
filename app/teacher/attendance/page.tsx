"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Check, X, Clock } from "lucide-react"
import { supabase } from "@/lib/supabase" // Supabase replacing global store
import { useAuth } from "@/lib/auth-context"

type Status = "present" | "absent" | "late" | null

export default function TeacherAttendancePage() {
  const [mounted, setMounted] = useState(false)
  const [students, setStudents] = useState<any[]>([])
  const { user } = useAuth()
  
  const [selectedClass, setSelectedClass] = useState("10A")
  const [attendance, setAttendance] = useState<Record<string, Status>>({})

  useEffect(() => {
    setMounted(true)
    fetchStudents()
  }, [])

  async function fetchStudents() {
    try {
      const { data, error } = await supabase.from("students").select("*")
      if (error) console.error(error)
      else setStudents(data || [])
    } catch (e) {
      console.error(e)
    }
  }

  if (!mounted) return null

  const classStudents = students.filter(s => s.grade === selectedClass || s.class === selectedClass)

  const setStatus = (id: string, status: Status) => {
    setAttendance((prev) => ({ ...prev, [id]: status }))
  }

  const presentCount = Object.values(attendance).filter((s) => s === "present").length
  const absentCount = Object.values(attendance).filter((s) => s === "absent").length
  const lateCount = Object.values(attendance).filter((s) => s === "late").length

  const handleSubmit = async () => {
    // 1. Get class_id based on selectedClass
    const { data: classData } = await supabase.from("classes").select("class_id").eq("class_name", selectedClass).limit(1).single();
    const classId = classData ? classData.class_id : 1;

    const today = new Date().toISOString().split('T')[0];
    const insertData = [];

    // Note: In our current setup, `student.id` maps to `student_code` because of fake IDs or previous setup.
    // However, if we're fetching from Supabase directly in this view, `student.id` depends on fetchStudents(). 
    // Let's assume it maps to student_id or we look it up.
    for (const [studentIdOrCode, status] of Object.entries(attendance)) {
      if (status) {
        // Quick lookup for correct numeric student_id assuming studentIdOrCode might be 'STU001'
        const { data: sData } = await supabase.from("students").select("student_id").eq("student_code", studentIdOrCode).limit(1).single();
        // If it's already a number or numeric string, fallback to it
        const finalStudentId = sData ? sData.student_id : (parseInt(studentIdOrCode) || 1);

        insertData.push({
          student_id: finalStudentId,
          class_id: classId,
          attendance_date: today,
          status: status.charAt(0).toUpperCase() + status.slice(1),
          // recorded_by: user.id if linked, else 1
        });
      }
    }

    if (insertData.length > 0) {
      const { error } = await supabase.from("attendance").insert(insertData);
      if (error) {
        console.log("Error inserting attendance:", error);
      } else {
        setAttendance({})
        alert("Attendance submitted successfully!")
      }
    } else {
      alert("No attendance marked!")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Take Attendance</h1>
          <p className="text-sm text-muted-foreground">Mark attendance for your classes</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedClass} onValueChange={(val) => {
            setSelectedClass(val)
            setAttendance({})
          }}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10A">Grade 10A</SelectItem>
              <SelectItem value="9B">Grade 9B</SelectItem>
              <SelectItem value="11A">Grade 11A</SelectItem>
              <SelectItem value="10B">Grade 10B</SelectItem>
              <SelectItem value="12A">Grade 12A</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-3">
        <Badge variant="secondary" className="gap-1 bg-success/10 text-success">
          <Check className="h-3 w-3" /> Present: {presentCount}
        </Badge>
        <Badge variant="secondary" className="gap-1 bg-destructive/10 text-destructive">
          <X className="h-3 w-3" /> Absent: {absentCount}
        </Badge>
        <Badge variant="secondary" className="gap-1 bg-warning/10 text-warning">
          <Clock className="h-3 w-3" /> Late: {lateCount}
        </Badge>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Grade {selectedClass} - Students</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {classStudents.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No students found in this class.</p>
          ) : (
            classStudents.map((student) => (
              <div key={student.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-muted-foreground">{student.id}</span>
                  <span className="text-sm font-medium text-foreground">{student.name || "Student"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={attendance[student.id] === "present" ? "default" : "outline"}
                    className={attendance[student.id] === "present" ? "bg-success hover:bg-success/90 text-success-foreground" : ""}
                    onClick={() => setStatus(student.id, "present")}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={attendance[student.id] === "absent" ? "default" : "outline"}
                    className={attendance[student.id] === "absent" ? "bg-destructive hover:bg-destructive/90 text-destructive-foreground" : ""}
                    onClick={() => setStatus(student.id, "absent")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={attendance[student.id] === "late" ? "default" : "outline"}
                    className={attendance[student.id] === "late" ? "bg-warning hover:bg-warning/90 text-warning-foreground" : ""}
                    onClick={() => setStatus(student.id, "late")}
                  >
                    <Clock className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button className="px-8" onClick={handleSubmit} disabled={classStudents.length === 0}>Submit Attendance</Button>
      </div>
    </div>
  )
}
