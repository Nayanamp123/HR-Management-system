"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { TaskManagement } from "@/components/task-management"
import { ReportsView } from "@/components/reports-view"
import { AuthProvider } from "@/lib/auth-context"
import { TaskProvider } from "@/lib/task-context"

export function HRDashboard() {
  return (
    <AuthProvider>
      <TaskProvider>
        <DashboardContent />
      </TaskProvider>
    </AuthProvider>
  )
}

function DashboardContent() {
  const [currentView, setCurrentView] = useState<"dashboard" | "reports">("dashboard")

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="flex-1 overflow-auto">{currentView === "dashboard" ? <TaskManagement /> : <ReportsView />}</main>
    </div>
  )
}
