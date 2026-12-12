"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import {
  BarChart3Icon,
  BookOpenCheckIcon,
  CalendarRangeIcon,
  CompassIcon,
  DatabaseIcon,
  Layers3Icon,
  LogInIcon,
  LogOutIcon,
  MoonIcon,
  RotateCcwIcon,
  SigmaIcon,
  SlidersHorizontalIcon,
  SunIcon,
  UserCheckIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { toast } from "@/components/ui/toast"
import { useIsMobile } from "@/hooks/use-mobile"
import {
  getSoftPillStyle,
  WORKSPACE_COLOR_VARS,
  WorkspaceSectionId,
} from "@/lib/ras-colors"
import { CONCEPTS_DATA, TOPIC_ORDER_ITEMS } from "@/lib/ras-data"
import { ALL_DAILY_PLAN } from "@/lib/ras-plan"
import { useRasStore } from "@/lib/ras-store"
import { cn } from "@/lib/utils"

import { AuthDialog } from "./auth-dialog"
import { FormulasSourcesView } from "./formulas-sources-view"
import { OverviewView } from "./overview-view"
import { RoiScoreView } from "./roi-score-view"
import { StudyPlanView } from "./study-plan-view"
import { SubjectHubView } from "./subject-hub-view"
import { SyllabusConceptsView } from "./syllabus-concepts-view"

interface NavItem {
  id: WorkspaceSectionId
  label: string
  mobileLabel: string
  tagLabel: string
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "overview",
    label: "Command Overview",
    mobileLabel: "Overview",
    tagLabel: "Analytics",
    subtitle: "Paper at a Glance, 2013–2026 Matrix & Subject Inspector",
    icon: BarChart3Icon,
  },
  {
    id: "subject-hub",
    label: "Subject Hub",
    mobileLabel: "Subjects",
    tagLabel: "Subject Hub",
    subtitle: "Syllabus by Marks, Preference, PYQ Charts & Learning Sequence",
    icon: Layers3Icon,
  },
  {
    id: "plan",
    label: "38-Week Study Plan",
    mobileLabel: "Plan",
    tagLabel: "38W Roadmap",
    subtitle: "Everyday, Weekly & Monthly Plan + 2–3 Week Backlog Buffers",
    icon: CalendarRangeIcon,
  },
  {
    id: "syllabus",
    label: "Syllabus & 71 Concepts",
    mobileLabel: "Syllabus",
    tagLabel: "Syllabus",
    subtitle: "09-01-2026 RPSC Syllabus, Concept Cards & Recurring Topics",
    icon: BookOpenCheckIcon,
  },
  {
    id: "roi",
    label: "ROI & Score Lab",
    mobileLabel: "ROI Lab",
    tagLabel: "Strategy",
    subtitle: "Ease vs Score Calibration, 3-Round Strategy & Mock Calculator",
    icon: SlidersHorizontalIcon,
  },
  {
    id: "formulas",
    label: "Formulas & Sources",
    mobileLabel: "Formulas",
    tagLabel: "Reference",
    subtitle: "35 Night-Before Formulas, Q97 Example & Data Limits",
    icon: SigmaIcon,
  },
]

// On mobile, Subject Hub lives inside Syllabus, leaving 5 swipeable bottom options
const MOBILE_BOTTOM_ITEMS = NAV_ITEMS.filter((n) => n.id !== "subject-hub")

export function CommandShell() {
  return (
    <SidebarProvider>
      <CommandShellContent />
    </SidebarProvider>
  )
}

function CommandShellContent() {
  const { resolvedTheme, setTheme } = useTheme()
  const isMobile = useIsMobile()
  const { setOpenMobile } = useSidebar()
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const {
    user,
    syncStatus,
    getConceptStatus,
    getTopicOrderStatus,
    getDayStatus,
    resetAllData,
    logOut,
  } = useRasStore()

  const [activeTab, setActiveTab] =
    React.useState<WorkspaceSectionId>("overview")
  const [resetOpen, setResetOpen] = React.useState(false)
  const [authOpen, setAuthOpen] = React.useState(false)

  // Instagram-like horizontal swipe state on mobile
  const [dragOffsetX, setDragOffsetX] = React.useState(0)
  const [slideDir, setSlideDir] = React.useState<"left" | "right" | null>(null)
  const [transitionCount, setTransitionCount] = React.useState(0)
  const swipeRef = React.useRef<{
    startX: number
    startY: number
    startTime: number
    axis: "x" | "y" | null
    ignore: boolean
  }>({
    startX: 0,
    startY: 0,
    startTime: 0,
    axis: null,
    ignore: false,
  })

  const effectiveTab: WorkspaceSectionId = activeTab

  const switchTabAnimated = React.useCallback(
    (nextId: WorkspaceSectionId) => {
      if (nextId === effectiveTab) {
        if (isMobile) setOpenMobile(false)
        return
      }
      const currIdx = MOBILE_BOTTOM_ITEMS.findIndex((i) => i.id === effectiveTab)
      const nextIdx = MOBILE_BOTTOM_ITEMS.findIndex((i) => i.id === nextId)
      if (currIdx !== -1 && nextIdx !== -1) {
        setSlideDir(nextIdx > currIdx ? "left" : "right")
        setTransitionCount((c) => c + 1)
      } else {
        setSlideDir("left")
        setTransitionCount((c) => c + 1)
      }
      setActiveTab(nextId)
      if (isMobile) setOpenMobile(false)
      if (typeof window !== "undefined" && isMobile) {
        window.scrollTo({ top: 0, behavior: "smooth" })
      }
    },
    [effectiveTab, isMobile, setOpenMobile]
  )

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (!isMobile || e.touches.length !== 1) return
    const target = e.target as HTMLElement | null
    const ignore = Boolean(
      target?.closest(
        "input, textarea, select, [data-slot='slider'], [role='slider'], [data-slot='table-container']"
      )
    )
    const touch = e.touches[0]
    swipeRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      axis: null,
      ignore,
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (!isMobile || swipeRef.current.ignore || e.touches.length !== 1) return
    const touch = e.touches[0]
    const dx = touch.clientX - swipeRef.current.startX
    const dy = touch.clientY - swipeRef.current.startY

    if (!swipeRef.current.axis) {
      if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx) * 0.9) {
        swipeRef.current.axis = "y"
        return
      }
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        swipeRef.current.axis = "x"
      } else {
        return
      }
    }

    if (swipeRef.current.axis === "x") {
      const currIdx = MOBILE_BOTTOM_ITEMS.findIndex((i) => i.id === effectiveTab)
      const atStart = currIdx <= 0 && dx > 0
      const atEnd = currIdx >= MOBILE_BOTTOM_ITEMS.length - 1 && dx < 0
      const damped = atStart || atEnd ? dx * 0.25 : dx * 0.55
      const clamped = Math.max(-110, Math.min(110, damped))
      setDragOffsetX(clamped)
    }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!isMobile || swipeRef.current.ignore) return
    const wasHorizontal = swipeRef.current.axis === "x"
    const touch = e.changedTouches[0]
    const dx = touch ? touch.clientX - swipeRef.current.startX : 0
    const elapsed = Math.max(1, Date.now() - swipeRef.current.startTime)
    const velocity = Math.abs(dx) / elapsed

    setDragOffsetX(0)
    swipeRef.current.axis = null

    if (!wasHorizontal) return

    const currIdx = MOBILE_BOTTOM_ITEMS.findIndex((i) => i.id === effectiveTab)
    const swipedNext = dx < -55 || (dx < -25 && velocity > 0.35)
    const swipedPrev = dx > 55 || (dx > 25 && velocity > 0.35)

    if (currIdx === -1) {
      if (swipedNext) switchTabAnimated(MOBILE_BOTTOM_ITEMS[1].id)
      else if (swipedPrev) switchTabAnimated(MOBILE_BOTTOM_ITEMS[0].id)
      return
    }

    if (swipedNext && currIdx < MOBILE_BOTTOM_ITEMS.length - 1) {
      switchTabAnimated(MOBILE_BOTTOM_ITEMS[currIdx + 1].id)
    } else if (swipedPrev && currIdx > 0) {
      switchTabAnimated(MOBILE_BOTTOM_ITEMS[currIdx - 1].id)
    }
  }

  const handleTouchCancel = () => {
    setDragOffsetX(0)
    swipeRef.current.axis = null
  }

  const conceptsDone = CONCEPTS_DATA.filter(
    (c) => getConceptStatus(c.key) === "Done"
  ).length
  const stepsDone = TOPIC_ORDER_ITEMS.filter(
    (t) => getTopicOrderStatus(t.id) === "Done"
  ).length
  const daysDone = ALL_DAILY_PLAN.filter(
    (d) => getDayStatus(d.id) === "done"
  ).length
  const deferredCount = ALL_DAILY_PLAN.filter(
    (d) => getDayStatus(d.id) === "deferred"
  ).length

  const activeNav = NAV_ITEMS.find((n) => n.id === effectiveTab) ?? NAV_ITEMS[0]
  const activeColor = WORKSPACE_COLOR_VARS[effectiveTab]

  return (
    <>
      <Sidebar variant="inset">
        <SidebarHeader className="gap-2 p-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-primary-foreground shadow-xs transition-colors"
              style={{ backgroundColor: activeColor }}
            >
              <CompassIcon className="size-5" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-bold tracking-tight">
                RAS Prelims 2027
              </span>
              <span className="truncate text-xs text-muted-foreground">
                Command Centre &amp; Plan
              </span>
            </div>
          </div>
          <div className="mt-1 flex flex-col gap-1.5 rounded-lg border bg-card p-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Core Steps</span>
              <span className="font-mono font-semibold tabular-nums">
                {stepsDone}/{TOPIC_ORDER_ITEMS.length}
              </span>
            </div>
            <Progress
              value={Math.round((stepsDone / TOPIC_ORDER_ITEMS.length) * 100)}
            />
            <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground">
              <span>{daysDone}/261 days done</span>
              <span>{conceptsDone}/71 cards</span>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspaces</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon
                  const isActive = effectiveTab === item.id
                  const itemColor = WORKSPACE_COLOR_VARS[item.id]
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={isActive}
                        onClick={() => switchTabAnimated(item.id)}
                        style={isActive ? getSoftPillStyle(itemColor) : undefined}
                        className={cn(
                          "transition-all",
                          isActive && "border font-semibold shadow-2xs"
                        )}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.id === "subject-hub" && (
                        <SidebarMenuBadge>11</SidebarMenuBadge>
                      )}
                      {item.id === "plan" && deferredCount > 0 && (
                        <SidebarMenuBadge>{deferredCount}</SidebarMenuBadge>
                      )}
                      {item.id === "syllabus" && (
                        <SidebarMenuBadge>
                          {conceptsDone}/71
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Study Horizon</SidebarGroupLabel>
            <SidebarGroupContent className="px-2">
              <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/40 p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Kickoff</span>
                  <span className="font-mono font-medium">14 Dec 2026</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Target End</span>
                  <span className="font-mono font-medium">31 Aug 2027</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <Badge variant="outline">38 Weeks</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Backlog Cadence</span>
                  <span className="font-medium">Every 2–3 wks</span>
                </div>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="gap-2 p-3">
          {user ? (
            <div className="flex flex-col gap-2 rounded-lg border bg-card p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate font-semibold">{user.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {user.email}
                  </div>
                </div>
                <Badge variant="outline" style={getSoftPillStyle("var(--success)")}>
                  Synced
                </Badge>
              </div>
              <Button
                variant="outline"
                size="xs"
                className="w-full"
                onClick={async () => {
                  await logOut()
                  toast.add({
                    title: "Logged out",
                    description: "Switched back to local guest mode.",
                  })
                }}
              >
                <LogOutIcon data-icon="inline-start" />
                Log Out
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => setAuthOpen(true)}
            >
              <LogInIcon data-icon="inline-start" />
              Sign In / Login
            </Button>
          )}

          <Dialog open={resetOpen} onOpenChange={setResetOpen}>
            <DialogTrigger
              render={
                <Button variant="outline" size="sm" className="w-full" />
              }
            >
              <RotateCcwIcon data-icon="inline-start" />
              Reset Saved Progress
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reset all saved RAS progress?</DialogTitle>
                <DialogDescription>
                  This clears all checked daily tasks, Topic Order steps, Concept
                  Card statuses, syllabus checkboxes, custom Ease/Hours edits,
                  and logged mock test scores from your Neon PostgreSQL database
                  and browser cache.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={() => {
                    resetAllData()
                    setResetOpen(false)
                    toast.add({
                      title: "Progress reset",
                      description: "Restored clean RAS Prelims 2027 defaults.",
                    })
                  }}
                >
                  Yes, Reset All
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0 overflow-x-clip">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-3 backdrop-blur-sm sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-5" />
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="truncate text-sm font-semibold sm:text-base">
                  {activeNav.label}
                </h1>
                <Badge
                  variant="outline"
                  style={getSoftPillStyle(activeColor)}
                  className="shrink-0"
                >
                  {activeNav.tagLabel}
                </Badge>
              </div>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                {activeNav.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="outline"
                      size="sm"
                      style={getSoftPillStyle(
                        syncStatus === "synced"
                          ? "var(--success)"
                          : syncStatus === "offline"
                            ? "var(--destructive)"
                            : "var(--nav-overview)"
                      )}
                    />
                  }
                >
                  <UserCheckIcon data-icon="inline-start" />
                  <span className="max-w-20 truncate sm:max-w-32">
                    {user.name}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                    <DropdownMenuItem disabled>
                      <DatabaseIcon />
                      {syncStatus === "synced"
                        ? "Postgres Synced"
                        : syncStatus === "saving"
                          ? "Saving to DB..."
                          : syncStatus === "loading"
                            ? "Loading DB..."
                            : "Offline Cache"}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={async () => {
                        await logOut()
                        toast.add({
                          title: "Logged out",
                          description: "Switched back to local guest mode.",
                        })
                      }}
                    >
                      <LogOutIcon />
                      Log Out
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAuthOpen(true)}
              >
                <LogInIcon data-icon="inline-start" />
                <span className="sm:hidden">Login</span>
                <span className="hidden sm:inline">Sign In / Login</span>
              </Button>
            )}
            <Badge variant="outline" className="hidden lg:inline-flex">
              RPSC Syllabus 09-01-2026
            </Badge>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Toggle color theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {mounted && resolvedTheme === "dark" ? (
                <SunIcon />
              ) : (
                <MoonIcon />
              )}
            </Button>
          </div>
        </header>

        <main
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          className="min-w-0 flex-1 overflow-x-hidden p-3 pb-24 sm:p-6 md:pb-6"
        >
          <div
            key={isMobile ? `${effectiveTab}-${transitionCount}` : effectiveTab}
            style={
              isMobile && dragOffsetX !== 0
                ? {
                    transform: `translate3d(${dragOffsetX}px, 0, 0)`,
                    opacity: Math.max(0.75, 1 - Math.abs(dragOffsetX) / 360),
                    transition: "none",
                  }
                : undefined
            }
            className={cn(
              "mx-auto w-full min-w-0 max-w-7xl transition-transform duration-200 ease-out",
              isMobile && slideDir === "left" && "animate-insta-left",
              isMobile && slideDir === "right" && "animate-insta-right"
            )}
          >
            {effectiveTab === "overview" && <OverviewView />}
            {effectiveTab === "subject-hub" && <SubjectHubView />}
            {effectiveTab === "plan" && <StudyPlanView />}
            {effectiveTab === "syllabus" && <SyllabusConceptsView />}
            {effectiveTab === "roi" && <RoiScoreView />}
            {effectiveTab === "formulas" && <FormulasSourcesView />}
          </div>
        </main>

        {/* Thumb-friendly 5-item Mobile Bottom Navigation Bar with Instagram-style story indicator */}
        <nav
          aria-label="Mobile workspace navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-1.5 pt-1 pb-[calc(0.375rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
        >
          {/* 5-segment Story/Swipe Indicator */}
          <div className="mb-1 grid grid-cols-5 gap-1 px-1">
            {MOBILE_BOTTOM_ITEMS.map((item) => {
              const isActive = effectiveTab === item.id
              const colorVar = WORKSPACE_COLOR_VARS[item.id]
              return (
                <span
                  key={item.id}
                  className="h-0.5 rounded-full transition-all duration-200"
                  style={{
                    backgroundColor: isActive ? colorVar : "var(--border)",
                    opacity: isActive ? 1 : 0.5,
                  }}
                />
              )
            })}
          </div>

          <div className="grid grid-cols-5 gap-1">
            {MOBILE_BOTTOM_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = effectiveTab === item.id
              const colorVar = WORKSPACE_COLOR_VARS[item.id]
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTabAnimated(item.id)}
                  style={isActive ? getSoftPillStyle(colorVar) : undefined}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-0.5 rounded-lg border py-1.5 text-[11px] font-medium transition-all",
                    isActive
                      ? "font-semibold shadow-2xs"
                      : "border-transparent text-muted-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  <span className="truncate">{item.mobileLabel}</span>
                  {item.id === "plan" && deferredCount > 0 && (
                    <span
                      className="absolute top-0.5 right-1.5 flex size-4 items-center justify-center rounded-full text-[9px] font-bold text-primary-foreground"
                      style={{ backgroundColor: colorVar }}
                    >
                      {deferredCount}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </nav>

        <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      </SidebarInset>
    </>
  )
}
