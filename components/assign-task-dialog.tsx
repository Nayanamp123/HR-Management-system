"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const DM_CATEGORIES = ["DM Documentation", "Lead Generation", "Web Design"]

interface AssignTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onTaskAssigned?: () => void
}

export function AssignTaskDialog({ open, onOpenChange, onTaskAssigned }: AssignTaskDialogProps) {
  const [employees, setEmployees] = useState<any[]>([])
  const [formData, setFormData] = useState({
    description: "",
    category: DM_CATEGORIES[0],
    assignedHours: "",
    employeeId: "",
  })

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    const response = await fetch("/api/users/approved")
    const data = await response.json()
    setEmployees(data.users || [])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const selectedEmployee = employees.find((emp) => emp.id === formData.employeeId)
    if (!selectedEmployee) return

    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: formData.description,
        assignedToUserId: selectedEmployee.id,
        assignedToUserName: selectedEmployee.name,
        category: formData.category,
        assignedHours: Number.parseFloat(formData.assignedHours),
        profileImage: selectedEmployee.profileImage,
      }),
    })

    if (response.ok) {
      setFormData({ description: "", category: DM_CATEGORIES[0], assignedHours: "", employeeId: "" })
      onOpenChange(false)
      if (onTaskAssigned) onTaskAssigned()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Task to Employee</DialogTitle>
          <DialogDescription>Select an employee and assign a Digital Marketing task</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="employee">Select Employee</Label>
            <Select
              value={formData.employeeId}
              onValueChange={(value) => setFormData({ ...formData, employeeId: value })}
            >
              <SelectTrigger id="employee">
                <SelectValue placeholder="Choose employee..." />
              </SelectTrigger>
              <SelectContent>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.name} ({emp.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DM_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Task Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the task..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hours">Assigned Hours</Label>
            <Input
              id="hours"
              type="number"
              step="0.5"
              min="0.5"
              placeholder="e.g., 8"
              value={formData.assignedHours}
              onChange={(e) => setFormData({ ...formData, assignedHours: e.target.value })}
              required
            />
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Assign Task</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
