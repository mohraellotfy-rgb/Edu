"use client"

import { useState, useEffect } from "react"
import { DataTable } from "@/components/dashboard/data-table"
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase" 

export default function StudentsPage() {
  const [mounted, setMounted] = useState(false)
  const [students, setStudents] = useState<any[]>([]) 
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<any | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    grade: "",
    email: "",
    phone: "",
  })

  useEffect(() => {
    setMounted(true)
    fetchStudents()
  }, [])

  async function fetchStudents() {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
      console.log("Students flat data:", data, error)

      if (!error && data) {
        // Map nested relational data to flat UI fields
        const mapped = data.map((s: any) => ({
          id: s.student_code || `STU${String(s.student_id || 0).padStart(3, '0')}`,
          name: s.name || "N/A",
          grade: s.grade || "N/A",
          email: s.email || "N/A",
          phone: s.phone || "N/A",
          status: s.status || "N/A",
          _student_id: s.student_id, // keep internal ID for edit/delete
        }))
        setStudents(mapped)
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (!mounted) return null

  const openAddDialog = () => {
    setEditingStudent(null)
    setFormData({ name: "", grade: "", email: "", phone: "" })
    setIsDialogOpen(true)
  }

  const openEditDialog = (student: any) => {
    setEditingStudent(student)
    setFormData({
      name: student.name || "",
      grade: student.grade || "",
      email: student.email || "",
      phone: student.phone || "",
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (editingStudent) {
      const { data: classData } = await supabase
        .from("classes")
        .select("class_id")
        .eq("class_name", formData.grade)
        .limit(1)
        .single();
        
      const classId = classData ? classData.class_id : 1; 

      await supabase
        .from("users")
        .update({
          full_name: formData.name,
          email: formData.email,
          phone: formData.phone,
        })
        .eq("user_id", editingStudent._user_id);

      await supabase
        .from("students")
        .update({
          class_id: classId
        })
        .eq("student_id", editingStudent._student_id);

      fetchStudents();
      setIsDialogOpen(false);
    } else {
      const newId = `STU${String(students.length + 1).padStart(3, '0')}`
      
      let baseUsername = formData.email 
        ? formData.email.split("@")[0] 
        : formData.name.toLowerCase().replace(/\s+/g, "");
      let generatedUsername = `${baseUsername}_${Date.now()}`;

      const { data: existingUser } = await supabase
        .from("users")
        .select("username")
        .eq("username", generatedUsername)
        .maybeSingle();

      if (existingUser) {
        generatedUsername = `${generatedUsername}_${Math.floor(Math.random() * 10000)}`;
      }

      const { data: userData, error: userError } = await supabase
        .from("users")
        .insert([
          {
            full_name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role_id: 4,
            username: generatedUsername, // Required by schema
            password: "default_password", // Required by schema
          }
        ])
        .select()
        .single()
        
      if (userError) {
        console.log("Error inserting user:", userError)
      } else if (userData) {
        // student_code, name, grade, email, phone, status
        const { error: studentError, data: studentData } = await supabase
          .from("students")
          .insert([
            {
              student_code: newId,
              name: formData.name,
              grade: formData.grade,
              email: formData.email,
              phone: formData.phone,
              status: "Active"
            }
          ])
          
        if (studentError) {
          console.error("Error inserting student:", studentError)
          alert(`Failed to add student: ${studentError.message}`)
          
          // ROLLBACK: Delete the inserted user
          await supabase.from("users").delete().eq("user_id", userData.user_id)
        } else {
          // Success
          fetchStudents()
          setIsDialogOpen(false)
          alert("Student added successfully!")
        }
      }
      
      console.log("UserData:", userData);
      console.log("UserError:", userError);
    }
  }

  const handleDelete = async (id: string) => {
    const student = students.find(s => s.id === id);
    if (!student) return;

    const { error: studentErr } = await supabase.from("students").delete().eq("student_id", student._student_id);
    if (studentErr) console.error("Error deleting student:", studentErr);
    
    const { error: userErr } = await supabase.from("users").delete().eq("user_id", student._user_id);
    if (userErr) console.error("Error deleting user:", userErr);
    
    fetchStudents();
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "grade", label: "Grade" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    {
      key: "actions",
      label: "Actions",
      render: (item: Record<string, unknown>) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(item)}>
            <Edit className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(String(item.id))}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Students Management</h1>
        <p className="text-sm text-muted-foreground">Manage student records and enrollment</p>
      </div>
      <DataTable
        title="All Students"
        columns={columns}
        data={students}
        searchPlaceholder="Search students..."
        onAdd={openAddDialog}
        addLabel="Add Student"
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingStudent ? "Edit Student" : "Add Student"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" value={formData.name || ""} onChange={(e) => setFormData({...formData, name: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="grade" className="text-right">Grade</Label>
              <Input id="grade" value={formData.grade || ""} onChange={(e) => setFormData({...formData, grade: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input id="email" type="email" value={formData.email || ""} onChange={(e) => setFormData({...formData, email: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">Phone</Label>
              <Input id="phone" value={formData.phone || ""} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="col-span-3" />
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