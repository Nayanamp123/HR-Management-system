"use client"

import { LayoutDashboard, FileText, LogOut, Clock, Briefcase, UserCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import Image from "next/image"

interface SidebarProps {
  currentView: "dashboard" | "reports" | "attendance" | "departments" | "approvals"
  onViewChange: (view: "dashboard" | "reports" | "attendance" | "departments" | "approvals") => void
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  if (!user) {
    return (
      <div className="w-64 border-r bg-card flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  const isAdmin = user.role === "admin"
  const isHR = user.role === "hr"
  const canViewReports = isAdmin || isHR

  return (
    <div className="w-64 border-r bg-card flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b">
        <div className="flex flex-col items-center gap-3">
          <Image src="/images/logo.jpg" alt="Stilli Ads Logo" width={120} height={120} className="rounded-lg" />
          <div className="text-center">
            <h1 className="font-semibold text-base">STILLI ADS</h1>
            <p className="text-xs text-muted-foreground">Media & Marketing Agency</p>
          </div>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b bg-muted/30">
        <div className="flex items-center gap-3">
          {user.profileImage ? (
            <Image
              src={user.profileImage || "/placeholder.svg"}
              alt={user.name}
              width={40}
              height={40}
              className="rounded-full object-cover border-2 border-primary/20"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/30">
              <span className="text-sm font-medium text-primary">{user.name.charAt(0).toUpperCase()}</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        <Button
          variant={currentView === "dashboard" ? "secondary" : "ghost"}
          className={cn(
            "w-full justify-start",
            currentView === "dashboard" && "bg-primary/10 text-primary hover:bg-primary/20",
          )}
          onClick={() => onViewChange("dashboard")}
        >
          <LayoutDashboard className="w-4 h-4 mr-3" />
          Dashboard
        </Button>

        {(user.role === "staff" || user.role === "part-time" || isAdmin) && (
          <Button
            variant={currentView === "departments" ? "secondary" : "ghost"}
            className={cn(
              "w-full justify-start",
              currentView === "departments" && "bg-primary/10 text-primary hover:bg-primary/20",
            )}
            onClick={() => onViewChange("departments")}
          >
            <Briefcase className="w-4 h-4 mr-3" />
            {isAdmin ? "Manage Tasks" : "My Tasks"}
          </Button>
        )}

        {isAdmin && (
          <Button
            variant={currentView === "approvals" ? "secondary" : "ghost"}
            className={cn(
              "w-full justify-start",
              currentView === "approvals" && "bg-primary/10 text-primary hover:bg-primary/20",
            )}
            onClick={() => onViewChange("approvals")}
          >
            <UserCheck className="w-4 h-4 mr-3" />
            User Approvals
          </Button>
        )}

        {canViewReports && (
          <Button
            variant={currentView === "reports" ? "secondary" : "ghost"}
            className={cn(
              "w-full justify-start",
              currentView === "reports" && "bg-primary/10 text-primary hover:bg-primary/20",
            )}
            onClick={() => onViewChange("reports")}
          >
            <FileText className="w-4 h-4 mr-3" />
            Employee Reports
          </Button>
        )}

        {canViewReports && (
          <Button
            variant={currentView === "attendance" ? "secondary" : "ghost"}
            className={cn(
              "w-full justify-start",
              currentView === "attendance" && "bg-primary/10 text-primary hover:bg-primary/20",
            )}
            onClick={() => onViewChange("attendance")}
          >
            <Clock className="w-4 h-4 mr-3" />
            Attendance
          </Button>
        )}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t">
        <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  )
}
