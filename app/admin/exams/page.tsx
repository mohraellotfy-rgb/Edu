"use client"

import { useState, useEffect } from "react"
import { DataTable } from "@/components/dashboard/data-table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { ScheduleExamModal } from "@/components/dashboard/schedule-exam-modal"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/components/ui/use-toast"
import { supabase } from "@/lib/supabase"

export default function ExamsPage() {
  const [mounted, setMounted] = useState(false)
  const [examsList, setExamsList] = useState<any[]>([])
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    setMounted(true)
    fetchExams()
  }, [])

  async function fetchExams() {
    try {
      const { data, error } = await supabase
        .from("exams")
        .select(`
          exam_id,
          exam_code,
          exam_name,
          exam_date,
          max_score,
          status,
          exam_type,
          classes(class_name),
          subjects(subject_name)
        `)
      console.log("Exams JOIN data:", data, error)

      if (!error && data) {
        const mapped = data.map((e: any) => ({
          id: e.exam_code || "N/A",
          name: e.exam_name || "N/A",
          class: e.classes?.class_name || "N/A",
          subject: e.subjects?.subject_name || "N/A",
          date: e.exam_date || "N/A",
          maxScore: e.max_score || "N/A",
          status: e.status || "N/A",
          type: e.exam_type || "N/A",
          // Mock aggregated fields that would normally come from scores link
          totalStudents: 30, 
          avgScore: 85,
          _exam_id: e.exam_id
        }))
        setExamsList(mapped)
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (!mounted) return null

  const handleScheduleExam = async (examData: { name: string; class: string; subject: string; date: string; totalStudents: number }) => {
    const newExamCode = `EX${String(examsList.length + 1).padStart(3, "0")}`;

    const { data: classData } = await supabase.from("classes").select("class_id").eq("class_name", examData.class).limit(1).single();
    const { data: subjectData } = await supabase.from("subjects").select("subject_id").eq("subject_name", examData.subject).limit(1).single();
    
    const classId = classData ? classData.class_id : 1;
    const subjectId = subjectData ? subjectData.subject_id : 1;

    const { error: examError } = await supabase
      .from("exams")
      .insert([
        {
          exam_code: newExamCode,
          exam_name: examData.name,
          class_id: classId,
          subject_id: subjectId,
          year_id: 1,
          exam_date: examData.date,
          status: "Upcoming",
          exam_type: "Midterm"
        }
      ]);

    if (examError) {
      console.log("Error inserting exam:", examError);
    } else {
      fetchExams();
      setIsModalOpen(false);
      toast({
        title: "Exam Scheduled",
        description: `${examData.name} has been successfully scheduled.`,
      });
    }
  }

  const handleDeleteExam = async (id: string, exam_id: number) => {
    const { error } = await supabase.from("exams").delete().eq("exam_id", exam_id);
    if (error) {
      console.error("Error deleting exam:", error);
      toast({ title: "Error", description: "Failed to delete exam", variant: "destructive" });
    } else {
      fetchExams();
      toast({ title: "Deleted", description: "Exam deleted successfully" });
    }
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Exam Name" },
    { key: "class", label: "Class" },
    { key: "subject", label: "Subject" },
    { key: "date", label: "Date" },
    { key: "totalStudents", label: "Students" },
    {
      key: "avgScore",
      label: "Avg Score",
      render: (item: Record<string, unknown>) =>
        Number(item.avgScore) > 0 ? `${item.avgScore}%` : "-",
    },
    {
      key: "status",
      label: "Status",
      render: (item: Record<string, unknown>) => (
        <Badge className={item.status === "Completed" ? "bg-success text-success-foreground" : "bg-primary text-primary-foreground"}>
          {String(item.status || "N/A")}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (item: Record<string, unknown>) => (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteExam(String(item.id), Number(item._exam_id))}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      ),
    },
  ]

  // Mock distribution since calculating it requires pulling all scores
  const distribution = [
     { grade: "A (90-100%)", percentage: 35, count: 142 },
     { grade: "B (80-89%)", percentage: 42, count: 175 },
     { grade: "C (70-79%)", percentage: 18, count: 74 },
     { grade: "D/F (<70%)", percentage: 5, count: 21 },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Exams & Grades</h1>
        <p className="text-sm text-muted-foreground">Manage examinations and view grade analytics</p>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Grade Distribution (Last Semester)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {distribution.length === 0 ? (
               <p className="text-sm text-muted-foreground py-2 text-center">No distribution data available.</p>
          ) : distribution.map((g, i) => (
            <div key={g.grade || i} className="flex items-center gap-4">
              <span className="w-32 text-sm font-medium text-foreground">{g.grade || "Grade"}</span>
              <div className="flex-1">
                <Progress value={g.percentage || 0} className="h-3" />
              </div>
              <span className="w-20 text-right text-sm text-muted-foreground">{g.count || 0} students</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <DataTable
        title="All Examinations"
        columns={columns}
        data={examsList}
        searchPlaceholder="Search exams..."
        onAdd={() => setIsModalOpen(true)}
        addLabel="Schedule Exam"
      />

      <ScheduleExamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSchedule={handleScheduleExam}
      />
    </div>
  )
}
