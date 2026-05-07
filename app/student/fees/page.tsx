"use client"

import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DollarSign, CheckCircle, Clock, AlertCircle } from "lucide-react"

const feeHistory = [
  { term: "Spring 2026", description: "Tuition Fee", amount: "$2,500", dueDate: "Feb 15, 2026", paidDate: "Feb 8, 2026", status: "Paid" },
  { term: "Spring 2026", description: "Lab Fee", amount: "$150", dueDate: "Feb 15, 2026", paidDate: "-", status: "Pending" },
  { term: "Spring 2026", description: "Activity Fee", amount: "$75", dueDate: "Feb 15, 2026", paidDate: "-", status: "Pending" },
  { term: "Fall 2025", description: "Tuition Fee", amount: "$2,500", dueDate: "Sep 15, 2025", paidDate: "Sep 10, 2025", status: "Paid" },
  { term: "Fall 2025", description: "Lab Fee", amount: "$150", dueDate: "Sep 15, 2025", paidDate: "Sep 12, 2025", status: "Paid" },
  { term: "Fall 2025", description: "Activity Fee", amount: "$75", dueDate: "Sep 15, 2025", paidDate: "Sep 12, 2025", status: "Paid" },
]

export default function StudentFeesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Fees Status</h1>
        <p className="text-sm text-muted-foreground">View your fee payments and outstanding balance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Due" value="$2,725" icon={DollarSign} iconClassName="bg-primary" />
        <StatCard title="Paid" value="$2,500" icon={CheckCircle} iconClassName="bg-success" />
        <StatCard title="Pending" value="$225" icon={Clock} iconClassName="bg-warning" />
        <StatCard title="Overdue" value="$0" icon={AlertCircle} iconClassName="bg-muted" />
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Fee History</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {feeHistory.map((f, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border border-border/50 p-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{f.description}</p>
                <p className="text-xs text-muted-foreground">{f.term} - Due: {f.dueDate}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-foreground">{f.amount}</span>
                <Badge
                  className={
                    f.status === "Paid" ? "bg-success text-success-foreground" :
                    f.status === "Pending" ? "bg-warning text-warning-foreground" :
                    "bg-destructive text-destructive-foreground"
                  }
                >
                  {f.status}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
