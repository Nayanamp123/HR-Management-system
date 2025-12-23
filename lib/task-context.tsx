"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface Task {
  id: string
  date: string
  startTime: string
  endTime?: string
  description: string
  status: "pending" | "in-progress" | "completed"
  totalHours?: string
  userId: string
  username: string
  department?: string
  assignedHours?: number
  isClaimed?: boolean
  claimedBy?: string
  claimedByName?: string
  timeStarted?: string
  profileImage?: string
}

interface TaskContextType {
  tasks: Task[]
  addTask: (task: Omit<Task, "id">) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  addDepartmentTask: (task: Omit<Task, "id" | "isClaimed">) => void
  claimTask: (taskId: string, userId: string, userName: string, profileImage?: string) => void
  getDepartmentTasks: () => Task[]
}

const TaskContext = createContext<TaskContextType | undefined>(undefined)

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("hr-tasks")
    if (stored) {
      try {
        setTasks(JSON.parse(stored))
      } catch (e) {
        console.error("Failed to load tasks:", e)
      }
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("hr-tasks", JSON.stringify(tasks))
    }
  }, [tasks, isLoaded])

  const addTask = (task: Omit<Task, "id">) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
    }
    setTasks((prev) => [...prev, newTask])
  }

  const addDepartmentTask = (task: Omit<Task, "id" | "isClaimed">) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      isClaimed: false,
    }
    setTasks((prev) => [...prev, newTask])
  }

  const claimTask = (taskId: string, userId: string, userName: string, profileImage?: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              isClaimed: true,
              claimedBy: userId,
              claimedByName: userName,
              userId,
              username: userName,
              timeStarted: new Date().toISOString(),
              profileImage,
            }
          : task,
      ),
    )
  }

  const getDepartmentTasks = () => {
    return tasks.filter((task) => !task.isClaimed && task.department)
  }

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates } : task)))
  }

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, addDepartmentTask, claimTask, getDepartmentTasks }}>
      {children}
    </TaskContext.Provider>
  )
}

export function useTasks() {
  const context = useContext(TaskContext)
  if (context === undefined) {
    throw new Error("useTasks must be used within a TaskProvider")
  }
  return context
}
