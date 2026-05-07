"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface NewMessageModalProps {
  isOpen: boolean
  onClose: () => void
  onSend: (messageData: {
    teacherId: string
    teacherName: string
    teacherInitials: string
    subject: string
    message: string
  }) => void
}

const teachersOptions = [
  { id: "T001", name: "Mr. James Wilson", subject: "Algebra II", initials: "JW" },
  { id: "T002", name: "Dr. Priya Patel", subject: "Physics", initials: "PP" },
  { id: "T003", name: "Mrs. Diana Ross", subject: "Chemistry", initials: "DR" },
  { id: "T004", name: "Ms. Lisa Brown", subject: "English", initials: "LB" },
  { id: "T005", name: "Mr. Robert Smith", subject: "History", initials: "RS" },
]

export function NewMessageModal({ isOpen, onClose, onSend }: NewMessageModalProps) {
  const [formData, setFormData] = useState({
    teacherId: "",
    subject: "",
    message: ""
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.teacherId) newErrors.teacherId = "Teacher is required"
    if (!formData.subject.trim()) newErrors.subject = "Subject is required"
    if (!formData.message.trim()) newErrors.message = "Message content cannot be empty"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) {
      const selectedTeacher = teachersOptions.find(t => t.id === formData.teacherId)
      if (selectedTeacher) {
        onSend({
          teacherId: selectedTeacher.id,
          teacherName: selectedTeacher.name,
          teacherInitials: selectedTeacher.initials,
          subject: formData.subject,
          message: formData.message
        })
        setFormData({ teacherId: "", subject: "", message: "" })
        setErrors({})
      }
    }
  }

  const handleClose = () => {
    setFormData({ teacherId: "", subject: "", message: "" })
    setErrors({})
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl text-foreground">New Message</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          
          <div className="space-y-2">
            <Label>Select Teacher</Label>
            <Select value={formData.teacherId} onValueChange={(val) => setFormData({ ...formData, teacherId: val })}>
              <SelectTrigger>
                <SelectValue placeholder="Select a teacher" />
              </SelectTrigger>
              <SelectContent>
                {teachersOptions.map((teacher) => (
                  <SelectItem key={teacher.id} value={teacher.id}>
                    {teacher.name} — {teacher.subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.teacherId && <p className="text-xs text-destructive">{errors.teacherId}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g. Student's Performance"
            />
            {errors.subject && <p className="text-xs text-destructive">{errors.subject}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Type your message here..."
              className="resize-none h-32"
            />
            {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">Send Message</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
