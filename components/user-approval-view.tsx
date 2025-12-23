"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CheckCircle } from "lucide-react"
import Image from "next/image"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export function UserApprovalView() {
  const [pendingUsers, setPendingUsers] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [approvalData, setApprovalData] = useState({
    hourlyRate: "",
    allocatedHours: "",
  })

  useEffect(() => {
    fetchPendingUsers()
  }, [])

  const fetchPendingUsers = async () => {
    const response = await fetch("/api/users/pending")
    const data = await response.json()
    setPendingUsers(data.users || [])
  }

  const handleApprove = async (user: any) => {
    if (user.role === "part-time") {
      setSelectedUser(user)
    } else {
      await approveUser(user.id, null, null)
    }
  }

  const approveUser = async (userId: string, hourlyRate: number | null, allocatedHours: number | null) => {
    const response = await fetch("/api/users/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, hourlyRate, allocatedHours }),
    })

    if (response.ok) {
      fetchPendingUsers()
      setSelectedUser(null)
      setApprovalData({ hourlyRate: "", allocatedHours: "" })
    }
  }

  const handlePartTimeApproval = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedUser) {
      await approveUser(
        selectedUser.id,
        Number.parseFloat(approvalData.hourlyRate),
        Number.parseInt(approvalData.allocatedHours),
      )
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">User Approvals</h1>
        <p className="text-muted-foreground mt-1">Review and approve pending user registrations</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals</CardTitle>
          <CardDescription>Users waiting for admin approval</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingUsers.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No pending approvals</p>
          ) : (
            <div className="space-y-4">
              {pendingUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    {user.profileImage ? (
                      <Image
                        src={user.profileImage || "/placeholder.svg"}
                        alt={user.name}
                        width={48}
                        height={48}
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-lg font-medium">{user.name.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">@{user.username}</p>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {user.role}
                    </Badge>
                  </div>
                  <Button onClick={() => handleApprove(user)} size="sm">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Part-time employee approval dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Part-time Employee</DialogTitle>
            <DialogDescription>Set hourly rate and allocated hours for {selectedUser?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePartTimeApproval} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
              <Input
                id="hourlyRate"
                type="number"
                step="0.01"
                value={approvalData.hourlyRate}
                onChange={(e) => setApprovalData({ ...approvalData, hourlyRate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="allocatedHours">Allocated Hours per Week</Label>
              <Input
                id="allocatedHours"
                type="number"
                value={approvalData.allocatedHours}
                onChange={(e) => setApprovalData({ ...approvalData, allocatedHours: e.target.value })}
                required
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => setSelectedUser(null)}>
                Cancel
              </Button>
              <Button type="submit">Approve</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
