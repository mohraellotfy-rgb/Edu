"use client"

import { useState, useEffect } from "react"
import { DataTable } from "@/components/dashboard/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit } from "lucide-react"
import { supabase } from "@/lib/supabase"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"

export default function TeacherGradesPage() {
  const [mounted, setMounted] = useState(false)
  const [grades, setGrades] = useState<any[]>([])
  
  const { user } = useAuth()
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingGrade, setEditingGrade] = useState<any>(null)
  const [formData, setFormData] = useState({
    score: 0,
    letter_grade: ""
  })

  useEffect(() => {
    setMounted(true)
    fetchGrades()
  }, [])

  async function fetchGrades() {
    try {
      const { data, error } = await supabase
        .from("exam_scores")
        .select(`
          score_id,
          score,
          letter_grade,
          students(student_code, users(full_name)),
          exams(exam_name)
        `)
      
      console.log("Scores JOIN data:", data, error)

      if (!error && data) {
        const mapped = data.map((g: any) => ({
          id: g.score_id,
          rollNo: g.students?.student_code || "N/A",
          student: g.students?.users?.full_name || "N/A",
          examName: g.exams?.exam_name || "N/A",
          // Mock breakdown since we only have single score per exam in schema
          midterm: g.score || 0,
          quiz1: Math.max(0, g.score - 5),
          quiz2: Math.max(0, g.score - 3),
          assignment: Math.min(100, g.score + 5),
          total: `${g.score || 0}%`,
          grade: g.letter_grade || "N/A",
          _score_id: g.score_id
        }))
        setGrades(mapped)
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (!mounted) return null

  const openEditDialog = (item: any) => {
    setEditingGrade(item)
    setFormData({
      score: item.midterm, // Using midterm to represent the main score
      letter_grade: item.grade 
    })
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (editingGrade) {
      // In real app, we would update supabase here
      setGrades(grades.map(g => g.id === editingGrade.id ? { 
        ...g, 
        midterm: formData.score,
        total: `${formData.score}%`,
        grade: formData.letter_grade
      } : g))
    }
    setIsDialogOpen(false)
  }

  const columns = [
    { key: "rollNo", label: "Roll No" },
    { key: "student", label: "Student" },
    { key: "examName", label: "Exam" },
    { key: "midterm", label: "Score" },
    { key: "total", label: "Total %" },
    {
      key: "grade",
      label: "Grade",
      render: (item: Record<string, unknown>) => {
        const g = String(item.grade)
        const color = g === "A" ? "bg-success text-success-foreground" : g === "B" ? "bg-primary text-primary-foreground" : g === "C" ? "bg-warning text-warning-foreground" : "bg-destructive text-destructive-foreground"
        return <Badge className={color}>{g}</Badge>
      },
    },
    {
      key: "actions",
      label: "Edit",
      render: (item: Record<string, unknown>) => (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(item)}>
          <Edit className="h-4 w-4 text-muted-foreground" />
        </Button>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Enter Grades</h1>
        <p className="text-sm text-muted-foreground">Manage student scores across all exams</p>
      </div>
      <DataTable
        title="Student Grades"
        columns={columns}
        data={grades}
        searchPlaceholder="Search students..."
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Grades for {editingGrade?.student}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="score" className="text-right">Score</Label>
              <Input id="score" type="number" value={formData.score} onChange={(e) => setFormData({...formData, score: parseInt(e.target.value) || 0})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="grade" className="text-right">Letter</Label>
              <Input id="grade" value={formData.letter_grade} onChange={(e) => setFormData({...formData, letter_grade: e.target.value})} className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
