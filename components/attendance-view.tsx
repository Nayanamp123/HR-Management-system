"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { LogIn, LogOut, Clock } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import Image from "next/image"

export function AttendanceView() {
  const { user } = useAuth()
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([])
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all")
  const [employees, setEmployees] = useState<any[]>([])
  const [currentlyCheckedIn, setCurrentlyCheckedIn] = useState(false)

  useEffect(() => {
    fetchAttendance()
    if (user?.role === "admin" || user?.role === "hr") {
      fetchEmployees()
    }
  }, [user])

  const fetchAttendance = async () => {
    const response = await fetch("/api/attendance")
    const data = await response.json()
    setAttendanceRecords(data.records || [])

    // Check if current user is checked in
    if (user) {
      const today = new Date().toISOString().split("T")[0]
      const hasActiveCheckIn = data.records?.some(
        (record: any) => record.userId === user.id && record.date === today && !record.checkOut,
      )
      setCurrentlyCheckedIn(hasActiveCheckIn)
    }
  }

  const fetchEmployees = async () => {
    const response = await fetch("/api/users/approved")
    const data = await response.json()
    setEmployees(data.users || [])
  }

  const handleCheckIn = async () => {
    if (!user) return
    await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        userName: user.name,
        profileImage: user.profileImage,
        type: "check-in",
      }),
    })
    fetchAttendance()
  }

  const handleCheckOut = async () => {
    if (!user) return
    await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        userName: user.name,
        profileImage: user.profileImage,
        type: "check-out",
      }),
    })
    fetchAttendance()
  }

  // Filter records
  let filteredRecords = attendanceRecords
  if (user?.role === "admin" || user?.role === "hr") {
    if (selectedEmployeeId !== "all") {
      filteredRecords = attendanceRecords.filter((record) => record.userId === selectedEmployeeId)
    }
  } else {
    filteredRecords = attendanceRecords.filter((record) => record.userId === user?.id)
  }

  // Calculate total hours today
  const today = new Date().toISOString().split("T")[0]
  const todayRecords = filteredRecords.filter((record) => record.date === today && record.totalHours)
  const totalHoursToday = todayRecords.reduce((acc, record) => acc + (record.totalHours || 0), 0)

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance Tracking</h1>
        <p className="text-muted-foreground mt-1">
          {user?.role === "admin" || user?.role === "hr"
            ? "Monitor all employee work hours and attendance records"
            : "Monitor your work hours and attendance records"}
        </p>
      </div>

      {(user?.role === "staff" || user?.role === "part-time") && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Current Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={currentlyCheckedIn ? "default" : "secondary"} className="text-sm">
                {currentlyCheckedIn ? "Checked In" : "Checked Out"}
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Hours Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-2xl font-bold">{totalHoursToday.toFixed(1)}h</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button onClick={handleCheckIn} disabled={currentlyCheckedIn} size="sm" className="flex-1">
                <LogIn className="h-4 w-4 mr-1" />
                Check In
              </Button>
              <Button
                onClick={handleCheckOut}
                disabled={!currentlyCheckedIn}
                variant="outline"
                size="sm"
                className="flex-1 bg-transparent"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Check Out
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {(user?.role === "admin" || user?.role === "hr") && (
        <Card>
          <CardHeader>
            <CardTitle>Filter by Employee</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Select Employee</Label>
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.name} ({employee.username})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {user?.role === "admin" || user?.role === "hr" ? "Employee Attendance History" : "Attendance History"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  {(user?.role === "admin" || user?.role === "hr") && <TableHead>Employee</TableHead>}
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Total Hours</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={user?.role === "admin" || user?.role === "hr" ? 6 : 5}
                      className="text-center text-muted-foreground py-8"
                    >
                      No attendance records found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.date}</TableCell>
                      {(user?.role === "admin" || user?.role === "hr") && (
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {record.profileImage ? (
                              <Image
                                src={record.profileImage || "/placeholder.svg"}
                                alt={record.userName}
                                width={32}
                                height={32}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs">
                                {record.userName?.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span className="font-medium">{record.userName}</span>
                          </div>
                        </TableCell>
                      )}
                      <TableCell>{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : "-"}</TableCell>
                      <TableCell>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : "-"}</TableCell>
                      <TableCell>{record.totalHours ? `${record.totalHours.toFixed(2)}h` : "-"}</TableCell>
                      <TableCell>
                        <Badge variant={record.checkOut ? "default" : "secondary"}>
                          {record.checkOut ? "Completed" : "Active"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
