"use client"

import * as React from "react"
import {
  ArchiveRestoreIcon,
  CalendarCheck2Icon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  FilterIcon,
  ListChecksIcon,
  MapIcon,
  RotateCcwIcon,
  SearchIcon,
  ShieldAlertIcon,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShineBorder } from "@/components/ui/shine-border"
import { toast } from "@/components/ui/toast"
import {
  DAY_TYPE_COLOR_VARS,
  getLeftAccentStyle,
  getSoftPillStyle,
  resolveSubjectIdFromLabel,
  SUBJECT_COLOR_VARS,
} from "@/lib/ras-colors"
import {
  STUDY_ORDER_BLOCKS,
  STUDY_RULES,
  StudyStatus,
  TOPIC_ORDER_ITEMS,
} from "@/lib/ras-data"
import {
  ALL_DAILY_PLAN,
  ALL_MONTHLY_TARGETS,
  ALL_WEEKLY_TARGETS,
  DayCompletionStatus,
  DayPlanType,
} from "@/lib/ras-plan"
import { useRasStore } from "@/lib/ras-store"
import { cn } from "@/lib/utils"
import { DailyTaskChecklist } from "./daily-task-checklist"
import { WeeklyJourneyMap } from "./weekly-journey-map"

const MONTH_FILTER_ITEMS = [
  { label: "All 9 Months (Dec 26 – Aug 27)", value: "all" },
  ...ALL_MONTHLY_TARGETS.map((m) => ({
    label: `${m.monthLabel} (${m.weeksCovered})`,
    value: m.monthKey,
  })),
]

const WEEK_FILTER_ITEMS = [
  { label: "All 38 Weeks", value: "all" },
  ...ALL_WEEKLY_TARGETS.map((w) => ({
    label: `Week ${w.weekNumber} (${w.dateRangeLabel})`,
    value: String(w.weekNumber),
  })),
]

const DAY_TYPE_ITEMS = [
  { label: "All Day Types", value: "all" },
  { label: "Core Study Days", value: "study" },
  { label: "Backlog & Buffer Days", value: "backlog" },
  { label: "Mock Test Days", value: "mock" },
  { label: "Revision Sprint Days", value: "revision" },
]

const TOPIC_STATUS_ITEMS = [
  { label: "Not started", value: "Not started" },
  { label: "In progress", value: "In progress" },
  { label: "Done", value: "Done" },
]

const DAY_TYPE_LABELS: Record<DayPlanType, string> = {
  study: "Study",
  backlog: "Backlog Buffer",
  mock: "Mock Test",
  revision: "Revision",
}

function getLocalIsoToday(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function formatFriendlyLocalDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number)
  if (!y || !m || !d) return isoDate
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function StudyPlanView() {
  const {
    getDayStatus,
    setDayStatus,
    getTopicOrderStatus,
    setTopicOrderStatus,
  } = useRasStore()

  const [activeTab, setActiveTab] = React.useState<string>("daily")
  const [isMapOpen, setIsMapOpen] = React.useState<boolean>(true)
  const [monthFilter, setMonthFilter] = React.useState<string>("2026-12")
  const [weekFilter, setWeekFilter] = React.useState<string>("all")
  const [dayTypeFilter, setDayTypeFilter] = React.useState<string>("all")
  const [searchQuery, setSearchQuery] = React.useState<string>("")

  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const todayIso = mounted ? getLocalIsoToday() : "2026-12-14"
  const firstPlanDay = ALL_DAILY_PLAN[0]
  const lastPlanDay = ALL_DAILY_PLAN[ALL_DAILY_PLAN.length - 1]
  const isBeforePlanStart = Boolean(firstPlanDay && todayIso < firstPlanDay.id)
  const isAfterPlanEnd = Boolean(lastPlanDay && todayIso > lastPlanDay.id)

  const currentDateTarget = React.useMemo(() => {
    const exactMatch = ALL_DAILY_PLAN.find((d) => d.id === todayIso)
    if (exactMatch) return exactMatch
    if (firstPlanDay && todayIso < firstPlanDay.id) return firstPlanDay
    return (
      ALL_DAILY_PLAN.find((d) => getDayStatus(d.id) !== "done") ?? firstPlanDay
    )
  }, [firstPlanDay, getDayStatus, todayIso])

  const daysUntilStart = React.useMemo(() => {
    if (!isBeforePlanStart || !firstPlanDay) return 0
    const [ty, tm, td] = todayIso.split("-").map(Number)
    const [sy, sm, sd] = firstPlanDay.id.split("-").map(Number)
    const todayUtc = Date.UTC(ty, tm - 1, td)
    const startUtc = Date.UTC(sy, sm - 1, sd)
    return Math.max(0, Math.round((startUtc - todayUtc) / 86400000))
  }, [firstPlanDay, isBeforePlanStart, todayIso])

  const totalDays = ALL_DAILY_PLAN.length
  const completedDaysCount = ALL_DAILY_PLAN.filter(
    (d) => getDayStatus(d.id) === "done"
  ).length
  const deferredDays = React.useMemo(
    () => ALL_DAILY_PLAN.filter((d) => getDayStatus(d.id) === "deferred"),
    [getDayStatus]
  )

  const topicOrderDoneCount = TOPIC_ORDER_ITEMS.filter(
    (t) => getTopicOrderStatus(t.id) === "Done"
  ).length

  const totalPlannedHours = React.useMemo(
    () => Math.round(ALL_DAILY_PLAN.reduce((sum, d) => sum + d.targetHours, 0)),
    []
  )

  const filteredDays = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return ALL_DAILY_PLAN.filter((d) => {
      if (monthFilter !== "all" && d.monthKey !== monthFilter) return false
      if (weekFilter !== "all" && String(d.weekNumber) !== weekFilter)
        return false
      if (dayTypeFilter !== "all" && d.dayType !== dayTypeFilter) return false
      if (q) {
        const hay =
          `${d.dateLabel} ${d.primarySubject} ${d.primaryTitle} ${d.primaryDetails} ${d.dailyReasoningTask} ${d.dailyCurrentAffairsTask}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [monthFilter, weekFilter, dayTypeFilter, searchQuery])

  const backlogDaysSchedule = React.useMemo(
    () => ALL_DAILY_PLAN.filter((d) => d.dayType === "backlog"),
    []
  )

  const handleDayAction = (dayId: string, next: DayCompletionStatus) => {
    setDayStatus(dayId, next)
    if (next === "done") {
      toast.add({
        title: "Day completed",
        description: `Marked ${dayId} as completed.`,
        type: "success",
      })
    } else if (next === "deferred") {
      toast.add({
        title: "Added to Backlog Queue",
        description: `${dayId} queued for your next 2–3 week Backlog Buffer.`,
        type: "warning",
      })
    }
  }

  const toggleModeButton = (
    <button
      type="button"
      onClick={() => setIsMapOpen((prev) => !prev)}
      className="relative inline-flex w-fit shrink-0 cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-violet-500/30 bg-gradient-to-r from-violet-500/15 via-fuchsia-500/12 to-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs transition-transform hover:scale-[1.02] active:scale-[0.98]"
    >
      <ShineBorder
        borderWidth={1.5}
        duration={8}
        shineColor={["#8b5cf6", "#ec4899", "#f59e0b"]}
      />
      {isMapOpen ? (
        <>
          <ListChecksIcon className="size-3.5 text-violet-600 dark:text-violet-300" />
          <span>Text View</span>
        </>
      ) : (
        <>
          <MapIcon className="size-3.5 text-violet-600 dark:text-violet-300" />
          <span>Map Journey</span>
        </>
      )}
    </button>
  )

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {isMapOpen ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle>Learning Journey Map</CardTitle>
            {toggleModeButton}
          </CardHeader>
          <CardContent className="px-3 sm:px-6">
            <WeeklyJourneyMap
              onSelectWeek={(weekNum) => {
                setMonthFilter("all")
                setWeekFilter(String(weekNum))
                setDayTypeFilter("all")
                setSearchQuery("")
                setIsMapOpen(false)
                setActiveTab("daily")
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground sm:text-base">
              38-Week Planner
            </span>
            {toggleModeButton}
          </div>
      {/* Top 38-Week Plan Summary Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
        <Card size="sm" style={getLeftAccentStyle("var(--nav-plan)")}>
          <CardHeader className="pb-1">
            <CardDescription>38-Week Horizon</CardDescription>
            <CardTitle className="text-base font-bold tabular-nums sm:text-xl">
              14 Dec 26 – 31 Aug 27
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Progress value={Math.round((completedDaysCount / totalDays) * 100)}>
              <ProgressLabel className="text-[11px] font-normal text-muted-foreground sm:text-xs">
                {completedDaysCount}/{totalDays} days
              </ProgressLabel>
              <ProgressValue />
            </Progress>
          </CardContent>
        </Card>

        <Card size="sm" style={getLeftAccentStyle("var(--nav-overview)")}>
          <CardHeader className="pb-1">
            <CardDescription>ras-study-order Steps</CardDescription>
            <CardTitle className="text-base font-bold tabular-nums sm:text-xl">
              {topicOrderDoneCount} / {TOPIC_ORDER_ITEMS.length} Steps
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Progress
              value={Math.round(
                (topicOrderDoneCount / TOPIC_ORDER_ITEMS.length) * 100
              )}
            >
              <ProgressLabel className="text-[11px] font-normal text-muted-foreground sm:text-xs">
                Blocks 1–6
              </ProgressLabel>
              <ProgressValue />
            </Progress>
          </CardContent>
        </Card>

        <Card size="sm" style={getLeftAccentStyle("var(--nav-formulas)")}>
          <CardHeader className="pb-1">
            <CardDescription>Backlog Buffers</CardDescription>
            <CardTitle className="text-base font-bold tabular-nums sm:text-xl">
              {backlogDaysSchedule.length} Days
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
            <span>Every 2–3 wks</span>
            <Badge
              variant={deferredDays.length > 0 ? "destructive" : "secondary"}
            >
              {deferredDays.length} queued
            </Badge>
          </CardContent>
        </Card>

        <Card size="sm" style={getLeftAccentStyle("var(--nav-syllabus)")}>
          <CardHeader className="pb-1">
            <CardDescription>Total Plan Effort</CardDescription>
            <CardTitle className="flex items-center gap-1.5 text-base font-bold tabular-nums sm:text-xl">
              <ClockIcon className="size-4 text-muted-foreground" />
              {totalPlannedHours.toLocaleString()} hrs
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            6 blocks + 3 sprints + 12 mocks
          </CardContent>
        </Card>
      </div>

      {/* Current Date Target Spotlight */}
      {currentDateTarget &&
        (() => {
          const targetStatus = getDayStatus(currentDateTarget.id)
          const targetDone = targetStatus === "done"
          const targetSubjectId = resolveSubjectIdFromLabel(
            currentDateTarget.primarySubject
          )
          const targetAccent = targetSubjectId
            ? SUBJECT_COLOR_VARS[targetSubjectId]
            : DAY_TYPE_COLOR_VARS[currentDateTarget.dayType]

          return (
            <Card
              size="sm"
              className="transition-shadow hover:shadow-md"
              style={getLeftAccentStyle(targetAccent)}
            >
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={getSoftPillStyle(targetAccent)}
                    >
                      <CalendarCheck2Icon className="size-3.5" />
                      {mounted && isBeforePlanStart
                        ? `Current Date: ${formatFriendlyLocalDate(todayIso)} · Day 1 Preview`
                        : mounted && isAfterPlanEnd
                          ? `Current Date: ${formatFriendlyLocalDate(todayIso)} · Next Open Target`
                          : `Today's Target · ${currentDateTarget.dateLabel}`}
                    </span>
                    {mounted && isBeforePlanStart && (
                      <Badge variant="outline" className="text-[11px]">
                        Starts {currentDateTarget.dateLabel} (
                        {daysUntilStart === 1
                          ? "Tomorrow"
                          : `in ${daysUntilStart} days`}
                        )
                      </Badge>
                    )}
                    <Badge variant="secondary" className="text-[11px]">
                      W{currentDateTarget.weekNumber} ·{" "}
                      {currentDateTarget.blockOrder}
                    </Badge>
                    <Badge variant="outline" className="text-[11px] font-mono">
                      {currentDateTarget.targetHours.toFixed(1)}h
                    </Badge>
                    <Badge
                      variant={
                        targetStatus === "done"
                          ? "default"
                          : targetStatus === "deferred"
                            ? "destructive"
                            : "outline"
                      }
                      className="text-[11px]"
                    >
                      {targetStatus === "done"
                        ? "Completed"
                        : targetStatus === "deferred"
                          ? "Backlog"
                          : DAY_TYPE_LABELS[currentDateTarget.dayType]}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={targetDone ? "secondary" : "default"}
                      onClick={() =>
                        handleDayAction(
                          currentDateTarget.id,
                          targetDone ? "pending" : "done"
                        )
                      }
                    >
                      <CheckCircle2Icon data-icon="inline-start" />
                      {targetDone ? "Completed" : "Mark Done"}
                    </Button>
                    {targetStatus !== "done" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleDayAction(
                            currentDateTarget.id,
                            targetStatus === "deferred" ? "pending" : "deferred"
                          )
                        }
                      >
                        {targetStatus === "deferred" ? "Restore" : "Defer"}
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={targetDone}
                  onClick={() =>
                    handleDayAction(
                      currentDateTarget.id,
                      targetDone ? "pending" : "done"
                    )
                  }
                  className="group flex flex-col gap-1 rounded-lg border bg-muted/30 p-3 text-left transition-colors hover:bg-muted/60"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold"
                      style={getSoftPillStyle(targetAccent)}
                    >
                      {currentDateTarget.primarySubject}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Tap topic to {targetDone ? "undo" : "strike off"}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "text-sm font-semibold sm:text-base transition-colors",
                      targetDone &&
                        "text-muted-foreground line-through decoration-2"
                    )}
                  >
                    {currentDateTarget.primaryTitle}
                  </p>
                </button>

                <DailyTaskChecklist
                  day={currentDateTarget}
                  dayDone={targetDone}
                  idPrefix="pl"
                />
              </CardContent>
            </Card>
          )
        })()}

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-col gap-4"
      >
        <TabsList className="h-auto! w-full flex-wrap justify-start gap-1 sm:w-fit">
          <TabsTrigger value="daily">
            <CalendarDaysIcon />
            Daily ({totalDays}d)
          </TabsTrigger>
          <TabsTrigger value="weekly">
            <ListChecksIcon />
            Weekly (38w)
          </TabsTrigger>
          <TabsTrigger value="monthly">
            <ClockIcon />
            Monthly (9m)
          </TabsTrigger>
          <TabsTrigger value="study-order">
            <CheckCircle2Icon />
            Study Order (34)
          </TabsTrigger>
          <TabsTrigger value="backlog">
            <ArchiveRestoreIcon />
            Backlog ({deferredDays.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: DAILY PLAN */}
        <TabsContent value="daily" className="flex flex-col gap-4">
          <Card>
            <CardHeader className="border-b">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <CardTitle>Everyday Execution Plan</CardTitle>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
                  <InputGroup className="w-full lg:w-52">
                    <InputGroupAddon>
                      <SearchIcon />
                    </InputGroupAddon>
                    <InputGroupInput
                      placeholder="Search topic or date..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </InputGroup>

                  <Select
                    items={MONTH_FILTER_ITEMS}
                    value={monthFilter}
                    onValueChange={(val) => {
                      if (val) {
                        setMonthFilter(val)
                        setWeekFilter("all")
                      }
                    }}
                  >
                    <SelectTrigger className="w-full lg:w-52">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {MONTH_FILTER_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Select
                    items={WEEK_FILTER_ITEMS}
                    value={weekFilter}
                    onValueChange={(val) => {
                      if (val) setWeekFilter(val)
                    }}
                  >
                    <SelectTrigger className="w-full lg:w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {WEEK_FILTER_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Select
                    items={DAY_TYPE_ITEMS}
                    value={dayTypeFilter}
                    onValueChange={(val) => {
                      if (val) setDayTypeFilter(val)
                    }}
                  >
                    <SelectTrigger className="w-full lg:w-44">
                      <FilterIcon className="text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {DAY_TYPE_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  Showing{" "}
                  <strong className="text-foreground">
                    {filteredDays.length}
                  </strong>{" "}
                  of {totalDays} days
                </span>
                {monthFilter !== "all" ||
                weekFilter !== "all" ||
                dayTypeFilter !== "all" ||
                searchQuery ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMonthFilter("all")
                      setWeekFilter("all")
                      setDayTypeFilter("all")
                      setSearchQuery("")
                    }}
                  >
                    <RotateCcwIcon data-icon="inline-start" />
                    Show all 261 days
                  </Button>
                ) : null}
              </div>

              {/* Mobile Daily Plan Cards */}
              <div className="flex flex-col gap-3 md:hidden">
                {filteredDays.map((day) => {
                  const status = getDayStatus(day.id)
                  const subjColor =
                    day.dayType === "backlog" || day.dayType === "mock"
                      ? DAY_TYPE_COLOR_VARS[day.dayType]
                      : SUBJECT_COLOR_VARS[
                          resolveSubjectIdFromLabel(day.primarySubject)
                        ]
                  const dayTypeColor = DAY_TYPE_COLOR_VARS[day.dayType]

                  return (
                    <div
                      key={day.id}
                      style={getLeftAccentStyle(subjColor)}
                      className={cn(
                        "flex flex-col gap-2.5 rounded-xl border bg-card p-3.5",
                        status === "done" && "opacity-75"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-mono text-xs font-semibold">
                          {day.dateLabel}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline">W{day.weekNumber}</Badge>
                          <Badge
                            variant="outline"
                            style={getSoftPillStyle(dayTypeColor)}
                          >
                            {DAY_TYPE_LABELS[day.dayType]}
                          </Badge>
                          <Badge variant="secondary" className="font-mono">
                            {day.targetHours.toFixed(1)}h
                          </Badge>
                        </div>
                      </div>

                      <div>
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(subjColor)}
                          className="mb-1.5"
                        >
                          Block {day.blockOrder} · {day.primarySubject}
                        </Badge>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={status === "done"}
                          onClick={() =>
                            handleDayAction(
                              day.id,
                              status === "done" ? "pending" : "done"
                            )
                          }
                          className="w-full cursor-pointer rounded-lg border bg-muted/20 p-2.5 text-left transition-colors hover:bg-muted/40"
                        >
                          <div
                            className={cn(
                              "text-sm font-semibold",
                              status === "done" &&
                                "text-muted-foreground line-through"
                            )}
                          >
                            {day.primaryTitle}
                          </div>
                          <p
                            className={cn(
                              "mt-1 text-xs text-muted-foreground",
                              status === "done" && "line-through"
                            )}
                          >
                            {day.primaryDetails}
                          </p>
                        </button>
                      </div>

                      <div className="rounded-md border bg-muted/40 px-2.5 py-1.5 text-xs">
                        <span className="font-semibold">Hook: </span>
                        {day.memoryHook}
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 text-xs">
                        <div className="rounded-md border bg-muted/20 px-2.5 py-1.5">
                          <span className="font-semibold text-foreground">
                            Reasoning:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {day.dailyReasoningTask}
                          </span>
                        </div>
                        <div className="rounded-md border bg-muted/20 px-2.5 py-1.5">
                          <span className="font-semibold text-foreground">
                            Current Affairs:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {day.dailyCurrentAffairsTask}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <Button
                          size="sm"
                          variant={status === "done" ? "default" : "outline"}
                          onClick={() =>
                            handleDayAction(
                              day.id,
                              status === "done" ? "pending" : "done"
                            )
                          }
                        >
                          <CheckCircle2Icon data-icon="inline-start" />
                          {status === "done" ? "Completed" : "Mark Done"}
                        </Button>
                        {day.dayType !== "backlog" ? (
                          <Button
                            size="sm"
                            variant={
                              status === "deferred" ? "destructive" : "secondary"
                            }
                            onClick={() =>
                              handleDayAction(
                                day.id,
                                status === "deferred" ? "pending" : "deferred"
                              )
                            }
                          >
                            {status === "deferred"
                              ? "In Backlog"
                              : "Defer to Backlog"}
                          </Button>
                        ) : (
                          <Badge
                            variant="outline"
                            className="justify-center py-1"
                            style={getSoftPillStyle(dayTypeColor)}
                          >
                            Catch-up Window
                          </Badge>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Desktop Daily Plan Table */}
              <div className="hidden rounded-lg border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-36">Date / Week</TableHead>
                      <TableHead>Primary Block Target</TableHead>
                      <TableHead>Daily Non-Negotiables (Reasoning + CA)</TableHead>
                      <TableHead className="w-16 text-right">Hrs</TableHead>
                      <TableHead className="w-44 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDays.map((day) => {
                      const status = getDayStatus(day.id)
                      const subjColor =
                        day.dayType === "backlog" || day.dayType === "mock"
                          ? DAY_TYPE_COLOR_VARS[day.dayType]
                          : SUBJECT_COLOR_VARS[
                              resolveSubjectIdFromLabel(day.primarySubject)
                            ]
                      const dayTypeColor = DAY_TYPE_COLOR_VARS[day.dayType]

                      return (
                        <TableRow
                          key={day.id}
                          className={cn(
                            day.dayType === "backlog" && "bg-accent/40",
                            day.dayType === "mock" && "bg-primary/5",
                            status === "done" && "opacity-75"
                          )}
                        >
                          <TableCell
                            style={getLeftAccentStyle(subjColor)}
                            className="align-top whitespace-normal"
                          >
                            <div className="font-mono text-xs font-semibold">
                              {day.dateLabel}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              <Badge variant="outline">W{day.weekNumber}</Badge>
                              <Badge
                                variant="outline"
                                style={getSoftPillStyle(dayTypeColor)}
                              >
                                {DAY_TYPE_LABELS[day.dayType]}
                              </Badge>
                            </div>
                          </TableCell>

                          <TableCell className="max-w-md align-top whitespace-normal">
                            <Badge
                              variant="outline"
                              style={getSoftPillStyle(subjColor)}
                              className="mb-1.5"
                            >
                              Block {day.blockOrder} · {day.primarySubject}
                            </Badge>
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={status === "done"}
                              onClick={() =>
                                handleDayAction(
                                  day.id,
                                  status === "done" ? "pending" : "done"
                                )
                              }
                              className="-ml-1.5 block w-full cursor-pointer rounded-md border border-transparent p-1.5 text-left transition-colors hover:border-border hover:bg-muted/30"
                            >
                              <div
                                className={cn(
                                  "font-medium",
                                  status === "done" &&
                                    "text-muted-foreground line-through"
                                )}
                              >
                                {day.primaryTitle}
                              </div>
                              <div
                                className={cn(
                                  "mt-1 text-xs text-muted-foreground",
                                  status === "done" && "line-through"
                                )}
                              >
                                {day.primaryDetails}
                              </div>
                            </button>
                            <div className="mt-1.5 rounded border bg-muted/40 px-2 py-1 text-xs">
                              <span className="font-medium">Hook: </span>
                              {day.memoryHook}
                            </div>
                          </TableCell>

                          <TableCell className="max-w-xs align-top whitespace-normal text-xs">
                            <div className="flex flex-col gap-1.5">
                              <div>
                                <span className="font-medium text-foreground">
                                  Reasoning:{" "}
                                </span>
                                <span className="text-muted-foreground">
                                  {day.dailyReasoningTask}
                                </span>
                              </div>
                              <div>
                                <span className="font-medium text-foreground">
                                  CA (20m):{" "}
                                </span>
                                <span className="text-muted-foreground">
                                  {day.dailyCurrentAffairsTask}
                                </span>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="text-right align-top font-mono tabular-nums">
                            {day.targetHours.toFixed(1)}h
                          </TableCell>

                          <TableCell className="text-right align-top">
                            <div className="flex justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant={status === "done" ? "default" : "outline"}
                                onClick={() =>
                                  handleDayAction(
                                    day.id,
                                    status === "done" ? "pending" : "done"
                                  )
                                }
                              >
                                <CheckCircle2Icon data-icon="inline-start" />
                                {status === "done" ? "Done" : "Mark Done"}
                              </Button>
                              {day.dayType !== "backlog" && (
                                <Button
                                  size="sm"
                                  variant={
                                    status === "deferred"
                                      ? "destructive"
                                      : "ghost"
                                  }
                                  onClick={() =>
                                    handleDayAction(
                                      day.id,
                                      status === "deferred"
                                        ? "pending"
                                        : "deferred"
                                    )
                                  }
                                >
                                  {status === "deferred" ? "Queued" : "Defer"}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: WEEKLY TARGETS */}
        <TabsContent value="weekly">
          <Card>
            <CardHeader>
              <CardTitle>38-Week Roadmap &amp; Weekly Targets</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Mobile Weekly Cards */}
              <div className="flex flex-col gap-3 md:hidden">
                {ALL_WEEKLY_TARGETS.map((week) => {
                  const weekDays = ALL_DAILY_PLAN.filter(
                    (d) => d.weekNumber === week.weekNumber
                  )
                  const doneCount = weekDays.filter(
                    (d) => getDayStatus(d.id) === "done"
                  ).length
                  const pct = Math.round((doneCount / weekDays.length) * 100)
                  const weekColor =
                    SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(week.title)]

                  return (
                    <div
                      key={week.weekNumber}
                      style={getLeftAccentStyle(weekColor)}
                      className="flex flex-col gap-2 rounded-xl border bg-card p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            style={getSoftPillStyle(weekColor)}
                          >
                            Week {week.weekNumber}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {week.dateRangeLabel}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-semibold">
                          {week.totalHours}h
                        </span>
                      </div>
                      <div className="text-sm font-semibold">{week.title}</div>
                      <p className="text-xs text-muted-foreground">
                        {week.weeklyGoal}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {week.hasBacklogBuffer && (
                          <Badge
                            variant="outline"
                            style={getSoftPillStyle(DAY_TYPE_COLOR_VARS.backlog)}
                          >
                            Buffer: {week.backlogBufferDays.join(", ")}
                          </Badge>
                        )}
                        {week.hasMockTest && (
                          <Badge
                            variant="outline"
                            style={getSoftPillStyle(DAY_TYPE_COLOR_VARS.mock)}
                          >
                            Full Mock Test
                          </Badge>
                        )}
                      </div>
                      <Progress value={pct}>
                        <ProgressLabel className="text-[11px] font-normal text-muted-foreground">
                          {doneCount}/{weekDays.length} days
                        </ProgressLabel>
                        <ProgressValue />
                      </Progress>
                    </div>
                  )
                })}
              </div>

              {/* Desktop Weekly Table */}
              <div className="hidden rounded-lg border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">Week</TableHead>
                      <TableHead className="w-36">Dates</TableHead>
                      <TableHead>Block &amp; Weekly Target</TableHead>
                      <TableHead>Buffers &amp; Mocks</TableHead>
                      <TableHead className="w-20 text-right">Hours</TableHead>
                      <TableHead className="w-32">Completion</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ALL_WEEKLY_TARGETS.map((week) => {
                      const weekDays = ALL_DAILY_PLAN.filter(
                        (d) => d.weekNumber === week.weekNumber
                      )
                      const doneCount = weekDays.filter(
                        (d) => getDayStatus(d.id) === "done"
                      ).length
                      const pct = Math.round((doneCount / weekDays.length) * 100)
                      const weekColor =
                        SUBJECT_COLOR_VARS[
                          resolveSubjectIdFromLabel(week.title)
                        ]

                      return (
                        <TableRow key={week.weekNumber}>
                          <TableCell
                            style={getLeftAccentStyle(weekColor)}
                            className="font-mono font-semibold"
                          >
                            Week {week.weekNumber}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {week.dateRangeLabel}
                          </TableCell>
                          <TableCell className="max-w-lg whitespace-normal">
                            <div className="font-medium">{week.title}</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">
                              {week.weeklyGoal}
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {week.topicsCovered.slice(0, 3).map((t, i) => (
                                <Badge key={i} variant="outline">
                                  {t}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="whitespace-normal">
                            <div className="flex flex-col gap-1">
                              {week.hasBacklogBuffer ? (
                                <Badge
                                  variant="outline"
                                  style={getSoftPillStyle(
                                    DAY_TYPE_COLOR_VARS.backlog
                                  )}
                                >
                                  Backlog Buffer:{" "}
                                  {week.backlogBufferDays.join(", ")}
                                </Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  Standard study week
                                </span>
                              )}
                              {week.hasMockTest && (
                                <Badge
                                  variant="outline"
                                  style={getSoftPillStyle(
                                    DAY_TYPE_COLOR_VARS.mock
                                  )}
                                >
                                  Full Mock Test
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            {week.totalHours}h
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Progress value={pct} />
                              <span className="text-xs text-muted-foreground tabular-nums">
                                {doneCount}/{weekDays.length} days ({pct}%)
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: MONTHLY TARGETS */}
        <TabsContent value="monthly">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ALL_MONTHLY_TARGETS.map((m) => {
              const mDays = ALL_DAILY_PLAN.filter((d) => d.monthKey === m.monthKey)
              const mDone = mDays.filter((d) => getDayStatus(d.id) === "done").length
              const pct = Math.round((mDone / mDays.length) * 100)
              const monthColor =
                SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(m.headline)]

              return (
                <Card
                  key={m.monthKey}
                  style={getLeftAccentStyle(monthColor)}
                  className="flex flex-col justify-between"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        style={getSoftPillStyle(monthColor)}
                      >
                        {m.weeksCovered}
                      </Badge>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {m.totalDays} days · {m.totalHours} hrs
                      </span>
                    </div>
                    <CardTitle className="mt-1">{m.monthLabel}</CardTitle>
                    <CardDescription>{m.headline}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between gap-4">
                    <div className="flex flex-col gap-2 text-xs">
                      <div className="flex flex-wrap gap-1">
                        {m.activeBlocks.map((b) => (
                          <Badge key={b} variant="secondary">
                            {b}
                          </Badge>
                        ))}
                      </div>
                      <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 text-muted-foreground">
                        {m.keyMilestones.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                      <div className="mt-2 rounded-md border bg-muted/40 p-2.5">
                        <div>
                          <span className="font-medium">Backlog Buffers: </span>
                          {m.backlogWindows.length > 0
                            ? m.backlogWindows.join(", ")
                            : "Dec 20 Block-0 audit"}
                        </div>
                        <div className="mt-1">
                          <span className="font-medium">Mock Target: </span>
                          {m.mockTarget}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Progress value={pct}>
                        <ProgressLabel className="text-xs font-normal text-muted-foreground">
                          {mDone} / {mDays.length} days
                        </ProgressLabel>
                        <ProgressValue />
                      </Progress>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setMonthFilter(m.monthKey)
                          setWeekFilter("all")
                          setActiveTab("daily")
                        }}
                      >
                        Filter Daily Plan to {m.monthLabel.split(" ")[0]}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* TAB 4: STUDY ORDER & 34 TOPIC_ORDER STEPS */}
        <TabsContent value="study-order" className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>RAS Prelims: The Order to Study (ras-study-order)</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Mobile Study_Order Cards */}
              <div className="flex flex-col gap-2.5 md:hidden">
                {STUDY_ORDER_BLOCKS.map((blk) => {
                  const blockNum = Number(blk.order)
                  const isNumericCore =
                    !Number.isNaN(blockNum) && blockNum >= 1 && blockNum <= 6
                  const blockTopics = isNumericCore
                    ? TOPIC_ORDER_ITEMS.filter((t) => t.block === blockNum)
                    : []
                  const done = blockTopics.filter(
                    (t) => getTopicOrderStatus(t.id) === "Done"
                  ).length
                  const pct =
                    blockTopics.length > 0
                      ? Math.round((done / blockTopics.length) * 100)
                      : null
                  const blkColor =
                    SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(blk.block)]

                  return (
                    <div
                      key={blk.order}
                      style={getLeftAccentStyle(blkColor)}
                      className="flex flex-col gap-1.5 rounded-lg border bg-card p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(blkColor)}
                        >
                          Order {blk.order}
                        </Badge>
                        <span className="font-mono text-xs text-muted-foreground">
                          {blk.targetDates}
                        </span>
                      </div>
                      <div className="text-sm font-semibold">{blk.block}</div>
                      <p className="text-xs text-muted-foreground">{blk.why}</p>
                      {pct !== null && (
                        <Progress value={pct}>
                          <ProgressLabel className="text-[11px] font-normal text-muted-foreground">
                            {done}/{blockTopics.length} topics
                          </ProgressLabel>
                          <ProgressValue />
                        </Progress>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Desktop Study_Order Table */}
              <div className="hidden rounded-lg border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Order</TableHead>
                      <TableHead>Block</TableHead>
                      <TableHead>Why It Sits Here</TableHead>
                      <TableHead className="w-36">Target Dates</TableHead>
                      <TableHead className="w-24 text-right">Topics</TableHead>
                      <TableHead className="w-36">Progress</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {STUDY_ORDER_BLOCKS.map((blk) => {
                      const blockNum = Number(blk.order)
                      const isNumericCore =
                        !Number.isNaN(blockNum) && blockNum >= 1 && blockNum <= 6
                      const blockTopics = isNumericCore
                        ? TOPIC_ORDER_ITEMS.filter((t) => t.block === blockNum)
                        : []
                      const done = blockTopics.filter(
                        (t) => getTopicOrderStatus(t.id) === "Done"
                      ).length
                      const pct =
                        blockTopics.length > 0
                          ? Math.round((done / blockTopics.length) * 100)
                          : null
                      const blkColor =
                        SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(blk.block)]

                      return (
                        <TableRow
                          key={blk.order}
                          className={cn(blk.isPostCorePhase && "bg-muted/30")}
                        >
                          <TableCell
                            style={getLeftAccentStyle(blkColor)}
                            className="font-mono font-semibold"
                          >
                            {blk.order}
                          </TableCell>
                          <TableCell className="font-medium whitespace-normal">
                            {blk.block}
                          </TableCell>
                          <TableCell className="max-w-md text-xs whitespace-normal text-muted-foreground">
                            {blk.why}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {blk.targetDates}
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            {blockTopics.length > 0
                              ? `${done} / ${blockTopics.length}`
                              : "—"}
                          </TableCell>
                          <TableCell>
                            {pct !== null ? (
                              <div className="flex items-center gap-2">
                                <Progress value={pct} className="w-20" />
                                <span className="font-mono text-xs tabular-nums">
                                  {pct}%
                                </span>
                              </div>
                            ) : (
                              <Badge variant="outline">
                                {blk.order === "Daily"
                                  ? "Every Day"
                                  : "Milestone"}
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>34 Ordered Topics (Topic_Order Sheet)</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Mobile 34 Topic_Order Cards */}
              <div className="flex flex-col gap-2.5 md:hidden">
                {TOPIC_ORDER_ITEMS.map((item) => {
                  const status = getTopicOrderStatus(item.id)
                  const subjColor = SUBJECT_COLOR_VARS[item.subjectId]
                  return (
                    <div
                      key={item.id}
                      style={getLeftAccentStyle(subjColor)}
                      className="flex flex-col gap-2 rounded-lg border bg-card p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(subjColor)}
                        >
                          Block #{item.block} · {item.subject}
                        </Badge>
                        <span className="font-mono text-xs text-muted-foreground">
                          Step {item.step}
                        </span>
                      </div>
                      <div className="text-sm font-medium">{item.topic}</div>
                      <Select
                        items={TOPIC_STATUS_ITEMS}
                        value={status}
                        onValueChange={(val) => {
                          if (val)
                            setTopicOrderStatus(item.id, val as StudyStatus)
                        }}
                      >
                        <SelectTrigger size="sm" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false}>
                          <SelectGroup>
                            {TOPIC_STATUS_ITEMS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  )
                })}
              </div>

              {/* Desktop Topic_Order Table */}
              <div className="hidden rounded-lg border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Block</TableHead>
                      <TableHead className="w-56">Subject</TableHead>
                      <TableHead className="w-16">Step</TableHead>
                      <TableHead>Topic (Study in This Order)</TableHead>
                      <TableHead className="w-36">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {TOPIC_ORDER_ITEMS.map((item) => {
                      const status = getTopicOrderStatus(item.id)
                      const subjColor = SUBJECT_COLOR_VARS[item.subjectId]
                      return (
                        <TableRow key={item.id}>
                          <TableCell
                            style={getLeftAccentStyle(subjColor)}
                            className="font-mono font-semibold"
                          >
                            #{item.block}
                          </TableCell>
                          <TableCell className="font-medium">
                            <Badge
                              variant="outline"
                              style={getSoftPillStyle(subjColor)}
                            >
                              {item.subject}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono text-muted-foreground">
                            {item.step}
                          </TableCell>
                          <TableCell className="whitespace-normal">
                            {item.topic}
                          </TableCell>
                          <TableCell>
                            <Select
                              items={TOPIC_STATUS_ITEMS}
                              value={status}
                              onValueChange={(val) => {
                                if (val)
                                  setTopicOrderStatus(
                                    item.id,
                                    val as StudyStatus
                                  )
                              }}
                            >
                              <SelectTrigger size="sm" className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent alignItemWithTrigger={false}>
                                <SelectGroup>
                                  {TOPIC_STATUS_ITEMS.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>8 Golden Study Order Rules (Rules Sheet)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {STUDY_RULES.map((r) => (
                  <div
                    key={r.number}
                    className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3"
                  >
                    <Badge variant="default" className="mt-0.5 shrink-0 font-mono">
                      #{r.number}
                    </Badge>
                    <div>
                      <div className="text-sm font-semibold">{r.rule}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {r.meaning}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 5: BACKLOG QUEUE & BUFFERS */}
        <TabsContent value="backlog" className="flex flex-col gap-4">
          <Alert style={getLeftAccentStyle(DAY_TYPE_COLOR_VARS.backlog)}>
            <ShieldAlertIcon style={{ color: DAY_TYPE_COLOR_VARS.backlog }} />
            <AlertTitle>2–3 Week Backlog Buffer Safety Net</AlertTitle>
            <AlertDescription>
              Whenever a daily study target gets interrupted, tap{" "}
              <strong>Defer</strong> in the Daily Plan. It lands here so you can
              clear it cleanly during your next scheduled Saturday–Sunday
              Backlog Buffer without pushing August 2027 back.
            </AlertDescription>
          </Alert>

          <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="min-w-0 lg:col-span-7">
              <CardHeader>
                <CardTitle>Deferred Backlog Queue ({deferredDays.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {deferredDays.length === 0 ? (
                  <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Zero backlog right now! Defer any missed day from the Daily
                    Plan tab and it will appear here for your next 2–3 week
                    Backlog Buffer.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {deferredDays.map((d) => {
                      const subjColor =
                        SUBJECT_COLOR_VARS[
                          resolveSubjectIdFromLabel(d.primarySubject)
                        ]
                      return (
                        <div
                          key={d.id}
                          style={getLeftAccentStyle(subjColor)}
                          className="flex flex-col gap-2 rounded-lg border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold">
                                {d.dateLabel} (W{d.weekNumber})
                              </span>
                              <Badge
                                variant="outline"
                                style={getSoftPillStyle(subjColor)}
                              >
                                {d.primarySubject}
                              </Badge>
                            </div>
                            <div className="text-sm font-medium">
                              {d.primaryTitle}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleDayAction(d.id, "done")}
                          >
                            <CheckCircle2Icon data-icon="inline-start" />
                            Clear Backlog
                          </Button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="min-w-0 lg:col-span-5">
              <CardHeader>
                <CardTitle>All 32 Scheduled Backlog Buffer Days</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-2">
                  {backlogDaysSchedule.map((b) => {
                    const st = getDayStatus(b.id)
                    return (
                      <div
                        key={b.id}
                        style={getLeftAccentStyle(DAY_TYPE_COLOR_VARS.backlog)}
                        className="flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2"
                      >
                        <div>
                          <div className="font-mono text-xs font-semibold">
                            {b.dateLabel}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Week {b.weekNumber} · Block {b.blockOrder}
                          </div>
                        </div>
                        <Button
                          size="xs"
                          variant={st === "done" ? "default" : "outline"}
                          onClick={() =>
                            handleDayAction(
                              b.id,
                              st === "done" ? "pending" : "done"
                            )
                          }
                        >
                          {st === "done" ? "Cleared" : "Mark Cleared"}
                        </Button>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
        </>
      )}
    </div>
  )
}
