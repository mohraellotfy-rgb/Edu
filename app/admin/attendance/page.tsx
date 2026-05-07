"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { DataTable } from "@/components/dashboard/data-table"
import { Badge } from "@/components/ui/badge"
import { ClipboardCheck, UserCheck, UserX, Clock } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function AttendancePage() {
  const [mounted, setMounted] = useState(false)
  const [attendanceData, setAttendanceData] = useState<any[]>([])
  const [stats, setStats] = useState({
    avgRate: "0%",
    presentCount: 0,
    absentCount: 0,
    lateCount: 0,
  })

  useEffect(() => {
    setMounted(true)
    fetchAttendance()
  }, [])

  async function fetchAttendance() {
    try {
      const { data, error } = await supabase
        .from("attendance")
        .select(`
          attendance_date,
          status,
          students(student_code, users(full_name)),
          classes(class_name)
        `)
      console.log("Attendance JOIN data:", data, error)

      if (!error && data) {
        // Group attendance records by date + class for summary view
        const grouped: Record<string, any> = {}

        data.forEach((record: any) => {
          const date = record.attendance_date || "N/A"
          const className = record.classes?.class_name || "N/A"
          const key = `${date}_${className}`

          if (!grouped[key]) {
            grouped[key] = {
              date,
              class: className,
              present: 0,
              absent: 0,
              late: 0,
              total: 0,
            }
          }

          grouped[key].total += 1
          if (record.status === "Present") grouped[key].present += 1
          else if (record.status === "Absent") grouped[key].absent += 1
          else if (record.status === "Late") grouped[key].late += 1
        })

        const summaryRows = Object.values(grouped).map((row: any) => ({
          ...row,
          rate: row.total > 0 ? `${((row.present / row.total) * 100).toFixed(1)}%` : "0%",
        }))

        setAttendanceData(summaryRows)

        // Calculate stat cards
        const totalPresent = summaryRows.reduce((sum: number, r: any) => sum + r.present, 0)
        const totalAbsent = summaryRows.reduce((sum: number, r: any) => sum + r.absent, 0)
        const totalLate = summaryRows.reduce((sum: number, r: any) => sum + r.late, 0)
        const totalAll = summaryRows.reduce((sum: number, r: any) => sum + r.total, 0)
        const avgRate = totalAll > 0 ? ((totalPresent / totalAll) * 100).toFixed(1) + "%" : "0%"

        setStats({
          avgRate,
          presentCount: totalPresent,
          absentCount: totalAbsent,
          lateCount: totalLate,
        })
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (!mounted) return null

  const columns = [
    { key: "date", label: "Date" },
    { key: "class", label: "Class" },
    { key: "present", label: "Present" },
    { key: "absent", label: "Absent" },
    { key: "late", label: "Late" },
    { key: "total", label: "Total" },
    {
      key: "rate",
      label: "Rate",
      render: (item: Record<string, unknown>) => {
        const rate = Number.parseFloat(String(item.rate))
        return (
          <Badge className={rate >= 95 ? "bg-success text-success-foreground" : rate >= 85 ? "bg-warning text-warning-foreground" : "bg-destructive text-destructive-foreground"}>
            {String(item.rate)}
          </Badge>
        )
      },
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Attendance Management</h1>
        <p className="text-sm text-muted-foreground">Track and manage school-wide attendance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Today's Average" value={stats.avgRate} icon={ClipboardCheck} iconClassName="bg-primary" />
        <StatCard title="Present Today" value={stats.presentCount.toLocaleString()} icon={UserCheck} iconClassName="bg-success" />
        <StatCard title="Absent Today" value={stats.absentCount.toString()} icon={UserX} iconClassName="bg-destructive" />
        <StatCard title="Late Arrivals" value={stats.lateCount.toString()} icon={Clock} iconClassName="bg-warning" />
      </div>

      <DataTable
        title="Attendance by Class"
        columns={columns}
        data={attendanceData}
        searchPlaceholder="Search class..."
      />
    </div>
  )
}
