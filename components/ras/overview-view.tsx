"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"
import {
  AwardIcon,
  BookOpenCheckIcon,
  CalendarCheck2Icon,
  CalendarClockIcon,
  CheckCircle2Icon,
  CheckSquareIcon,
  ClockIcon,
  FlameIcon,
  GaugeIcon,
  LayersIcon,
  ListChecksIcon,
  SparklesIcon,
  TargetIcon,
} from "lucide-react"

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
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Progress } from "@/components/ui/progress"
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
import {
  DAY_TYPE_COLOR_VARS,
  getLeftAccentStyle,
  getSoftPillStyle,
  resolveSubjectIdFromLabel,
  SUBJECT_COLOR_VARS,
} from "@/lib/ras-colors"
import {
  computeAllSubjects,
  CONCEPTS_DATA,
  OFFICIAL_SYLLABUS,
  PAPER_META,
  PAPER_YEARS,
  StudyStatus,
  SUBJECTS_DATA,
  SubjectId,
  TOPIC_ORDER_ITEMS,
} from "@/lib/ras-data"
import { ALL_DAILY_PLAN } from "@/lib/ras-plan"
import { useRasStore } from "@/lib/ras-store"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

const STATUS_OPTIONS = [
  { label: "Not started", value: "Not started" },
  { label: "In progress", value: "In progress" },
  { label: "Done", value: "Done" },
]

const SUBJECT_SELECT_ITEMS = SUBJECTS_DATA.map((s) => ({
  label: s.name,
  value: s.id,
}))

const yearlyChartConfig = {
  questions: {
    label: "Questions",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

const rankingChartConfig = {
  avgQ: {
    label: "Avg Q (2021–26)",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

const donutChartConfig = {
  avgQ: {
    label: "Avg Questions",
  },
} satisfies ChartConfig

function heatCellClass(count: number): string {
  if (count >= 20) return "bg-chart-1/25 font-semibold text-foreground"
  if (count >= 15) return "bg-chart-1/15 font-medium text-foreground"
  if (count >= 11) return "bg-chart-4/15 text-foreground"
  return "text-muted-foreground"
}

function getLocalIsoToday(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function OverviewView() {
  const {
    subjectOverrides,
    getConceptStatus,
    setConceptStatus,
    getTopicOrderStatus,
    isSyllabusBulletDone,
    getDayStatus,
    setDayStatus,
  } = useRasStore()
  const [selectedSubjectId, setSelectedSubjectId] =
    React.useState<SubjectId>("raj-polity")

  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const todayIso = mounted ? getLocalIsoToday() : "2026-12-14"

  const todayLookup = React.useMemo(() => {
    const exact = ALL_DAILY_PLAN.find((d) => d.id === todayIso)
    if (exact) {
      return { item: exact, tag: "Today's Task" }
    }
    if (todayIso < ALL_DAILY_PLAN[0].id) {
      return { item: ALL_DAILY_PLAN[0], tag: "Next Up · Day 1" }
    }
    return {
      item: ALL_DAILY_PLAN[ALL_DAILY_PLAN.length - 1],
      tag: "Final Sprint",
    }
  }, [todayIso])

  const todayItem = todayLookup.item
  const todayStatus = getDayStatus(todayItem.id)
  const todayColor =
    todayItem.dayType === "backlog" || todayItem.dayType === "mock"
      ? DAY_TYPE_COLOR_VARS[todayItem.dayType]
      : SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(todayItem.primarySubject)]

  const progressStats = React.useMemo(() => {
    let totalBullets = 0
    let doneBullets = 0
    let completedSubjects = 0

    for (const unit of OFFICIAL_SYLLABUS) {
      let unitTotal = 0
      let unitDone = 0
      unit.sections.forEach((sec, sIdx) => {
        sec.bullets.forEach((_, bIdx) => {
          unitTotal += 1
          if (isSyllabusBulletDone(`${unit.id}-${sIdx}-${bIdx}`)) {
            unitDone += 1
          }
        })
      })
      totalBullets += unitTotal
      doneBullets += unitDone
      if (unitTotal > 0 && unitDone === unitTotal) {
        completedSubjects += 1
      }
    }

    const stepsDone = TOPIC_ORDER_ITEMS.filter(
      (t) => getTopicOrderStatus(t.id) === "Done"
    ).length
    const conceptsDone = CONCEPTS_DATA.filter(
      (c) => getConceptStatus(c.key) === "Done"
    ).length
    const conceptsInProgress = CONCEPTS_DATA.filter(
      (c) => getConceptStatus(c.key) === "In progress"
    ).length
    const daysDone = ALL_DAILY_PLAN.filter(
      (d) => getDayStatus(d.id) === "done"
    ).length
    const deferredCount = ALL_DAILY_PLAN.filter(
      (d) => getDayStatus(d.id) === "deferred"
    ).length

    const [ty, tm, td] = todayIso.split("-").map(Number)
    const todayUtc = Date.UTC(ty, tm - 1, td)
    const endUtc = Date.UTC(2027, 7, 31) // 31 Aug 2027
    const daysLeft = Math.max(0, Math.ceil((endUtc - todayUtc) / 86400000))

    return {
      totalBullets,
      doneBullets,
      syllabusPct:
        totalBullets > 0 ? Math.round((doneBullets / totalBullets) * 100) : 0,
      completedSubjects,
      stepsDone,
      stepsPct: Math.round((stepsDone / TOPIC_ORDER_ITEMS.length) * 100),
      conceptsDone,
      conceptsInProgress,
      conceptsPct: Math.round((conceptsDone / CONCEPTS_DATA.length) * 100),
      daysDone,
      daysPct: Math.round((daysDone / ALL_DAILY_PLAN.length) * 100),
      daysLeft,
      deferredCount,
    }
  }, [
    isSyllabusBulletDone,
    getTopicOrderStatus,
    getConceptStatus,
    getDayStatus,
    todayIso,
  ])

  const computedSubjects = React.useMemo(
    () => computeAllSubjects(subjectOverrides),
    [subjectOverrides]
  )

  const selectedSubject = React.useMemo(
    () =>
      computedSubjects.find((s) => s.id === selectedSubjectId) ??
      computedSubjects[0],
    [computedSubjects, selectedSubjectId]
  )

  const selectedColor = SUBJECT_COLOR_VARS[selectedSubject.id]

  const selectedSubjectTrend = React.useMemo(
    () =>
      PAPER_YEARS.map((year) => ({
        year: String(year),
        questions: selectedSubject.yearlyQuestions[year],
      })),
    [selectedSubject]
  )

  const rankingChartData = React.useMemo(
    () =>
      [...computedSubjects]
        .sort((a, b) => b.avg2021_26 - a.avg2021_26)
        .map((s) => ({
          id: s.id,
          subject: s.shortName,
          avgQ: Number(s.avg2021_26.toFixed(1)),
          marks: Number(s.marks2021_26.toFixed(1)),
          color: SUBJECT_COLOR_VARS[s.id],
        })),
    [computedSubjects]
  )

  const donutData = React.useMemo(
    () =>
      [...computedSubjects]
        .sort((a, b) => b.avg2021_26 - a.avg2021_26)
        .map((s) => ({
          name: s.shortName,
          avgQ: Number(s.avg2021_26.toFixed(1)),
          share: Math.round(s.share2021_26 * 100),
          fill: SUBJECT_COLOR_VARS[s.id],
        })),
    [computedSubjects]
  )

  const selectedConcepts = React.useMemo(
    () => CONCEPTS_DATA.filter((c) => c.subjectId === selectedSubject.id),
    [selectedSubject.id]
  )

  const selectedConceptsDone = selectedConcepts.filter(
    (c) => getConceptStatus(c.key) === "Done"
  ).length

  const totalByYear = React.useMemo(() => {
    const totals: Record<number, number> = {}
    for (const yr of PAPER_YEARS) {
      totals[yr] = computedSubjects.reduce(
        (sum, s) => sum + s.yearlyQuestions[yr],
        0
      )
    }
    return totals
  }, [computedSubjects])

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Row 1: Today's Task Square Box + 6 Paper Snapshot Square Boxes Beside Each Other */}
      <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-12">
        <Card
          className="min-w-0 justify-between rounded-lg lg:col-span-5"
          style={getLeftAccentStyle(todayColor)}
        >
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="outline" style={getSoftPillStyle(todayColor)}>
                <CalendarCheck2Icon />
                {todayLookup.tag}
              </Badge>
              <Badge variant="secondary" className="font-mono">
                {todayItem.targetHours.toFixed(1)}h
              </Badge>
            </div>
            <CardDescription className="pt-1 font-mono text-xs">
              {todayItem.dateLabel} · W{todayItem.weekNumber} · Block{" "}
              {todayItem.blockOrder}
            </CardDescription>
            <button
              type="button"
              role="checkbox"
              aria-checked={todayStatus === "done"}
              onClick={() => {
                const next = todayStatus === "done" ? "pending" : "done"
                setDayStatus(todayItem.id, next)
                toast.add({
                  title:
                    next === "done" ? "Today's task completed" : "Marked pending",
                  description: todayItem.dateLabel,
                  type: next === "done" ? "success" : "info",
                })
              }}
              className={cn(
                "cursor-pointer pt-1 text-left text-base font-semibold transition-colors hover:text-primary",
                todayStatus === "done" && "text-muted-foreground line-through"
              )}
            >
              {todayItem.primaryTitle}
            </button>
          </CardHeader>

          <CardContent className="flex flex-col gap-3 pt-0">
            <div className="flex flex-col gap-1 rounded-md border bg-muted/30 p-2.5 text-xs text-muted-foreground">
              <span className="truncate">
                <strong className="font-medium text-foreground">
                  Reasoning:
                </strong>{" "}
                {todayItem.dailyReasoningTask}
              </span>
              <span className="truncate">
                <strong className="font-medium text-foreground">CA:</strong>{" "}
                {todayItem.dailyCurrentAffairsTask}
              </span>
            </div>

            <Button
              size="sm"
              className="w-full"
              variant={todayStatus === "done" ? "default" : "outline"}
              onClick={() => {
                const next = todayStatus === "done" ? "pending" : "done"
                setDayStatus(todayItem.id, next)
                toast.add({
                  title:
                    next === "done" ? "Today's task completed" : "Marked pending",
                  description: todayItem.dateLabel,
                  type: next === "done" ? "success" : "info",
                })
              }}
            >
              <CheckCircle2Icon data-icon="inline-start" />
              {todayStatus === "done" ? "Completed" : "Mark Done"}
            </Button>
          </CardContent>
        </Card>

        {/* 6 Square Paper Snapshot Boxes Beside Today's Task */}
        <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:col-span-7">
          <Card
            size="sm"
            className="min-w-0 justify-between rounded-lg"
            style={getLeftAccentStyle("var(--nav-overview)")}
          >
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between gap-1">
                <span className="truncate">Paper Format</span>
                <LayersIcon
                  className="size-4 shrink-0"
                  style={{ color: "var(--nav-overview)" }}
                />
              </CardDescription>
              <CardTitle className="text-xl font-bold tabular-nums">
                150 Qs
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              3 hours · Bachelor&apos;s
            </CardContent>
          </Card>

          <Card
            size="sm"
            className="min-w-0 justify-between rounded-lg"
            style={getLeftAccentStyle("var(--nav-roi)")}
          >
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between gap-1">
                <span className="truncate">Max Marks</span>
                <AwardIcon
                  className="size-4 shrink-0"
                  style={{ color: "var(--nav-roi)" }}
                />
              </CardDescription>
              <CardTitle className="text-xl font-bold tabular-nums">
                200
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              +1.33 per correct
            </CardContent>
          </Card>

          <Card
            size="sm"
            className="min-w-0 justify-between rounded-lg"
            style={getLeftAccentStyle("var(--destructive)")}
          >
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between gap-1">
                <span className="truncate">Negative</span>
                <GaugeIcon className="size-4 shrink-0 text-destructive" />
              </CardDescription>
              <CardTitle className="text-xl font-bold text-destructive tabular-nums">
                1/3
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              -0.44 · Option E skip
            </CardContent>
          </Card>

          <Card
            size="sm"
            className="min-w-0 justify-between rounded-lg"
            style={getLeftAccentStyle("var(--saffron)")}
          >
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between gap-1">
                <span className="truncate">4 Raj Units</span>
                <FlameIcon className="size-4 shrink-0 text-saffron" />
              </CardDescription>
              <CardTitle className="text-xl font-bold text-saffron tabular-nums">
                {PAPER_META.rajasthanUnitsAvgQ} Qs
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              avg / paper (21–26)
            </CardContent>
          </Card>

          <Card
            size="sm"
            className="min-w-0 justify-between rounded-lg"
            style={getLeftAccentStyle("var(--success)")}
          >
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between gap-1">
                <span className="truncate">Reasoning</span>
                <TargetIcon className="size-4 shrink-0 text-success" />
              </CardDescription>
              <CardTitle className="text-xl font-bold text-success tabular-nums">
                {PAPER_META.reasoningFixedQ} Qs
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              every paper since 2018
            </CardContent>
          </Card>

          <Card
            size="sm"
            className="min-w-0 justify-between rounded-lg"
            style={getLeftAccentStyle("var(--nav-subject-hub)")}
          >
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between gap-1">
                <span className="truncate">Quick Core</span>
                <SparklesIcon
                  className="size-4 shrink-0"
                  style={{ color: "var(--nav-subject-hub)" }}
                />
              </CardDescription>
              <CardTitle className="text-xl font-bold tabular-nums">
                ~58 Qs
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Best marks / hour
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Row 2: Live Progress Stats (Syllabus, Subjects, Days Left, Concept Cards) */}
      <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        <Card
          size="sm"
          className="min-w-0 justify-between rounded-lg"
          style={getLeftAccentStyle("var(--nav-syllabus)")}
        >
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between gap-1">
              <span className="truncate">Syllabus Completed</span>
              <CheckSquareIcon
                className="size-4 shrink-0"
                style={{ color: "var(--nav-syllabus)" }}
              />
            </CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums">
              {progressStats.syllabusPct}%
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Progress value={progressStats.syllabusPct} />
            <div className="text-xs text-muted-foreground tabular-nums">
              {progressStats.doneBullets} / {progressStats.totalBullets} bullets
            </div>
          </CardContent>
        </Card>

        <Card
          size="sm"
          className="min-w-0 justify-between rounded-lg"
          style={getLeftAccentStyle("var(--nav-subject-hub)")}
        >
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between gap-1">
              <span className="truncate">Subjects Completed</span>
              <ListChecksIcon
                className="size-4 shrink-0"
                style={{ color: "var(--nav-subject-hub)" }}
              />
            </CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums">
              {progressStats.completedSubjects} / 11
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Progress value={progressStats.stepsPct} />
            <div className="text-xs text-muted-foreground tabular-nums">
              {progressStats.stepsDone} / {TOPIC_ORDER_ITEMS.length} study steps
            </div>
          </CardContent>
        </Card>

        <Card
          size="sm"
          className="min-w-0 justify-between rounded-lg"
          style={getLeftAccentStyle("var(--nav-plan)")}
        >
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between gap-1">
              <span className="truncate">Days Left to Target</span>
              <CalendarClockIcon
                className="size-4 shrink-0"
                style={{ color: "var(--nav-plan)" }}
              />
            </CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums">
              {progressStats.daysLeft} days
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Progress value={progressStats.daysPct} />
            <div className="text-xs text-muted-foreground tabular-nums">
              {progressStats.daysDone} / {ALL_DAILY_PLAN.length} plan days done
            </div>
          </CardContent>
        </Card>

        <Card
          size="sm"
          className="min-w-0 justify-between rounded-lg"
          style={getLeftAccentStyle("var(--nav-roi)")}
        >
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between gap-1">
              <span className="truncate">Concept Cards</span>
              <BookOpenCheckIcon
                className="size-4 shrink-0"
                style={{ color: "var(--nav-roi)" }}
              />
            </CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums">
              {progressStats.conceptsDone} / {CONCEPTS_DATA.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Progress value={progressStats.conceptsPct} />
            <div className="text-xs text-muted-foreground tabular-nums">
              {progressStats.conceptsInProgress} in progress ·{" "}
              {progressStats.deferredCount} backlog
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Command Centre Subject Inspector */}
      <Card className="min-w-0" style={getLeftAccentStyle(selectedColor)}>
        <CardHeader className="border-b">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-block size-2.5 rounded-full"
                  style={{ backgroundColor: selectedColor }}
                />
                <CardTitle>Subject Command Centre</CardTitle>
                <Badge variant="outline" style={getSoftPillStyle(selectedColor)}>
                  {selectedSubject.shortName}
                </Badge>
              </div>
              <CardDescription>
                Inspect paper trends, ROI metrics, and concept cards for each
                subject.
              </CardDescription>
            </div>
            <div className="w-full min-w-0 sm:w-80">
              <Select
                items={SUBJECT_SELECT_ITEMS}
                value={selectedSubjectId}
                onValueChange={(val) => {
                  if (val) setSelectedSubjectId(val as SubjectId)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {SUBJECT_SELECT_ITEMS.map((item) => (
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
        <CardContent className="flex flex-col gap-6 pt-5">
          {/* 8 Subject KPIs */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 xl:grid-cols-8">
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Avg Q (21–26)
              </div>
              <div className="mt-1 text-base font-semibold tabular-nums sm:text-lg">
                {selectedSubject.avg2021_26.toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Marks / 200
              </div>
              <div className="mt-1 text-base font-semibold tabular-nums sm:text-lg">
                {selectedSubject.marks2021_26.toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Share
              </div>
              <div className="mt-1 text-base font-semibold tabular-nums sm:text-lg">
                {(selectedSubject.share2021_26 * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Weightage
              </div>
              <div className="mt-1 text-base font-semibold tabular-nums sm:text-lg">
                #{selectedSubject.weightageRank}
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Study Hours
              </div>
              <div className="mt-1 flex items-center gap-1 text-base font-semibold tabular-nums sm:text-lg">
                <ClockIcon className="size-3.5 text-muted-foreground" />
                {selectedSubject.studyHours}h
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Net / 10 hrs
              </div>
              <div className="mt-1 text-base font-semibold tabular-nums sm:text-lg">
                {selectedSubject.netMarksPer10h.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Ease
              </div>
              <div className="mt-1 text-base font-semibold tabular-nums sm:text-lg">
                {selectedSubject.ease}/5
              </div>
            </div>
            <div className="rounded-lg border bg-muted/40 p-2.5 sm:p-3">
              <div className="text-[11px] text-muted-foreground sm:text-xs">
                Verdict
              </div>
              <div className="mt-1">
                <Badge
                  variant={
                    selectedSubject.verdict === "Quick win"
                      ? "default"
                      : selectedSubject.verdict === "Core builder"
                        ? "secondary"
                        : "outline"
                  }
                >
                  {selectedSubject.verdict}
                </Badge>
              </div>
            </div>
          </div>

          {/* Selected Subject Trend + Concept Table */}
          <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium">
                  Questions per Paper (2013–2026)
                </h3>
                <Badge variant="outline" style={getSoftPillStyle(selectedColor)}>
                  2026: {selectedSubject.yearlyQuestions[2026]} Qs (
                  {selectedSubject.delta2026 >= 0 ? "+" : ""}
                  {selectedSubject.delta2026.toFixed(1)})
                </Badge>
              </div>
              <ChartContainer
                config={yearlyChartConfig}
                className="h-52 w-full min-w-0 sm:h-56"
              >
                <BarChart
                  data={selectedSubjectTrend}
                  margin={{ top: 10, right: 6, left: -20, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="year" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} allowDecimals={false} tick={{ fontSize: 11 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    dataKey="questions"
                    fill={selectedColor}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
              <p className="rounded-md border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">How to attack: </span>
                {selectedSubject.howToAttack}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-medium">
                  <BookOpenCheckIcon
                    className="size-4"
                    style={{ color: selectedColor }}
                  />
                  Concept Cards for {selectedSubject.shortName}
                </h3>
                <Badge variant="secondary">
                  Done: {selectedConceptsDone} of {selectedConcepts.length}
                </Badge>
              </div>

              {/* Mobile Concept Cards List */}
              <div className="flex flex-col gap-2.5 md:hidden">
                {selectedConcepts.map((c) => {
                  const status = getConceptStatus(c.key)
                  return (
                    <div
                      key={c.key}
                      style={getLeftAccentStyle(selectedColor)}
                      className="flex flex-col gap-2 rounded-lg border bg-card p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-medium">{c.topic}</div>
                        <div className="flex shrink-0 items-center gap-1">
                          {c.timesAsked !== null && (
                            <Badge variant="outline">{c.timesAsked}x</Badge>
                          )}
                          {c.q2026 !== "-" && (
                            <Badge variant="secondary">Q{c.q2026}</Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {c.conceptInBrief}
                      </p>
                      <p className="rounded bg-muted/40 px-2 py-1 text-xs">
                        {c.memoryHook}
                      </p>
                      <Select
                        items={STATUS_OPTIONS}
                        value={status}
                        onValueChange={(val) => {
                          if (val) setConceptStatus(c.key, val as StudyStatus)
                        }}
                      >
                        <SelectTrigger size="sm" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false}>
                          <SelectGroup>
                            {STATUS_OPTIONS.map((opt) => (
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

              {/* Desktop Concept Cards Table */}
              <div className="hidden rounded-lg border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Topic</TableHead>
                      <TableHead className="w-16 text-right">Asked</TableHead>
                      <TableHead className="w-20">2026 Q</TableHead>
                      <TableHead>Memory Hook</TableHead>
                      <TableHead className="w-32">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedConcepts.map((c) => {
                      const status = getConceptStatus(c.key)
                      return (
                        <TableRow key={c.key}>
                          <TableCell className="font-medium whitespace-normal">
                            <div>{c.topic}</div>
                            <div className="text-xs font-normal text-muted-foreground">
                              {c.conceptInBrief}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono tabular-nums">
                            {c.timesAsked ?? "—"}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {c.q2026 !== "-" ? (
                              <Badge variant="secondary">{c.q2026}</Badge>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-xs text-xs whitespace-normal text-muted-foreground">
                            {c.memoryHook}
                          </TableCell>
                          <TableCell>
                            <Select
                              items={STATUS_OPTIONS}
                              value={status}
                              onValueChange={(val) => {
                                if (val)
                                  setConceptStatus(c.key, val as StudyStatus)
                              }}
                            >
                              <SelectTrigger size="sm" className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent alignItemWithTrigger={false}>
                                <SelectGroup>
                                  {STATUS_OPTIONS.map((opt) => (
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
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weightage Ranking + Average 2021-26 Donut */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-7">
          <CardHeader>
            <CardTitle>Last 5 Years Ranking (2021–2026 Avg)</CardTitle>
            <CardDescription>
              Each subject is color-coded to match its theme across the entire
              planner.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={rankingChartConfig}
              className="h-72 w-full sm:h-80"
            >
              <BarChart
                data={rankingChartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis
                  dataKey="subject"
                  type="category"
                  width={118}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10 }}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, _name, item) => (
                        <span className="font-mono">
                          {value} Qs ({item.payload.marks} marks)
                        </span>
                      )}
                    />
                  }
                />
                <Bar dataKey="avgQ" radius={[0, 6, 6, 0]}>
                  {rankingChartData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="min-w-0 lg:col-span-5">
          <CardHeader>
            <CardTitle>Paper Share (Average 2021–2026)</CardTitle>
            <CardDescription>
              Proportional breakdown of the 150-question prelims paper.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ChartContainer config={donutChartConfig} className="h-52 w-full sm:h-56">
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <span className="font-mono">
                          {name}: {value} Qs
                        </span>
                      )}
                    />
                  }
                />
                <Pie
                  data={donutData}
                  dataKey="avgQ"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {donutData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
              {donutData.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span
                      className="inline-block size-2.5 shrink-0 rounded-xs"
                      style={{ backgroundColor: d.fill }}
                    />
                    <span className="truncate">{d.name}</span>
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {d.avgQ} ({d.share}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Where The Marks Are: 2013-2026 Weightage Heatmap Matrix */}
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Where the Marks Are (2013–2026 Paper-by-Paper Matrix)</CardTitle>
          <CardDescription>
            Tap any subject to inspect it in the Command Centre above.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Mobile Subject Weightage Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {computedSubjects.map((s) => {
              const colorVar = SUBJECT_COLOR_VARS[s.id]
              const isSelected = s.id === selectedSubjectId
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(s.id)}
                  style={getLeftAccentStyle(colorVar)}
                  className={cn(
                    "flex flex-col gap-2 rounded-lg border bg-card p-3 text-left transition-all",
                    isSelected && "ring-2 ring-ring"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: colorVar }}
                      />
                      <span className="text-sm font-semibold">{s.shortName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {s.isRajasthanUnit && (
                        <Badge variant="outline" style={getSoftPillStyle(colorVar)}>
                          Raj
                        </Badge>
                      )}
                      <Badge variant="secondary">#{s.weightageRank}</Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Avg 21–26: </span>
                      <span className="font-mono font-semibold">
                        {s.avg2021_26.toFixed(1)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Marks: </span>
                      <span className="font-mono font-semibold">
                        {s.marks2021_26.toFixed(1)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">2026: </span>
                      <span className="font-mono font-semibold">
                        {s.yearlyQuestions[2026]}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1 pt-1 text-center font-mono text-[10px]">
                    {PAPER_YEARS.map((yr) => (
                      <div
                        key={yr}
                        className={cn(
                          "rounded border px-1 py-0.5",
                          heatCellClass(s.yearlyQuestions[yr])
                        )}
                      >
                        <div className="text-[9px] text-muted-foreground">
                          {String(yr).slice(2)}
                        </div>
                        <div>{s.yearlyQuestions[yr]}</div>
                      </div>
                    ))}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Desktop Matrix Table */}
          <div className="hidden rounded-lg border md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  {PAPER_YEARS.map((yr) => (
                    <TableHead key={yr} className="text-right tabular-nums">
                      {yr}
                    </TableHead>
                  ))}
                  <TableHead className="text-right">Avg 21–26</TableHead>
                  <TableHead className="text-right">Avg All 7</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                  <TableHead className="text-right">Marks</TableHead>
                  <TableHead className="text-right">26 vs Avg</TableHead>
                  <TableHead className="text-right">Rank</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {computedSubjects.map((s) => {
                  const colorVar = SUBJECT_COLOR_VARS[s.id]
                  return (
                    <TableRow
                      key={s.id}
                      className={cn(
                        "cursor-pointer",
                        s.id === selectedSubjectId && "bg-muted/60"
                      )}
                      onClick={() => setSelectedSubjectId(s.id)}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: colorVar }}
                          />
                          <span>{s.name}</span>
                          {s.isRajasthanUnit && (
                            <Badge variant="outline" style={getSoftPillStyle(colorVar)}>
                              Raj
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      {PAPER_YEARS.map((yr) => {
                        const val = s.yearlyQuestions[yr]
                        return (
                          <TableCell
                            key={yr}
                            className={cn(
                              "text-right font-mono tabular-nums",
                              heatCellClass(val)
                            )}
                          >
                            {val}
                          </TableCell>
                        )
                      })}
                      <TableCell className="text-right font-mono font-semibold tabular-nums">
                        {s.avg2021_26.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground tabular-nums">
                        {s.avgAll7.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {(s.share2021_26 * 100).toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {s.marks2021_26.toFixed(1)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-mono tabular-nums",
                          s.delta2026 > 0
                            ? "text-success"
                            : s.delta2026 < 0
                              ? "text-destructive"
                              : "text-muted-foreground"
                        )}
                      >
                        {s.delta2026 > 0
                          ? `+${s.delta2026.toFixed(1)}`
                          : s.delta2026.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold tabular-nums">
                        #{s.weightageRank}
                      </TableCell>
                    </TableRow>
                  )
                })}
                <TableRow className="bg-muted/50 font-semibold">
                  <TableCell>Total</TableCell>
                  {PAPER_YEARS.map((yr) => (
                    <TableCell
                      key={yr}
                      className="text-right font-mono tabular-nums"
                    >
                      {totalByYear[yr]}
                    </TableCell>
                  ))}
                  <TableCell className="text-right font-mono tabular-nums">
                    150.0
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    150.0
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    100.0%
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    200.0
                  </TableCell>
                  <TableCell className="text-right">—</TableCell>
                  <TableCell className="text-right">—</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
