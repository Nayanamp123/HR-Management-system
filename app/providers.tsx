"use client"

import type React from "react"

import { AuthProvider } from "@/lib/auth-context"
import { TaskProvider } from "@/lib/task-context"
import { AttendanceProvider } from "@/lib/attendance-context"
import { Toaster } from "@/components/ui/toaster"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <TaskProvider>
        <AttendanceProvider>
          {children}
          <Toaster />
        </AttendanceProvider>
      </TaskProvider>
    </AuthProvider>
  )
}
