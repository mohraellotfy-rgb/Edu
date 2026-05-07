"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { DataTable } from "@/components/dashboard/data-table"
import { Badge } from "@/components/ui/badge"
import { DollarSign, CheckCircle, AlertCircle, Clock } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function FeesPage() {
  const [mounted, setMounted] = useState(false)
  const [feeRecords, setFeeRecords] = useState<any[]>([])
  const [stats, setStats] = useState({
      expected: "$0",
      collected: "$0",
      pending: "$0",
      overdue: "$0"
  })

  useEffect(() => {
    setMounted(true)
    fetchFees()
  }, [])

  async function fetchFees() {
      try {
          const { data, error } = await supabase
              .from('fee_records')
              .select(`
                  fee_code,
                  amount,
                  due_date,
                  status,
                  students(student_code, users(full_name)),
                  classes(class_name)
              `)
          
          console.log("Fee records JOIN data:", data, error)

          if (!error && data) {
              const mapped = data.map((f: any) => ({
                  id: f.fee_code || "N/A",
                  student: f.students?.users?.full_name || "N/A",
                  grade: f.classes?.class_name || "N/A",
                  amount: `$${f.amount?.toLocaleString() || "0"}`,
                  dueDate: f.due_date ? new Date(f.due_date).toISOString().split('T')[0] : "N/A",
                  paidDate: f.status === 'Paid' ? "Recent" : "-", // Mock paid date
                  status: f.status || "N/A",
                  _rawAmount: f.amount || 0
              }))
              setFeeRecords(mapped)

              // Compute simple stats
              let total = 0, coll = 0, pend = 0, over = 0
              mapped.forEach(r => {
                  if (r.status === 'Paid') coll += r._rawAmount
                  else if (r.status === 'Overdue') over += r._rawAmount
                  else pend += r._rawAmount
                  total += r._rawAmount
              })

              setStats({
                  expected: `$${(total/1000).toFixed(0)}K`,
                  collected: `$${(coll/1000).toFixed(0)}K`,
                  pending: `$${(pend/1000).toFixed(0)}K`,
                  overdue: `$${(over/1000).toFixed(0)}K`
              })
          }

      } catch (err) {
          console.error(err)
      }
  }

  if (!mounted) return null

  const columns = [
    { key: "id", label: "ID" },
    { key: "student", label: "Student" },
    { key: "grade", label: "Grade" },
    { key: "amount", label: "Amount" },
    { key: "dueDate", label: "Due Date" },
    { key: "paidDate", label: "Paid Date" },
    {
      key: "status",
      label: "Status",
      render: (item: Record<string, unknown>) => (
        <Badge
          className={
            item.status === "Paid"
              ? "bg-success text-success-foreground"
              : item.status === "Pending"
                ? "bg-warning text-warning-foreground"
                : "bg-destructive text-destructive-foreground"
          }
        >
          {String(item.status)}
        </Badge>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Fees Management</h1>
        <p className="text-sm text-muted-foreground">Track tuition payments and outstanding fees</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Expected" value={stats.expected} icon={DollarSign} iconClassName="bg-primary" />
        <StatCard title="Collected" value={stats.collected} icon={CheckCircle} iconClassName="bg-success" />
        <StatCard title="Pending" value={stats.pending} icon={Clock} iconClassName="bg-warning" />
        <StatCard title="Overdue" value={stats.overdue} icon={AlertCircle} iconClassName="bg-destructive" />
      </div>

      <DataTable
        title="Fee Records"
        columns={columns}
        data={feeRecords}
        searchPlaceholder="Search records..."
      />
    </div>
  )
}
