"use client"

import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Building2, CheckCircle, Users, Clock, TrendingUp } from "lucide-react"

export function LandingPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">HR Management</span>
          </div>
          <Button onClick={() => router.push("/login")} size="lg">
            Login
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-6 text-balance text-5xl font-bold tracking-tight text-foreground lg:text-6xl">
            Streamline Your Workforce Management
          </h1>
          <p className="mb-8 text-pretty text-lg text-muted-foreground lg:text-xl">
            Comprehensive HR solution for task tracking, attendance monitoring, and performance analytics. Empower your
            team with efficient time management tools.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button onClick={() => router.push("/login")} size="lg" className="text-lg">
              Get Started
            </Button>
            <Button onClick={() => router.push("/register")} variant="outline" size="lg" className="text-lg">
              Create Account
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center rounded-lg border bg-card p-6 text-center shadow-sm">
            <CheckCircle className="mb-4 h-12 w-12 text-primary" />
            <h3 className="mb-2 font-semibold text-card-foreground">Task Management</h3>
            <p className="text-sm text-muted-foreground">Track and manage daily tasks with automatic time recording</p>
          </div>
          <div className="flex flex-col items-center rounded-lg border bg-card p-6 text-center shadow-sm">
            <Clock className="mb-4 h-12 w-12 text-primary" />
            <h3 className="mb-2 font-semibold text-card-foreground">Attendance Tracking</h3>
            <p className="text-sm text-muted-foreground">Monitor employee login and logout times effortlessly</p>
          </div>
          <div className="flex flex-col items-center rounded-lg border bg-card p-6 text-center shadow-sm">
            <TrendingUp className="mb-4 h-12 w-12 text-primary" />
            <h3 className="mb-2 font-semibold text-card-foreground">Analytics Dashboard</h3>
            <p className="text-sm text-muted-foreground">Visual insights into daily, weekly, and monthly performance</p>
          </div>
          <div className="flex flex-col items-center rounded-lg border bg-card p-6 text-center shadow-sm">
            <Users className="mb-4 h-12 w-12 text-primary" />
            <h3 className="mb-2 font-semibold text-card-foreground">Role-Based Access</h3>
            <p className="text-sm text-muted-foreground">Separate staff and admin controls for better management</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>© 2025 HR Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
