"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { DashboardView } from "@/components/dashboard-view"
import { EmployeeReportView } from "@/components/employee-report-view"
import { AttendanceView } from "@/components/attendance-view"
import { DepartmentsView } from "@/components/departments-view"
import { UserApprovalView } from "@/components/user-approval-view"

export function DashboardContent() {
  const [currentView, setCurrentView] = useState<"dashboard" | "reports" | "attendance" | "departments" | "approvals">(
    "dashboard",
  )

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 overflow-auto">
        {currentView === "dashboard" && <DashboardView />}
        {currentView === "departments" && <DepartmentsView />}
        {currentView === "reports" && <EmployeeReportView />}
        {currentView === "attendance" && <AttendanceView />}
        {currentView === "approvals" && <UserApprovalView />}
      </main>
    </div>
  )
}
