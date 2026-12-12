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
  CheckCircle2Icon,
  ClockIcon,
  FlameIcon,
  GaugeIcon,
  LayersIcon,
  SparklesIcon,
  TargetIcon,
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
import { Checkbox } from "@/components/ui/checkbox"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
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
  PAPER_META,
  PAPER_YEARS,
  StudyStatus,
  SUBJECTS_DATA,
  SubjectId,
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

  const todayLookup = React.useMemo(() => {
    const todayIso = mounted ? getLocalIsoToday() : "2026-12-14"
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
  }, [mounted])

  const todayItem = todayLookup.item
  const todayStatus = getDayStatus(todayItem.id)
  const todayColor =
    todayItem.dayType === "backlog" || todayItem.dayType === "mock"
      ? DAY_TYPE_COLOR_VARS[todayItem.dayType]
      : SUBJECT_COLOR_VARS[resolveSubjectIdFromLabel(todayItem.primarySubject)]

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
      {/* Minimal Today's Task Card */}
      <Card size="sm" style={getLeftAccentStyle(todayColor)}>
        <CardContent className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <Badge variant="outline" style={getSoftPillStyle(todayColor)}>
                <CalendarCheck2Icon />
                {todayLookup.tag}
              </Badge>
              <span className="font-mono text-muted-foreground">
                {todayItem.dateLabel} · W{todayItem.weekNumber}
              </span>
              <Badge variant="secondary" className="font-mono">
                {todayItem.targetHours.toFixed(1)}h
              </Badge>
            </div>
            <label
              htmlFor={`today-task-${todayItem.id}`}
              className="flex cursor-pointer items-start gap-2.5 py-0.5"
            >
              <Checkbox
                id={`today-task-${todayItem.id}`}
                checked={todayStatus === "done"}
                onCheckedChange={(checked) => {
                  const next = checked ? "done" : "pending"
                  setDayStatus(todayItem.id, next)
                  toast.add({
                    title:
                      next === "done"
                        ? "Today's task completed"
                        : "Marked pending",
                    description: todayItem.dateLabel,
                    type: next === "done" ? "success" : "info",
                  })
                }}
                className="mt-1 shrink-0"
              />
              <span
                className={cn(
                  "text-sm font-semibold sm:text-base",
                  todayStatus === "done" && "text-muted-foreground line-through"
                )}
              >
                {todayItem.primaryTitle}
              </span>
            </label>
            <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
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
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              size="sm"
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
              {todayStatus === "done" ? "Done" : "Mark Done"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Paper at a Glance KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
        <Card size="sm" style={getLeftAccentStyle("var(--nav-overview)")}>
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between">
              <span>Paper Format</span>
              <LayersIcon
                className="size-4"
                style={{ color: "var(--nav-overview)" }}
              />
            </CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums sm:text-2xl">
              150 Qs
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            in 3 hours (Bachelor&apos;s level)
          </CardContent>
        </Card>

        <Card size="sm" style={getLeftAccentStyle("var(--nav-roi)")}>
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between">
              <span>Max Marks</span>
              <AwardIcon
                className="size-4"
                style={{ color: "var(--nav-roi)" }}
              />
            </CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums sm:text-2xl">
              200
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            +1.33 per correct answer
          </CardContent>
        </Card>

        <Card size="sm" style={getLeftAccentStyle("var(--destructive)")}>
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between">
              <span>Negative</span>
              <GaugeIcon className="size-4 text-destructive" />
            </CardDescription>
            <CardTitle className="text-xl font-bold text-destructive tabular-nums sm:text-2xl">
              1/3
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            -0.44 wrong · Option E skip
          </CardContent>
        </Card>

        <Card size="sm" style={getLeftAccentStyle("var(--saffron)")}>
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between">
              <span>4 Rajasthan Units</span>
              <FlameIcon className="size-4 text-saffron" />
            </CardDescription>
            <CardTitle className="text-xl font-bold text-saffron tabular-nums sm:text-2xl">
              {PAPER_META.rajasthanUnitsAvgQ} Qs
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            avg per paper (2021–26)
          </CardContent>
        </Card>

        <Card
          size="sm"
          className="col-span-2 sm:col-span-1"
          style={getLeftAccentStyle("var(--success)")}
        >
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center justify-between">
              <span>Reasoning &amp; Maths</span>
              <TargetIcon className="size-4 text-success" />
            </CardDescription>
            <CardTitle className="text-xl font-bold text-success tabular-nums sm:text-2xl">
              {PAPER_META.reasoningFixedQ} Qs
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            every paper since 2018
          </CardContent>
        </Card>
      </div>

      <Alert style={getLeftAccentStyle("var(--saffron)")}>
        <SparklesIcon className="text-saffron" />
        <AlertTitle>Read This First — The 58-Question Core Engine</AlertTitle>
        <AlertDescription>
          {PAPER_META.quickWin58Note} Start with Indian Polity → Rajasthan
          Polity, then Geography, Economy, and daily Reasoning + Current Affairs.
        </AlertDescription>
      </Alert>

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
