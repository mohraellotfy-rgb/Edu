"use client"

import { useState, useEffect } from "react"
import { DataTable } from "@/components/dashboard/data-table"
import { Badge } from "@/components/ui/badge"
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

export default function TeachersPage() {
  const [mounted, setMounted] = useState(false)
  const [teachers, setTeachers] = useState<any[]>([])
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<any | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    email: "",
    phone: "",
    status: "Active"
  })

  useEffect(() => {
    setMounted(true)
    fetchTeachers()
  }, [])

  async function fetchTeachers() {
    try {
      const { data, error } = await supabase
        .from("teachers")
        .select("*")
      console.log("Teachers flat data:", data, error)

      if (!error && data) {
        const mapped = data.map((t: any) => ({
          id: `TCH${String(t.teacher_id || 0).padStart(3, '0')}`,
          name: t.name || "N/A",
          department: t.subject || "N/A",
          email: t.email || "N/A",
          phone: t.phone || "N/A",
          status: "Active", // Removed from DB schema, fallback to UI default
          _teacher_id: t.teacher_id,
        }))
        setTeachers(mapped)
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (!mounted) return null

  const openAddDialog = () => {
    setEditingTeacher(null)
    setFormData({ name: "", department: "", email: "", phone: "", status: "Active" })
    setIsDialogOpen(true)
  }

  const openEditDialog = (teacher: any) => {
    setEditingTeacher(teacher)
    setFormData({
      name: teacher.name || "",
      department: teacher.department || "",
      email: teacher.email || "",
      phone: teacher.phone || "",
      status: teacher.status || "Active",
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (editingTeacher) {
      await supabase
        .from("users")
        .update({
          full_name: formData.name,
          email: formData.email,
          phone: formData.phone,
        })
        .eq("user_id", editingTeacher._user_id);

      await supabase
        .from("teachers")
        .update({
          department: formData.department
        })
        .eq("teacher_id", editingTeacher._teacher_id);
        
      fetchTeachers();
      setIsDialogOpen(false);
    } else {
      const newId = `TCH${String(teachers.length + 1).padStart(3, '0')}`
      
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
            role_id: 2, // Teacher
            username: generatedUsername,
            password: "default_password",
          }
        ])
        .select()
        .single()

      let teacherError = null;

      if (userError) {
        console.error("Error inserting user:", userError)
        alert(`Failed to add user: ${userError.message}`)
      } else if (userData) {
        const { error: tError } = await supabase
          .from("teachers")
          .insert([
            {
              // Actual schema columns found: name, email, phone, subject
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              subject: formData.department,
            }
          ])
          
        let teacherError = tError;

        if (teacherError) {
          console.error("Error inserting teacher:", teacherError)
          alert(`Failed to add teacher: ${teacherError.message}`)
          
          // ROLLBACK: Delete the inserted user
          await supabase.from("users").delete().eq("user_id", userData.user_id)
        } else {
          // Success
          fetchTeachers()
          setIsDialogOpen(false)
          alert("Teacher added successfully!")
        }
      }
      
      console.log("UserData:", userData);
      console.log("UserError:", userError);
    }
  }

  const handleDelete = async (id: string) => {
    const teacher = teachers.find(t => t.id === id);
    if (!teacher) return;

    const { error: tErr } = await supabase.from("teachers").delete().eq("teacher_id", teacher._teacher_id);
    if (tErr) console.error("Error deleting teacher:", tErr);
    
    const { error: uErr } = await supabase.from("users").delete().eq("user_id", teacher._user_id);
    if (uErr) console.error("Error deleting user:", uErr);
    
    fetchTeachers();
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "department", label: "Department" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    {
      key: "status",
      label: "Status",
      render: (item: Record<string, unknown>) => (
        <Badge variant={item.status === "Active" ? "default" : "secondary"} className={item.status === "Active" ? "bg-success text-success-foreground" : ""}>
          {String(item.status || "N/A")}
        </Badge>
      ),
    },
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
        <h1 className="text-2xl font-bold text-foreground">Teachers Management</h1>
        <p className="text-sm text-muted-foreground">Manage teacher profiles and departments</p>
      </div>
      <DataTable
        title="All Teachers"
        columns={columns}
        data={teachers}
        searchPlaceholder="Search teachers..."
        onAdd={openAddDialog}
        addLabel="Add Teacher"
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTeacher ? "Edit Teacher" : "Add Teacher"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" value={formData.name || ""} onChange={(e) => setFormData({...formData, name: e.target.value})} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="department" className="text-right">Dept</Label>
              <Input id="department" value={formData.department || ""} onChange={(e) => setFormData({...formData, department: e.target.value})} className="col-span-3" />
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
