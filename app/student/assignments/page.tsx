"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FileText, Calendar, Upload } from "lucide-react"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

const statusColor = (status: string) => {
  switch (status) {
    case "Pending": return "bg-warning text-warning-foreground"
    case "Not Started": return "bg-muted text-muted-foreground"
    case "Submitted": return "bg-primary text-primary-foreground"
    case "Graded": return "bg-success text-success-foreground"
    default: return "bg-muted text-muted-foreground"
  }
}

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])

  useEffect(() => {
    async function fetchAssignments() {
      const { data, error } = await supabase.from('assignments').select('*')
      if (data && !error) {
        setAssignments(data)
      } else {
        // graceful fallback if table missing
        console.error("Assignments fetch error:", error)
      }
    }
    fetchAssignments()
  }, [])

  const updateAssignment = (id: string, data: any) => {
    setAssignments(prev => prev.map(a => (a.id === id || a.assignment_id === id) ? { ...a, ...data } : a))
  }

  // Demo: just show all fetched for now, real app would match student's class
  const classAssignments = assignments

  const handleSubmit = async (id: string, currentSubmitted: number) => {
    updateAssignment(id, {
      submitted: (currentSubmitted || 0) + 1,
      status: "Submitted"
    })
    
    // Simulate updating DB if assignments tracks submissions this way
    await supabase.from('assignments').update({ status: 'Submitted' }).eq('assignment_id', id);
    
    alert("Assignment submitted successfully!")
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Assignments</h1>
        <p className="text-sm text-muted-foreground">View and submit your assignments</p>
      </div>

      <div className="flex flex-col gap-3">
        {classAssignments.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No assignments assigned to your class.</p>
        ) : (
          classAssignments.map((a, i) => {
            // For mock view, we treat 'Active' as 'Pending' if not submitted
            const displayStatus = a.status === "Submitted" ? "Submitted" : 
                                 (a.status === "Active" ? "Pending" : a.status)

            return (
              <Card key={a.id || i} className="border-border/50">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{a.title}</p>
                      <p className="text-xs text-muted-foreground">{(a as any).subject || "General"} - Teacher</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {a.dueDate}
                    </div>
                    <Badge className={statusColor(displayStatus)}>{displayStatus}</Badge>
                    {(displayStatus === "Pending" || displayStatus === "Active") && (
                      <Button size="sm" variant="outline" className="gap-1 bg-transparent" onClick={() => handleSubmit(a.id, a.submitted)}>
                        <Upload className="h-3.5 w-3.5" />
                        Submit
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
