"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Megaphone, Calendar, User } from "lucide-react"

const announcements = [
  {
    title: "Mid-Term Examinations Schedule Released",
    content: "The mid-term examination schedule for Spring 2026 has been released. Please check the schedule page for your exam dates and timings. All exams will take place from February 18-22.",
    author: "Dr. Sarah Johnson",
    date: "Feb 7, 2026",
    category: "Exams",
    priority: "High",
  },
  {
    title: "Annual Sports Day Registration Open",
    content: "Registration for the Annual Sports Day on March 5th is now open. Students can sign up for track & field, swimming, and team sports. Register with your PE teacher by February 20th.",
    author: "Coach Adams",
    date: "Feb 6, 2026",
    category: "Events",
    priority: "Normal",
  },
  {
    title: "Science Fair Project Submissions",
    content: "Reminder: Science Fair project proposals are due by February 28th. Projects should be submitted to your science teacher. The fair will be held on March 15th.",
    author: "Dr. Patel",
    date: "Feb 5, 2026",
    category: "Academic",
    priority: "Normal",
  },
  {
    title: "Library Extended Hours",
    content: "During the mid-term exam period, the library will remain open until 8:00 PM on weekdays. Study rooms can be booked through the school portal.",
    author: "Mrs. Adams",
    date: "Feb 4, 2026",
    category: "General",
    priority: "Normal",
  },
  {
    title: "Parent-Teacher Meeting Scheduled",
    content: "A Parent-Teacher meeting is scheduled for February 12th from 3:00 PM to 6:00 PM. Parents can book time slots through the school portal or by calling the admin office.",
    author: "Dr. Sarah Johnson",
    date: "Feb 3, 2026",
    category: "Meeting",
    priority: "High",
  },
]

const categoryColor = (cat: string) => {
  switch (cat) {
    case "Exams": return "bg-destructive/10 text-destructive"
    case "Events": return "bg-primary/10 text-primary"
    case "Academic": return "bg-success/10 text-success"
    case "Meeting": return "bg-warning/10 text-warning"
    default: return "bg-muted text-muted-foreground"
  }
}

export default function StudentAnnouncementsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Announcements</h1>
        <p className="text-sm text-muted-foreground">Stay updated with school announcements</p>
      </div>

      <div className="flex flex-col gap-4">
        {announcements.map((a, i) => (
          <Card key={i} className="border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Megaphone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold text-foreground">{a.title}</CardTitle>
                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><User className="h-3 w-3" />{a.author}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{a.date}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {a.priority === "High" && <Badge className="bg-destructive text-destructive-foreground">Important</Badge>}
                  <Badge className={categoryColor(a.category)}>{a.category}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pl-16">
              <p className="text-sm leading-relaxed text-muted-foreground">{a.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
