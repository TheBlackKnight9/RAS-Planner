"use client"

import * as React from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  FlagIcon,
  LayersIcon,
  SparklesIcon,
  TrophyIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { toast } from "@/components/ui/toast"
import {
  DAY_TYPE_COLOR_VARS,
  getColorfulBlockStyle,
  getSoftPillStyle,
  resolveSubjectIdFromLabel,
  SUBJECT_COLOR_VARS,
} from "@/lib/ras-colors"
import {
  ALL_DAILY_PLAN,
  ALL_WEEKLY_TARGETS,
  DailyPlanItem,
  DayCompletionStatus,
  WeeklyTarget,
} from "@/lib/ras-plan"
import { useRasStore } from "@/lib/ras-store"
import { cn } from "@/lib/utils"
import { DailyTaskChecklist } from "./daily-task-checklist"

type JourneyScope = "all" | "syllabus" | "revision"
type StopStatus = "done" | "current" | "upcoming"

interface EnrichedWeek {
  week: WeeklyTarget
  days: DailyPlanItem[]
  totalDays: number
  doneCount: number
  deferredCount: number
  pct: number
  color: string
  status: StopStatus
}

function resolveWeekBlockColor(days: DailyPlanItem[]): string {
  const firstStudyDay =
    days.find((d) => d.dayType !== "backlog" && d.dayType !== "mock") ?? days[0]
  if (!firstStudyDay) return "var(--nav-plan)"

  const blockOrder = firstStudyDay.blockOrder
  if (blockOrder === "0") return "var(--nav-overview)"
  if (blockOrder === "7") return "var(--nav-syllabus)"
  if (blockOrder === "8") return "var(--nav-roi)"
  if (blockOrder === "9") return "var(--nav-formulas)"

  return SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(firstStudyDay.primarySubject)]
}

function resolveDayBlockColor(day: DailyPlanItem): string {
  if (day.dayType === "backlog" || day.dayType === "mock") {
    return DAY_TYPE_COLOR_VARS[day.dayType]
  }
  if (day.blockOrder === "0") return "var(--nav-overview)"
  if (day.blockOrder === "7") return "var(--nav-syllabus)"
  if (day.blockOrder === "8") return "var(--nav-roi)"
  if (day.blockOrder === "9") return "var(--nav-formulas)"
  return SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(day.primarySubject)]
}

function RoadCurveSvg({
  bendDirection,
  color,
  isDone,
  isCurrent,
}: {
  bendDirection: "right" | "left"
  color: string
  isDone: boolean
  isCurrent: boolean
}) {
  const apexX = bendDirection === "right" ? 76 : 24
  const d = `M 50 0 C 50 22, ${apexX} 26, ${apexX} 50 C ${apexX} 74, 50 78, 50 100`

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-full w-full overflow-visible"
    >
      <path
        d={d}
        fill="none"
        stroke="var(--border)"
        strokeWidth={26}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={d}
        fill="none"
        className="stroke-zinc-800 dark:stroke-zinc-950"
        strokeWidth={20}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {(isDone || isCurrent) && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeOpacity={isDone ? 0.45 : 0.28}
          strokeWidth={20}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
      <path
        d={d}
        fill="none"
        stroke="#f8fafc"
        strokeOpacity={isDone ? 0.95 : isCurrent ? 0.9 : 0.62}
        strokeWidth={2}
        strokeDasharray="7 7"
        vectorEffect="non-scaling-stroke"
        className="animate-road-dash"
      />
    </svg>
  )
}

function RoadStubSvg({ variant }: { variant: "start" | "finish" }) {
  const lineEndY = variant === "start" ? 100 : 60
  return (
    <div className="grid w-full grid-cols-[1fr_4.5rem_1fr] md:grid-cols-[1fr_7.5rem_1fr]">
      <div />
      <div className={variant === "start" ? "h-7 w-full" : "h-14 w-full"}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          <line
            x1="50"
            y1="0"
            x2="50"
            y2={lineEndY}
            stroke="var(--border)"
            strokeWidth={26}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="50"
            y1="0"
            x2="50"
            y2={lineEndY}
            className="stroke-zinc-800 dark:stroke-zinc-950"
            strokeWidth={20}
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="50"
            y1="0"
            x2="50"
            y2={lineEndY}
            stroke="#f8fafc"
            strokeWidth={2}
            strokeDasharray="7 7"
            vectorEffect="non-scaling-stroke"
            className="animate-road-dash"
          />
          {variant === "finish" && (
            <polygon
              points="30,54 70,54 50,96"
              className="fill-zinc-800 stroke-border dark:fill-zinc-950"
              strokeWidth={3}
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      </div>
      <div />
    </div>
  )
}

function MapPinMarker({
  label,
  color,
  status,
  pointSide,
  onClick,
  ariaLabel,
}: {
  label: string | number
  color: string
  status: StopStatus
  pointSide: "left" | "right"
  onClick: () => void
  ariaLabel: string
}) {
  const isCurrent = status === "current"
  const isDone = status === "done"

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="relative flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
    >
      {isCurrent && (
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-ping rounded-full opacity-45"
          style={{ backgroundColor: color }}
        />
      )}
      <div
        className={cn(
          "relative z-10 flex size-9 items-center justify-center rounded-full border-[3px] bg-card font-mono text-xs font-bold shadow-sm transition-transform hover:scale-110 sm:size-11 sm:text-sm",
          isCurrent && "scale-110 shadow-md"
        )}
        style={{
          borderColor: color,
          backgroundColor: isDone ? color : undefined,
          color: isDone ? "#ffffff" : color,
        }}
      >
        {isDone ? <CheckIcon className="size-4 stroke-[3]" /> : label}

        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 -z-10 size-2.5 -translate-y-1/2 rotate-45 sm:size-3",
            pointSide === "left" ? "-left-1 sm:-left-1.5" : "-right-1 sm:-right-1.5"
          )}
          style={{ backgroundColor: color }}
        />
      </div>
    </button>
  )
}

function ZigZagRoadRow({
  index,
  pinLabel,
  color,
  status,
  onSelect,
  ariaLabel,
  rowRef,
  children,
}: {
  index: number
  pinLabel: string | number
  color: string
  status: StopStatus
  onSelect: () => void
  ariaLabel: string
  rowRef?: React.Ref<HTMLDivElement>
  children: React.ReactNode
}) {
  const bendDirection: "right" | "left" = index % 2 === 0 ? "right" : "left"

  return (
    <div
      ref={rowRef}
      className="grid min-h-28 w-full grid-cols-[1fr_4.5rem_1fr] items-stretch md:min-h-36 md:grid-cols-[1fr_7.5rem_1fr]"
    >
      <div className="flex items-center justify-end py-1.5 pr-1 sm:pr-2">
        {bendDirection === "right" ? (
          <div className="w-full max-w-md">{children}</div>
        ) : (
          <MapPinMarker
            label={pinLabel}
            color={color}
            status={status}
            pointSide="right"
            onClick={onSelect}
            ariaLabel={ariaLabel}
          />
        )}
      </div>

      <div className="relative h-full w-full">
        <RoadCurveSvg
          bendDirection={bendDirection}
          color={color}
          isDone={status === "done"}
          isCurrent={status === "current"}
        />
      </div>

      <div className="flex items-center justify-start py-1.5 pl-1 sm:pl-2">
        {bendDirection === "right" ? (
          <MapPinMarker
            label={pinLabel}
            color={color}
            status={status}
            pointSide="left"
            onClick={onSelect}
            ariaLabel={ariaLabel}
          />
        ) : (
          <div className="w-full max-w-md">{children}</div>
        )}
      </div>
    </div>
  )
}

interface WeeklyJourneyMapProps {
  onSelectWeek: (weekNumber: number) => void
}

/** Animated zig-zag road timeline with 38-week overview map and day-wise drill-down map. */
export function WeeklyJourneyMap({ onSelectWeek }: WeeklyJourneyMapProps) {
  const { getDayStatus, setDayStatus } = useRasStore()
  const [scope, setScope] = React.useState<JourneyScope>("all")
  const [selectedWeekNum, setSelectedWeekNum] = React.useState<number | null>(
    null
  )
  const [dialogDayId, setDialogDayId] = React.useState<string | null>(null)
  const mapTopRef = React.useRef<HTMLDivElement | null>(null)

  const enrichedWeeks = React.useMemo(() => {
    const daysByWeek = new Map<number, DailyPlanItem[]>()
    for (const day of ALL_DAILY_PLAN) {
      const list = daysByWeek.get(day.weekNumber) ?? []
      list.push(day)
      daysByWeek.set(day.weekNumber, list)
    }

    let foundCurrent = false
    const base: EnrichedWeek[] = []

    for (const week of ALL_WEEKLY_TARGETS) {
      const days = daysByWeek.get(week.weekNumber) ?? []
      const doneCount = days.filter((d) => getDayStatus(d.id) === "done").length
      const deferredCount = days.filter(
        (d) => getDayStatus(d.id) === "deferred"
      ).length
      const total = days.length
      const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0
      const color = resolveWeekBlockColor(days)

      let status: StopStatus = "upcoming"
      if (total > 0 && doneCount === total) {
        status = "done"
      } else if (!foundCurrent) {
        status = "current"
        foundCurrent = true
      }

      base.push({
        week,
        days,
        totalDays: total,
        doneCount,
        deferredCount,
        pct,
        color,
        status,
      })
    }

    return base
  }, [getDayStatus])

  const visibleWeeks = React.useMemo(() => {
    if (scope === "syllabus") {
      return enrichedWeeks.filter((w) => w.week.weekNumber <= 26)
    }
    if (scope === "revision") {
      return enrichedWeeks.filter((w) => w.week.weekNumber >= 27)
    }
    return enrichedWeeks
  }, [enrichedWeeks, scope])

  const activeWeekEntry =
    selectedWeekNum !== null
      ? enrichedWeeks.find((w) => w.week.weekNumber === selectedWeekNum) ?? null
      : null

  const dialogDay = dialogDayId
    ? ALL_DAILY_PLAN.find((d) => d.id === dialogDayId) ?? null
    : null

  const handleOpenWeek = (weekNum: number) => {
    setSelectedWeekNum(weekNum)
    requestAnimationFrame(() => {
      mapTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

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
        description: `${dayId} queued for Backlog Buffer.`,
        type: "warning",
      })
    }
  }

  // LEVEL 2: DAY-WISE ZIG-ZAG MAP FOR SELECTED WEEK
  if (activeWeekEntry) {
    const firstOpenDayId =
      activeWeekEntry.days.find((d) => getDayStatus(d.id) !== "done")?.id ?? null

    return (
      <div ref={mapTopRef} className="flex flex-col gap-5">
        <div
          className="flex flex-col gap-2.5 rounded-xl border p-3.5"
          style={getColorfulBlockStyle(activeWeekEntry.color)}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                style={getSoftPillStyle(activeWeekEntry.color)}
              >
                Week {activeWeekEntry.week.weekNumber}
              </Badge>
              <span className="truncate text-xs font-semibold sm:text-sm">
                {activeWeekEntry.week.title}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="outline"
                onClick={() => setSelectedWeekNum(null)}
              >
                <ArrowLeftIcon data-icon="inline-start" />
                Weeks
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => onSelectWeek(activeWeekEntry.week.weekNumber)}
              >
                Daily
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          </div>

          <Progress value={activeWeekEntry.pct}>
            <ProgressLabel className="text-xs font-normal text-muted-foreground">
              {activeWeekEntry.doneCount}/{activeWeekEntry.totalDays} days
            </ProgressLabel>
            <ProgressValue />
          </Progress>
        </div>

        <div className="relative flex flex-col items-center py-2">
          <Badge
            variant="outline"
            className="gap-1.5 px-3 py-1 font-mono text-[11px]"
            style={getSoftPillStyle(activeWeekEntry.color)}
          >
            <FlagIcon className="size-3" />
            WEEK {activeWeekEntry.week.weekNumber} ·{" "}
            {activeWeekEntry.days[0]?.shortDate ?? ""}
          </Badge>
          <RoadStubSvg variant="start" />

          {activeWeekEntry.days.map((day, idx) => {
            const rawStatus = getDayStatus(day.id)
            const stopStatus: StopStatus =
              rawStatus === "done"
                ? "done"
                : day.id === firstOpenDayId
                  ? "current"
                  : "upcoming"
            const dayColor = resolveDayBlockColor(day)

            return (
              <ZigZagRoadRow
                key={day.id}
                index={idx}
                pinLabel={`D${idx + 1}`}
                color={dayColor}
                status={stopStatus}
                onSelect={() => setDialogDayId(day.id)}
                ariaLabel={`${day.dateLabel}: ${day.primaryTitle}`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setDialogDayId(day.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setDialogDayId(day.id)
                    }
                  }}
                  style={getColorfulBlockStyle(dayColor)}
                  className={cn(
                    "group flex cursor-pointer flex-col gap-1.5 rounded-xl border p-2.5 text-left transition-all hover:shadow-md md:p-3",
                    stopStatus === "current" &&
                      "ring-2 ring-offset-2 ring-offset-background shadow-md",
                    rawStatus === "done" && "opacity-80"
                  )}
                >
                  {/* Mobile compact Day Box */}
                  <div className="flex flex-col gap-1 md:hidden">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold"
                        style={getSoftPillStyle(dayColor)}
                      >
                        {day.weekday}, {day.shortDate}
                      </span>
                      {stopStatus === "current" && (
                        <SparklesIcon
                          className="size-3 animate-pulse"
                          style={{ color: dayColor }}
                        />
                      )}
                    </div>
                    <Progress value={rawStatus === "done" ? 100 : 0} />
                  </div>

                  {/* Desktop Day Box */}
                  <div className="hidden flex-col gap-1.5 md:flex">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold"
                          style={getSoftPillStyle(dayColor)}
                        >
                          {day.dateLabel}
                        </span>
                        {stopStatus === "current" && (
                          <Badge
                            className="animate-pulse text-[10px] font-bold"
                            style={{
                              backgroundColor: dayColor,
                              color: "#ffffff",
                            }}
                          >
                            CURRENT
                          </Badge>
                        )}
                        {rawStatus === "deferred" && (
                          <Badge variant="destructive" className="text-[10px]">
                            Backlog
                          </Badge>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {day.targetHours.toFixed(1)}h
                      </span>
                    </div>

                    <p
                      className={cn(
                        "text-xs font-semibold leading-snug sm:text-sm",
                        rawStatus === "done" &&
                          "text-muted-foreground line-through"
                      )}
                    >
                      {day.primaryTitle}
                    </p>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <span className="truncate">{day.primarySubject}</span>
                      <span className="flex shrink-0 items-center gap-1 font-medium group-hover:text-foreground">
                        {rawStatus === "done" ? "Done ✓" : "Checklist"}
                        <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </ZigZagRoadRow>
            )
          })}

          <RoadStubSvg variant="finish" />
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 px-3 py-1 font-mono text-[11px]"
              style={getSoftPillStyle(activeWeekEntry.color)}
            >
              <CheckCircle2Icon className="size-3.5" />
              WEEK {activeWeekEntry.week.weekNumber} ({activeWeekEntry.doneCount}/
              {activeWeekEntry.totalDays}d)
            </Badge>
            {activeWeekEntry.week.weekNumber < 38 && (
              <Button
                size="xs"
                variant="secondary"
                onClick={() =>
                  handleOpenWeek(activeWeekEntry.week.weekNumber + 1)
                }
              >
                Week {activeWeekEntry.week.weekNumber + 1}
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            )}
          </div>
        </div>

        <Dialog
          open={Boolean(dialogDay)}
          onOpenChange={(open) => {
            if (!open) setDialogDayId(null)
          }}
        >
          <DialogContent className="sm:max-w-md">
            {dialogDay &&
              (() => {
                const st = getDayStatus(dialogDay.id)
                const isDone = st === "done"
                const accent = resolveDayBlockColor(dialogDay)

                return (
                  <>
                    <DialogHeader>
                      <div className="flex flex-wrap items-center gap-1.5 pr-6">
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(accent)}
                        >
                          {dialogDay.dateLabel}
                        </Badge>
                        <Badge variant="secondary" className="font-mono">
                          W{dialogDay.weekNumber} · {dialogDay.targetHours}h
                        </Badge>
                      </div>
                      <DialogTitle className="text-base leading-snug">
                        {dialogDay.primaryTitle}
                      </DialogTitle>
                      <DialogDescription>
                        {dialogDay.primarySubject} · Block{" "}
                        {dialogDay.blockOrder}
                      </DialogDescription>
                    </DialogHeader>

                    <DailyTaskChecklist
                      day={dialogDay}
                      dayDone={isDone}
                      idPrefix="wmap"
                    />

                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        size="sm"
                        className="flex-1"
                        variant={isDone ? "secondary" : "default"}
                        onClick={() =>
                          handleDayAction(
                            dialogDay.id,
                            isDone ? "pending" : "done"
                          )
                        }
                      >
                        <CheckCircle2Icon data-icon="inline-start" />
                        {isDone ? "Completed" : "Mark Day Done"}
                      </Button>
                      {!isDone && (
                        <Button
                          size="sm"
                          variant={
                            st === "deferred" ? "destructive" : "outline"
                          }
                          onClick={() =>
                            handleDayAction(
                              dialogDay.id,
                              st === "deferred" ? "pending" : "deferred"
                            )
                          }
                        >
                          {st === "deferred" ? "Restore" : "Defer"}
                        </Button>
                      )}
                    </div>
                  </>
                )
              })()}
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // LEVEL 1: 38-WEEK ZIG-ZAG JOURNEY MAP
  return (
    <div ref={mapTopRef} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {(
          [
            { key: "all", label: "All" },
            { key: "syllabus", label: "W1–26" },
            { key: "revision", label: "W27–38" },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.key}
            size="xs"
            variant={scope === tab.key ? "default" : "outline"}
            onClick={() => setScope(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <div className="relative flex flex-col items-center py-2">
        <Badge
          variant="outline"
          className="gap-1.5 px-3 py-1 font-mono text-[11px] shadow-xs"
          style={getSoftPillStyle("var(--nav-plan)")}
        >
          <FlagIcon className="size-3" />
          START · 14 DEC 2026
        </Badge>
        <RoadStubSvg variant="start" />

        {visibleWeeks.map((entry, idx) => {
          const {
            week,
            totalDays,
            doneCount,
            deferredCount,
            pct,
            color,
            status,
          } = entry
          const isCurrent = status === "current"
          const isDone = status === "done"

          return (
            <ZigZagRoadRow
              key={week.weekNumber}
              index={idx}
              pinLabel={week.weekNumber}
              color={color}
              status={status}
              onSelect={() => handleOpenWeek(week.weekNumber)}
              ariaLabel={`Open Week ${week.weekNumber} day-wise journey`}
            >
              <div
                onClick={() => handleOpenWeek(week.weekNumber)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    handleOpenWeek(week.weekNumber)
                  }
                }}
                style={getColorfulBlockStyle(color)}
                className={cn(
                  "group relative flex cursor-pointer flex-col gap-1.5 rounded-xl border p-2.5 text-left transition-all hover:shadow-md md:p-3",
                  isCurrent &&
                    "ring-2 ring-offset-2 ring-offset-background shadow-md",
                  isDone && "opacity-85"
                )}
                aria-label={`Week ${week.weekNumber}: ${week.title}`}
              >
                {/* Mobile Card: Clean Week Number + mini progress bar */}
                <div className="flex flex-col gap-1.5 md:hidden">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 font-mono text-xs font-bold"
                      style={getSoftPillStyle(color)}
                    >
                      Week {week.weekNumber}
                    </span>
                    {isCurrent && (
                      <span
                        className="inline-flex animate-pulse items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white"
                        style={{ backgroundColor: color }}
                      >
                        <SparklesIcon className="size-2.5" />
                        HERE
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-muted-foreground tabular-nums">
                    <span>
                      {doneCount}/{totalDays}d
                    </span>
                    <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <Progress value={pct} />
                </div>

                {/* Desktop Card */}
                <div className="hidden flex-col gap-1.5 md:flex">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold"
                        style={getSoftPillStyle(color)}
                      >
                        Week {week.weekNumber}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {week.dateRangeLabel}
                      </span>
                      {isCurrent && (
                        <Badge
                          className="animate-pulse text-[10px] font-bold"
                          style={{
                            backgroundColor: color,
                            color: "#ffffff",
                          }}
                        >
                          <SparklesIcon className="mr-0.5 size-3" />
                          YOU ARE HERE
                        </Badge>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {week.totalHours}h
                    </span>
                  </div>

                  <div className="text-xs font-semibold leading-snug sm:text-sm">
                    {week.title}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <Badge
                      variant="outline"
                      className="h-5 text-[10px]"
                      style={getSoftPillStyle(color)}
                    >
                      <LayersIcon className="mr-1 size-2.5" />
                      Block {week.blockOrders.join(", ")}
                    </Badge>
                    {week.hasBacklogBuffer && (
                      <Badge
                        variant="outline"
                        className="h-5 text-[10px]"
                        style={getSoftPillStyle(DAY_TYPE_COLOR_VARS.backlog)}
                      >
                        Backlog
                      </Badge>
                    )}
                    {week.hasMockTest && (
                      <Badge
                        variant="outline"
                        className="h-5 text-[10px]"
                        style={getSoftPillStyle(DAY_TYPE_COLOR_VARS.mock)}
                      >
                        Mock
                      </Badge>
                    )}
                    {deferredCount > 0 && (
                      <Badge variant="destructive" className="h-5 text-[10px]">
                        {deferredCount} queued
                      </Badge>
                    )}
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <div className="flex-1">
                      <Progress value={pct} />
                    </div>
                    <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums group-hover:text-foreground">
                      {doneCount}/{totalDays}d
                      <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            </ZigZagRoadRow>
          )
        })}

        <RoadStubSvg variant="finish" />
        <Badge
          variant="outline"
          className="mt-1 gap-1.5 px-3 py-1 font-mono text-[11px] shadow-xs"
          style={getSoftPillStyle("var(--nav-syllabus)")}
        >
          <TrophyIcon className="size-3.5" />
          RAS PRELIMS 2027 · 31 AUG 2027
        </Badge>
      </div>
    </div>
  )
}
