"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DollarSign, CheckCircle, Clock, CreditCard } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { supabase } from "@/lib/supabase" // Connection to Supabase

export default function ParentFeesPage() {
  const [mounted, setMounted] = useState(false)
  const [feeHistory, setFeeHistory] = useState<any[]>([])
  const { user } = useAuth()

  useEffect(() => {
    setMounted(true)
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const { data, error } = await supabase.from("fees").select("*")
      if (error) {
        console.error("Error fetching fees:", error)
      } else {
        setFeeHistory(data || [])
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Prevent Radix hydration mismatched
  if (!mounted) return null

  const handlePayNow = () => {
    const pendingFees = feeHistory.filter(f => f.status === "Pending")
    if (pendingFees.length === 0) {
      alert("No pending fees to pay.")
      return
    }

    const totalToPay = pendingFees.reduce((acc, curr) => acc + (curr.amount || 0), 0)

    // Simulate payment locally. To persist, add supabase.from('fees').update() call.
    setFeeHistory(prev => prev.map(f => ({
      ...f,
      status: "Paid",
      paidDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    })))

    alert(`Successfully paid $${totalToPay.toLocaleString()}`)
  }

  const totalDue = feeHistory.reduce((acc, curr) => acc + (curr.amount || 0), 0)
  const paid = feeHistory.filter(f => f.status === "Paid").reduce((acc, curr) => acc + (curr.amount || 0), 0)
  const pending = feeHistory.filter(f => f.status === "Pending").reduce((acc, curr) => acc + (curr.amount || 0), 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Fees Status</h1>
          <p className="text-sm text-muted-foreground">{"Emily Chen's fee payments and outstanding balance"}</p>
        </div>
        <Button className="gap-2" onClick={handlePayNow} disabled={pending === 0}>
          <CreditCard className="h-4 w-4" />
          Pay Now ${pending > 0 ? pending.toLocaleString() : ""}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Billed" value={`$${totalDue.toLocaleString()}`} icon={DollarSign} iconClassName="bg-primary" />
        <StatCard title="Total Paid" value={`$${paid.toLocaleString()}`} icon={CheckCircle} iconClassName="bg-success" />
        <StatCard title="Pending" value={`$${pending.toLocaleString()}`} icon={Clock} iconClassName="bg-warning" />
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Payment History</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {feeHistory.length === 0 ? (
               <p className="text-sm text-muted-foreground py-2 text-center">No fee history found.</p>
          ) : feeHistory.map((f, i) => (
            <div key={f.id || i} className="flex items-center justify-between rounded-lg border border-border/50 p-4">
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{f.description || "School Fee"}</p>
                <p className="text-xs text-muted-foreground">{f.term || "Term"} - Due: {f.dueDate || "N/A"}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-foreground">${(f.amount || 0).toLocaleString()}</span>
                <Badge
                  className={
                    f.status === "Paid" ? "bg-success text-success-foreground" :
                      "bg-warning text-warning-foreground"
                  }
                >
                  {f.status || "Pending"}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
