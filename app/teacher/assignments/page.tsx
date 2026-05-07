"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, FileText, Calendar, Users, Trash2 } from "lucide-react"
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

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])

  useEffect(() => {
    fetchAssignments()
  }, [])

  async function fetchAssignments() {
    const { data } = await supabase.from('assignments').select('*')
    if (data) setAssignments(data)
  }

  const addAssignment = async (data: any) => {
    const { error } = await supabase.from('assignments').insert([data])
    if (!error) {
       fetchAssignments()
    } else {
       console.error(error)
    }
  }

  const deleteAssignment = async (id: string, uid: number) => {
    const { error } = await supabase.from('assignments').delete().eq('assignment_id', uid)
    if (!error) fetchAssignments()
  }

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    class: "",
    subject: "",
    dueDate: "",
  })

  const classAssignments = assignments

  const handleCreate = () => {
    addAssignment({
      title: formData.title,
      class: formData.class,
      subject: formData.subject,
      dueDate: formData.dueDate,
      status: "Active",
      submitted: 0,
      total: 30, // Mock total students
    })
    setIsDialogOpen(false)
    setFormData({ title: "", class: "", subject: "", dueDate: "" })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Assignments & Materials</h1>
          <p className="text-sm text-muted-foreground">Create and manage class assignments</p>
        </div>
        <Button className="gap-2" onClick={() => setIsDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          New Assignment
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {classAssignments.length === 0 ? (
           <p className="text-muted-foreground text-sm col-span-3 text-center py-10">No assignments created yet.</p>
        ) : (
          classAssignments.map((a, i) => (
            <Card key={a.id || i} className="border-border/50 relative group">
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => deleteAssignment(a.id, a.assignment_id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div className="pr-6">
                      <CardTitle className="text-sm font-semibold text-foreground">{a.title}</CardTitle>
                      <p className="text-xs text-muted-foreground">{(a as any).subject || "General"} - {a.class}</p>
                    </div>
                  </div>
                  <Badge
                    className={
                      a.status === "Active" ? "bg-success text-success-foreground" :
                      a.status === "Closed" ? "bg-muted text-muted-foreground" :
                      "bg-primary text-primary-foreground"
                    }
                  >
                    {a.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Due: {a.dueDate}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  Submissions: {a.submitted}/{a.total}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Assignment</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">Title</Label>
              <Input id="title" placeholder="Homework 1" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="class" className="text-right">Class</Label>
              <Input id="class" placeholder="Grade 10A" value={formData.class} onChange={(e) => setFormData({...formData, class: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subject" className="text-right">Subject</Label>
              <Input id="subject" placeholder="Math" value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="dueDate" className="text-right">Due Date</Label>
              <Input id="dueDate" placeholder="e.g. Feb 25, 2026" value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})} className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!formData.title}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
