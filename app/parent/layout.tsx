"use client"

import React from "react"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout role="parent">{children}</DashboardLayout>
}
