"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface AttendanceRecord {
  id: string
  userId: string
  userName: string
  date: string
  loginTime: string
  logoutTime?: string
  totalTime?: string
  profileImage?: string
}

interface AttendanceContextType {
  attendanceRecords: AttendanceRecord[]
  checkIn: (userId: string, userName: string, profileImage?: string) => void
  checkOut: (userId: string) => void
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined)

export function AttendanceProvider({ children }: { children: ReactNode }) {
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Load attendance from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("hr-attendance")
    if (stored) {
      try {
        setAttendanceRecords(JSON.parse(stored))
      } catch (e) {
        console.error("Failed to load attendance:", e)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save attendance to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("hr-attendance", JSON.stringify(attendanceRecords))
    }
  }, [attendanceRecords, isLoaded])

  const checkIn = (userId: string, userName: string, profileImage?: string) => {
    const now = new Date()
    const newRecord: AttendanceRecord = {
      id: Date.now().toString(),
      userId,
      userName,
      date: now.toLocaleDateString("en-CA"),
      loginTime: now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" }),
      profileImage,
    }
    setAttendanceRecords((prev) => [...prev, newRecord])
  }

  const checkOut = (userId: string) => {
    setAttendanceRecords((prev) =>
      prev.map((record) => {
        if (record.userId === userId && !record.logoutTime) {
          const now = new Date()
          const logoutTime = now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })

          // Calculate total time
          const [loginHour, loginMinute] = record.loginTime.split(":").map(Number)
          const [logoutHour, logoutMinute] = logoutTime.split(":").map(Number)

          const loginMinutes = loginHour * 60 + loginMinute
          const logoutMinutes = logoutHour * 60 + logoutMinute
          const diffMinutes = logoutMinutes - loginMinutes

          const hours = Math.floor(diffMinutes / 60)
          const minutes = diffMinutes % 60
          const totalTime = `${hours}h ${minutes}m`

          return { ...record, logoutTime, totalTime }
        }
        return record
      }),
    )
  }

  return (
    <AttendanceContext.Provider value={{ attendanceRecords, checkIn, checkOut }}>{children}</AttendanceContext.Provider>
  )
}

export function useAttendance() {
  const context = useContext(AttendanceContext)
  if (context === undefined) {
    throw new Error("useAttendance must be used within an AttendanceProvider")
  }
  return context
}
