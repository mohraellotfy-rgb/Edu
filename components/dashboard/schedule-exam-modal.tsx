"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface ScheduleExamModalProps {
  isOpen: boolean
  onClose: () => void
  onSchedule: (examData: {
    name: string
    class: string
    subject: string
    date: string
    totalStudents: number
  }) => void
}

export function ScheduleExamModal({ isOpen, onClose, onSchedule }: ScheduleExamModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    class: "",
    subject: "",
    date: "",
    totalStudents: ""
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.name) newErrors.name = "Exam Name is required"
    if (!formData.class) newErrors.class = "Class is required"
    if (!formData.subject) newErrors.subject = "Subject is required"
    if (!formData.date) newErrors.date = "Date is required"
    if (!formData.totalStudents || Number(formData.totalStudents) <= 0) {
      newErrors.totalStudents = "Valid number of students is required"
    }

    if (formData.date) {
      const selectedDate = new Date(formData.date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (selectedDate < today) {
        newErrors.date = "Date cannot be in the past"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) {
      onSchedule({
        name: formData.name,
        class: formData.class,
        subject: formData.subject,
        date: formData.date,
        totalStudents: Number(formData.totalStudents)
      })
      setFormData({ name: "", class: "", subject: "", date: "", totalStudents: "" })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl text-foreground">Schedule Exam</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Exam Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Mid-Term Mathematics"
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g. Mathematics"
            />
            {errors.subject && <p className="text-xs text-destructive">{errors.subject}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Class</Label>
              <Select value={formData.class} onValueChange={(val) => setFormData({ ...formData, class: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="9A">9A</SelectItem>
                  <SelectItem value="9B">9B</SelectItem>
                  <SelectItem value="10A">10A</SelectItem>
                  <SelectItem value="10B">10B</SelectItem>
                  <SelectItem value="11A">11A</SelectItem>
                  <SelectItem value="12A">12A</SelectItem>
                </SelectContent>
              </Select>
              {errors.class && <p className="text-xs text-destructive">{errors.class}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="students">Number of Students</Label>
              <Input
                id="students"
                type="number"
                min="1"
                value={formData.totalStudents}
                onChange={(e) => setFormData({ ...formData, totalStudents: e.target.value })}
                placeholder="e.g. 30"
              />
              {errors.totalStudents && <p className="text-xs text-destructive">{errors.totalStudents}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
            {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Schedule Exam</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
