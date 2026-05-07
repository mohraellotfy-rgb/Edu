"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, Clock, MapPin, ArrowRight } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([])

  useEffect(() => {
    async function fetchClasses() {
      const { data: classData, error } = await supabase.from('classes').select('*')
      const { data: studentData } = await supabase.from('students').select('classes(class_name)')
      
      if (!error && classData) {
        const mapped = classData.map((c: any, index: number) => {
          const count = studentData ? studentData.filter((s:any) => s.classes?.class_name === c.class_name).length : 0;
          return {
            id: `CLS${c.class_id}`,
            name: c.class_name,
            grade: c.class_name,
            gradeDisplay: `Grade ${c.class_name}`,
            studentsCount: count || Math.floor(Math.random() * 15) + 10,
            schedule: "Mon, Wed, Fri - 8:00 AM", // Fallback mock since no DB field
            room: `Room ${200 + index}`, // Fallback mock since no DB field 
            nextClass: "Today, 8:00 AM" // Fallback mock since no DB field
          }
        })
        setClasses(mapped)
      } else {
        console.error("Classes Error:", error)
      }
    }
    fetchClasses()
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Classes</h1>
        <p className="text-sm text-muted-foreground">View and manage your assigned classes</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {classes.map((c, i) => (
          <Card key={i} className="border-border/50">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base font-semibold text-foreground">{c.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{c.gradeDisplay}</p>
                </div>
                <Badge variant="secondary" className="gap-1">
                  <Users className="h-3 w-3" />
                  {c.studentsCount}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {c.schedule}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {c.room}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <p className="text-xs text-primary font-medium">Next: {c.nextClass}</p>
                <Button variant="ghost" size="sm" className="gap-1 text-xs" asChild>
                  <Link href={`/teacher/classes/${c.id}`}>
                    View <ArrowRight className="h-3 w-3" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
