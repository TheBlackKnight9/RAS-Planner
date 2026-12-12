"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
} from "recharts"
import {
  ArrowDownUpIcon,
  BookOpenCheckIcon,
  CompassIcon,
  FlameIcon,
  ListOrderedIcon,
  TargetIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  getLeftAccentStyle,
  getSoftPillStyle,
  SUBJECT_COLOR_VARS,
} from "@/lib/ras-colors"
import {
  computeAllSubjects,
  CONCEPTS_DATA,
  OFFICIAL_SYLLABUS,
  PAPER_YEARS,
  STUDY_ORDER_BLOCKS,
  StudyStatus,
  SubjectId,
  TOPIC_ORDER_ITEMS,
} from "@/lib/ras-data"
import { useRasStore } from "@/lib/ras-store"
import { cn } from "@/lib/utils"

type SortMode = "sequence" | "marks" | "preference" | "rajasthan"

const SORT_ITEMS = [
  { label: "Learn Sequence (Study Order)", value: "sequence" },
  { label: "Marks / Weightage (High → Low)", value: "marks" },
  { label: "ROI Preference (Net / 10h)", value: "preference" },
  { label: "Rajasthan Units First (53 Qs)", value: "rajasthan" },
]

const STATUS_OPTIONS = [
  { label: "Not started", value: "Not started" },
  { label: "In progress", value: "In progress" },
  { label: "Done", value: "Done" },
]

// Exact ras-study-order sequence index for all 11 subjects
const LEARNING_SEQUENCE_INFO: Record<
  SubjectId,
  { seqIndex: number; blockLabel: string; targetDates: string; rationale: string }
> = {
  "reasoning-maths": {
    seqIndex: 1,
    blockLabel: "Daily (Start Day 1)",
    targetDates: "14 Dec – 31 Aug (Daily)",
    rationale: "20 fixed Qs/paper; skills compound only with daily practice.",
  },
  "current-affairs": {
    seqIndex: 2,
    blockLabel: "Daily (20 min/day)",
    targetDates: "14 Dec – 31 Aug (Daily)",
    rationale: "22 Qs/paper (~15%); cannot be crammed at the end.",
  },
  "indian-polity": {
    seqIndex: 3,
    blockLabel: "Block 1 · Part A",
    targetDates: "21 Dec – 5 Jan",
    rationale: "Fixed constitutional base before state-level Rajasthan Polity.",
  },
  "raj-polity": {
    seqIndex: 4,
    blockLabel: "Block 1 · Part B",
    targetDates: "6 Jan – 17 Jan",
    rationale: "#1 ROI Quick Win (2.88 net marks/10h); state mirror of Indian Polity.",
  },
  "world-india-geo": {
    seqIndex: 5,
    blockLabel: "Block 2 · Part A",
    targetDates: "18 Jan – 24 Jan",
    rationale: "Short map-first foundation before high-scoring Rajasthan Geography.",
  },
  "raj-geo": {
    seqIndex: 6,
    blockLabel: "Block 2 · Part B",
    targetDates: "25 Jan – 14 Feb",
    rationale: "Direct recall lists, districts & reserves (2.00 net marks/10h).",
  },
  "indian-economy": {
    seqIndex: 7,
    blockLabel: "Block 3 · Part A",
    targetDates: "15 Feb – 3 Mar",
    rationale: "Budget, deficit & monetary concepts before State Budget & schemes.",
  },
  "raj-economy": {
    seqIndex: 8,
    blockLabel: "Block 3 · Part B",
    targetDates: "4 Mar – 14 Mar",
    rationale: "Quick Win (1.96 net marks/10h) via Economic Review & State Budget.",
  },
  "raj-history": {
    seqIndex: 9,
    blockLabel: "Block 4",
    targetDates: "15 Mar – 11 Apr",
    rationale: "Biggest static block (~15.3 Qs). Start with 2–3d 1757–1947 timeline.",
  },
  "indian-history": {
    seqIndex: 10,
    blockLabel: "Block 5",
    targetDates: "12 Apr – 16 May",
    rationale: "Wide syllabus; stick strictly to the 9 repeating Concept Cards.",
  },
  "science-tech": {
    seqIndex: 11,
    blockLabel: "Block 6 (Last)",
    targetDates: "17 May – 13 Jun",
    rationale: "Least predictable (0.64 net/10h); goes last and stays selective.",
  },
}

const pyqTopicsChartConfig = {
  timesAsked: { label: "Times Asked (2018–24)", color: "var(--chart-2)" },
} satisfies ChartConfig

const yearlyTrendConfig = {
  questions: { label: "Questions", color: "var(--chart-3)" },
} satisfies ChartConfig

export function SubjectHubView() {
  const {
    subjectOverrides,
    getConceptStatus,
    setConceptStatus,
    getTopicOrderStatus,
    setTopicOrderStatus,
    isSyllabusBulletDone,
    toggleSyllabusBullet,
  } = useRasStore()

  const [sortMode, setSortMode] = React.useState<SortMode>("sequence")
  const [selectedSubjectId, setSelectedSubjectId] =
    React.useState<SubjectId>("raj-polity")

  const computedSubjects = React.useMemo(
    () => computeAllSubjects(subjectOverrides),
    [subjectOverrides]
  )

  const sortedSubjects = React.useMemo(() => {
    const list = [...computedSubjects]
    if (sortMode === "sequence") {
      return list.sort(
        (a, b) =>
          LEARNING_SEQUENCE_INFO[a.id].seqIndex -
          LEARNING_SEQUENCE_INFO[b.id].seqIndex
      )
    }
    if (sortMode === "marks") {
      return list.sort((a, b) => b.marks2021_26 - a.marks2021_26)
    }
    if (sortMode === "preference") {
      return list.sort((a, b) => b.netMarksPer10h - a.netMarksPer10h)
    }
    // rajasthan first, then ROI
    return list.sort((a, b) => {
      if (a.isRajasthanUnit !== b.isRajasthanUnit) {
        return a.isRajasthanUnit ? -1 : 1
      }
      return b.netMarksPer10h - a.netMarksPer10h
    })
  }, [computedSubjects, sortMode])

  const selectedSubject = React.useMemo(
    () =>
      computedSubjects.find((s) => s.id === selectedSubjectId) ??
      computedSubjects[0],
    [computedSubjects, selectedSubjectId]
  )

  const selectedColor = SUBJECT_COLOR_VARS[selectedSubject.id]
  const seqInfo = LEARNING_SEQUENCE_INFO[selectedSubject.id]

  // Concept cards for selected subject sorted by PYQ recurrence (highest first)
  const subjectConcepts = React.useMemo(
    () =>
      [...CONCEPTS_DATA.filter((c) => c.subjectId === selectedSubject.id)].sort(
        (a, b) => (b.timesAsked ?? 0) - (a.timesAsked ?? 0)
      ),
    [selectedSubject.id]
  )

  const pyqChartData = React.useMemo(
    () =>
      subjectConcepts.map((c) => ({
        topic: c.topic.length > 24 ? `${c.topic.slice(0, 22)}…` : c.topic,
        fullTopic: c.topic,
        timesAsked: c.timesAsked ?? 1,
        hasCount: c.timesAsked !== null,
        seenIn2026: c.seenIn2026,
      })),
    [subjectConcepts]
  )

  const subjectTrendData = React.useMemo(
    () =>
      PAPER_YEARS.map((yr) => ({
        year: String(yr),
        questions: selectedSubject.yearlyQuestions[yr],
      })),
    [selectedSubject]
  )

  // Ordered steps from ras-study-order for this subject
  const subjectOrderSteps = React.useMemo(
    () => TOPIC_ORDER_ITEMS.filter((t) => t.subjectId === selectedSubject.id),
    [selectedSubject.id]
  )

  // Official 09-01-2026 syllabus unit for this subject
  const syllabusUnit = React.useMemo(
    () => OFFICIAL_SYLLABUS.find((u) => u.subjectId === selectedSubject.id),
    [selectedSubject.id]
  )

  const syllabusProgress = React.useMemo(() => {
    if (!syllabusUnit) return { done: 0, total: 0, pct: 0 }
    let total = 0
    let done = 0
    syllabusUnit.sections.forEach((sec, sIdx) => {
      sec.bullets.forEach((_, bIdx) => {
        total += 1
        if (isSyllabusBulletDone(`${syllabusUnit.id}-${sIdx}-${bIdx}`)) {
          done += 1
        }
      })
    })
    return {
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    }
  }, [syllabusUnit, isSyllabusBulletDone])

  const dailyBlockNote = React.useMemo(
    () => STUDY_ORDER_BLOCKS.find((b) => b.order === "Daily"),
    []
  )

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Header Sort & Preference Controls */}
      <Card style={getLeftAccentStyle("var(--nav-subject-hub)")}>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-2">
                <CompassIcon
                  className="size-4"
                  style={{ color: "var(--nav-subject-hub)" }}
                />
                Subject Hub — Marks, Preference, PYQ Topics &amp; Sequence
              </CardTitle>
              <CardDescription>
                Sort all 11 subjects by learning sequence, marks out of 200, ROI
                preference, or Rajasthan units, then tap any subject to inspect
                its complete syllabus, PYQ chart, and step-by-step sequence.
              </CardDescription>
            </div>

            {/* Mobile Sort Select */}
            <div className="w-full lg:hidden">
              <Select
                items={SORT_ITEMS}
                value={sortMode}
                onValueChange={(val) => {
                  if (val) setSortMode(val as SortMode)
                }}
              >
                <SelectTrigger className="w-full">
                  <ArrowDownUpIcon className="text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {SORT_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Desktop Sort ToggleGroup */}
            <div className="hidden lg:block">
              <ToggleGroup
                variant="outline"
                size="sm"
                value={[sortMode]}
                onValueChange={(vals) => {
                  if (vals[0]) setSortMode(vals[0] as SortMode)
                }}
              >
                <ToggleGroupItem value="sequence">Sequence</ToggleGroupItem>
                <ToggleGroupItem value="marks">Marks</ToggleGroupItem>
                <ToggleGroupItem value="preference">Preference (ROI)</ToggleGroupItem>
                <ToggleGroupItem value="rajasthan">Rajasthan First</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
        </CardHeader>

        {/* All 11 Subject Selector Cards sorted by chosen mode */}
        <CardContent>
          <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedSubjects.map((s, idx) => {
              const colorVar = SUBJECT_COLOR_VARS[s.id]
              const info = LEARNING_SEQUENCE_INFO[s.id]
              const isSelected = s.id === selectedSubjectId
              const unit = OFFICIAL_SYLLABUS.find((u) => u.subjectId === s.id)
              let totalB = 0
              let doneB = 0
              unit?.sections.forEach((sec, sIdx) => {
                sec.bullets.forEach((_, bIdx) => {
                  totalB += 1
                  if (isSyllabusBulletDone(`${unit.id}-${sIdx}-${bIdx}`)) doneB += 1
                })
              })

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(s.id)}
                  style={
                    isSelected
                      ? {
                          ...getLeftAccentStyle(colorVar),
                          ...getSoftPillStyle(colorVar),
                        }
                      : getLeftAccentStyle(colorVar)
                  }
                  className={cn(
                    "flex flex-col gap-2 rounded-xl border bg-card p-3 text-left transition-all hover:bg-muted/40",
                    isSelected && "ring-1 ring-current shadow-xs"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      style={getSoftPillStyle(colorVar)}
                    >
                      #{idx + 1} · {info.blockLabel}
                    </Badge>
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {s.marks2021_26.toFixed(1)}m
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: colorVar }}
                    />
                    <span className="truncate text-sm font-semibold text-foreground">
                      {s.shortName}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
                    <span>
                      {s.avg2021_26.toFixed(1)} Q · {s.netMarksPer10h.toFixed(2)}/10h
                    </span>
                    <span className="font-mono">
                      {doneB}/{totalB} syl
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Subject Deep-Dive Hub */}
      <Card className="min-w-0" style={getLeftAccentStyle(selectedColor)}>
        <CardHeader className="border-b">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="size-3 rounded-full"
                  style={{ backgroundColor: selectedColor }}
                />
                <CardTitle className="text-lg sm:text-xl">
                  {selectedSubject.name}
                </CardTitle>
                <Badge
                  variant="outline"
                  style={getSoftPillStyle(selectedColor)}
                >
                  {seqInfo.blockLabel}
                </Badge>
                {selectedSubject.isRajasthanUnit && (
                  <Badge variant="secondary">Rajasthan Unit</Badge>
                )}
              </div>
              <CardDescription>
                Target Dates: <span className="font-mono">{seqInfo.targetDates}</span>{" "}
                · {seqInfo.rationale}
              </CardDescription>
            </div>
            <Badge
              variant={
                selectedSubject.verdict === "Quick win"
                  ? "default"
                  : selectedSubject.verdict === "Core builder"
                    ? "secondary"
                    : "outline"
              }
            >
              {selectedSubject.verdict} (Rank #{selectedSubject.priorityRank})
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 pt-5">
          {/* Subject Marks, Preference & Attack KPIs */}
          <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg border bg-muted/35 p-3">
              <div className="text-xs text-muted-foreground">Marks / 200</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                {selectedSubject.marks2021_26.toFixed(1)}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {selectedSubject.avg2021_26.toFixed(1)} avg Qs
              </div>
            </div>

            <div className="rounded-lg border bg-muted/35 p-3">
              <div className="text-xs text-muted-foreground">ROI Preference</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                {selectedSubject.netMarksPer10h.toFixed(2)}
              </div>
              <div className="text-[11px] text-muted-foreground">
                net marks / 10h
              </div>
            </div>

            <div className="rounded-lg border bg-muted/35 p-3">
              <div className="text-xs text-muted-foreground">Study Budget</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                {selectedSubject.studyHours} hrs
              </div>
              <div className="text-[11px] text-muted-foreground">
                Ease {selectedSubject.ease}/5
              </div>
            </div>

            <div className="rounded-lg border bg-muted/35 p-3">
              <div className="text-xs text-muted-foreground">Weightage Rank</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                #{selectedSubject.weightageRank}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {(selectedSubject.share2021_26 * 100).toFixed(1)}% share
              </div>
            </div>

            <div className="rounded-lg border bg-muted/35 p-3">
              <div className="text-xs text-muted-foreground">Learn Order</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                #{seqInfo.seqIndex} / 11
              </div>
              <div className="text-[11px] text-muted-foreground">
                {seqInfo.blockLabel}
              </div>
            </div>

            <div className="rounded-lg border bg-muted/35 p-3">
              <div className="text-xs text-muted-foreground">Syllabus Done</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                {syllabusProgress.pct}%
              </div>
              <div className="text-[11px] text-muted-foreground">
                {syllabusProgress.done}/{syllabusProgress.total} bullets
              </div>
            </div>
          </div>

          <div
            style={getLeftAccentStyle(selectedColor)}
            className="rounded-lg border bg-muted/25 px-3.5 py-2.5 text-xs sm:text-sm"
          >
            <span className="font-semibold">How to Attack: </span>
            <span className="text-muted-foreground">
              {selectedSubject.howToAttack}
            </span>
          </div>

          {/* Charts Row: Top PYQ Topics Chart + 7-Paper Weightage Trend */}
          <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-3 rounded-xl border p-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <FlameIcon
                    className="size-4"
                    style={{ color: selectedColor }}
                  />
                  Top Topics by PYQ Frequency (2018–24)
                </h3>
                <Badge variant="outline">
                  Green = in 2026 · Amber = unseen
                </Badge>
              </div>
              <ChartContainer
                config={pyqTopicsChartConfig}
                className="h-60 w-full sm:h-64"
              >
                <BarChart
                  data={pyqChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    dataKey="topic"
                    type="category"
                    width={136}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10 }}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(_val, _name, item) => (
                          <span className="font-mono">
                            {item.payload.fullTopic}:{" "}
                            {item.payload.hasCount
                              ? `${item.payload.timesAsked}x asked`
                              : "Syllabus / 2026 baseline"}
                          </span>
                        )}
                      />
                    }
                  />
                  <Bar dataKey="timesAsked" radius={[0, 6, 6, 0]}>
                    {pyqChartData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          !entry.hasCount
                            ? selectedColor
                            : entry.seenIn2026
                              ? "var(--chart-2)"
                              : "var(--chart-4)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>

            <div className="flex min-w-0 flex-col gap-3 rounded-xl border p-4 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <TargetIcon
                    className="size-4"
                    style={{ color: selectedColor }}
                  />
                  Questions Asked (2013–2026)
                </h3>
                <Badge variant="secondary">
                  2026: {selectedSubject.yearlyQuestions[2026]} Qs
                </Badge>
              </div>
              <ChartContainer
                config={yearlyTrendConfig}
                className="h-60 w-full sm:h-64"
              >
                <BarChart
                  data={subjectTrendData}
                  margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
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
            </div>
          </div>

          {/* Sequence to Learn (ras-study-order) */}
          <div className="flex flex-col gap-3 rounded-xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <ListOrderedIcon
                  className="size-4"
                  style={{ color: selectedColor }}
                />
                Exact Sequence to Learn ({seqInfo.blockLabel})
              </h3>
              <Badge variant="outline" style={getSoftPillStyle(selectedColor)}>
                {seqInfo.targetDates}
              </Badge>
            </div>

            {subjectOrderSteps.length > 0 ? (
              <div className="grid min-w-0 grid-cols-1 gap-2.5 md:grid-cols-2">
                {subjectOrderSteps.map((step) => {
                  const status = getTopicOrderStatus(step.id)
                  return (
                    <div
                      key={step.id}
                      style={getLeftAccentStyle(selectedColor)}
                      className="flex flex-col justify-between gap-2 rounded-lg border bg-muted/20 p-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs text-muted-foreground">
                          Block {step.block} · Step {step.step}
                        </div>
                        <div className="text-sm font-medium">{step.topic}</div>
                      </div>
                      <div className="w-full shrink-0 sm:w-36">
                        <Select
                          items={STATUS_OPTIONS}
                          value={status}
                          onValueChange={(val) => {
                            if (val)
                              setTopicOrderStatus(step.id, val as StudyStatus)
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
                    </div>
                  )
                })}
              </div>
            ) : (
              <div
                style={getLeftAccentStyle(selectedColor)}
                className="rounded-lg border bg-muted/25 p-3 text-xs sm:text-sm"
              >
                <div className="font-semibold">
                  Daily Running Subject (14 Dec 2026 – 31 Aug 2027)
                </div>
                <p className="mt-1 text-muted-foreground">
                  {dailyBlockNote?.why} Rotate systematically through the{" "}
                  {subjectConcepts.length} Concept Cards below alongside every
                  core block.
                </p>
              </div>
            )}
          </div>

          {/* Top PYQ Concept Cards for this subject */}
          <div className="flex flex-col gap-3 rounded-xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <BookOpenCheckIcon
                  className="size-4"
                  style={{ color: selectedColor }}
                />
                High-Yield Concept Cards ({subjectConcepts.length} topics, sorted
                by PYQ count)
              </h3>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-2.5 md:grid-cols-2">
              {subjectConcepts.map((c) => {
                const status = getConceptStatus(c.key)
                return (
                  <div
                    key={c.key}
                    style={getLeftAccentStyle(selectedColor)}
                    className="flex flex-col gap-2 rounded-lg border bg-card p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold">{c.topic}</span>
                      <div className="flex shrink-0 items-center gap-1">
                        {c.timesAsked !== null && (
                          <Badge
                            variant="outline"
                            style={getSoftPillStyle(selectedColor)}
                          >
                            {c.timesAsked}x
                          </Badge>
                        )}
                        {c.q2026 !== "-" && (
                          <Badge variant="secondary">✓ {c.q2026}</Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {c.conceptInBrief}
                    </p>
                    <div className="rounded bg-muted/40 px-2.5 py-1.5 text-xs">
                      <span className="font-medium">Hook: </span>
                      {c.memoryHook}
                    </div>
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
          </div>

          {/* Whole Official 09-01-2026 Syllabus for Selected Subject */}
          {syllabusUnit && (
            <div className="flex flex-col gap-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">
                  Official 09-01-2026 Syllabus: {syllabusUnit.unitTitle}
                </h3>
                <Badge variant="outline" style={getSoftPillStyle(selectedColor)}>
                  {syllabusProgress.done}/{syllabusProgress.total} (
                  {syllabusProgress.pct}%)
                </Badge>
              </div>
              <Progress value={syllabusProgress.pct} />
              <div className="flex flex-col gap-4 pt-1">
                {syllabusUnit.sections.map((sec, sIdx) => (
                  <div key={sIdx} className="flex flex-col gap-2">
                    {sec.title && (
                      <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {sec.title}
                      </div>
                    )}
                    <div className="flex flex-col gap-2">
                      {sec.bullets.map((bullet, bIdx) => {
                        const bulletId = `${syllabusUnit.id}-${sIdx}-${bIdx}`
                        const checked = isSyllabusBulletDone(bulletId)
                        return (
                          <label
                            key={bulletId}
                            htmlFor={`hub-${bulletId}`}
                            style={getLeftAccentStyle(selectedColor)}
                            className="flex cursor-pointer items-start gap-2.5 rounded-md border bg-muted/20 px-3 py-2 text-sm transition-colors hover:bg-muted/40"
                          >
                            <Checkbox
                              id={`hub-${bulletId}`}
                              checked={checked}
                              onCheckedChange={() =>
                                toggleSyllabusBullet(bulletId)
                              }
                              className="mt-0.5"
                            />
                            <span
                              className={
                                checked
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                              }
                            >
                              {bullet}
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
