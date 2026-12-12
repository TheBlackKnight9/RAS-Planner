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
  BookMarkedIcon,
  CheckSquareIcon,
  FlameIcon,
  Layers3Icon,
  SearchIcon,
  TrendingUpIcon,
} from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import {
  getLeftAccentStyle,
  getSoftPillStyle,
  SUBJECT_COLOR_VARS,
} from "@/lib/ras-colors"
import {
  CONCEPTS_DATA,
  OFFICIAL_SYLLABUS,
  PAPER_META,
  StudyStatus,
  SUBJECTS_DATA,
  TOP_20_RECURRING_TOPICS,
} from "@/lib/ras-data"
import { useRasStore } from "@/lib/ras-store"

import { SubjectHubView } from "./subject-hub-view"

const SUBJECT_FILTER_ITEMS = [
  { label: "All 11 Subjects (71 Topics)", value: "all" },
  ...SUBJECTS_DATA.map((s) => ({ label: s.name, value: s.id })),
]

const STATUS_FILTER_ITEMS = [
  { label: "All Statuses", value: "all" },
  { label: "Not started", value: "Not started" },
  { label: "In progress", value: "In progress" },
  { label: "Done", value: "Done" },
]

const SEEN_2026_ITEMS = [
  { label: "All 2026 Sightings", value: "all" },
  { label: "Seen in 2026 Paper", value: "seen" },
  { label: "Not in 2026 Q1–100 (Revise!)", value: "unseen" },
]

const ROW_STATUS_ITEMS = [
  { label: "Not started", value: "Not started" },
  { label: "In progress", value: "In progress" },
  { label: "Done", value: "Done" },
]

const top20ChartConfig = {
  count: {
    label: "Times Asked (2018–24)",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

export function SyllabusConceptsView() {
  const {
    getConceptStatus,
    setConceptStatus,
    isSyllabusBulletDone,
    toggleSyllabusBullet,
  } = useRasStore()

  const [subjectFilter, setSubjectFilter] = React.useState("all")
  const [statusFilter, setStatusFilter] = React.useState("all")
  const [seenFilter, setSeenFilter] = React.useState("all")
  const [query, setQuery] = React.useState("")

  const conceptsDone = CONCEPTS_DATA.filter(
    (c) => getConceptStatus(c.key) === "Done"
  ).length

  const totalSyllabusBullets = React.useMemo(
    () =>
      OFFICIAL_SYLLABUS.reduce(
        (sum, u) =>
          sum + u.sections.reduce((s2, sec) => s2 + sec.bullets.length, 0),
        0
      ),
    []
  )

  const doneSyllabusBullets = React.useMemo(() => {
    let count = 0
    for (const unit of OFFICIAL_SYLLABUS) {
      unit.sections.forEach((sec, sIdx) => {
        sec.bullets.forEach((_, bIdx) => {
          if (isSyllabusBulletDone(`${unit.id}-${sIdx}-${bIdx}`)) count += 1
        })
      })
    }
    return count
  }, [isSyllabusBulletDone])

  const filteredConcepts = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return CONCEPTS_DATA.filter((c) => {
      if (subjectFilter !== "all" && c.subjectId !== subjectFilter) return false
      if (statusFilter !== "all" && getConceptStatus(c.key) !== statusFilter)
        return false
      if (seenFilter === "seen" && !c.seenIn2026) return false
      if (seenFilter === "unseen" && c.seenIn2026) return false
      if (q) {
        const hay =
          `${c.subject} ${c.topic} ${c.conceptInBrief} ${c.memoryHook}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [subjectFilter, statusFilter, seenFilter, query, getConceptStatus])

  const recurringUnseenCards = React.useMemo(
    () =>
      CONCEPTS_DATA.filter(
        (c) => c.timesAsked !== null && c.timesAsked >= 3 && !c.seenIn2026
      ),
    []
  )

  const top20ChartData = React.useMemo(
    () =>
      TOP_20_RECURRING_TOPICS.map((t) => ({
        shortLabel: t.topic,
        label: `${t.topic} [${t.subject}]`,
        count: t.count,
        in2026: t.in2026,
      })),
    []
  )

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        <Card size="sm" style={getLeftAccentStyle("var(--nav-syllabus)")}>
          <CardHeader className="pb-1">
            <CardDescription>Concept Cards</CardDescription>
            <CardTitle className="text-base font-bold tabular-nums sm:text-xl">
              {conceptsDone} / {CONCEPTS_DATA.length} Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress
              value={Math.round((conceptsDone / CONCEPTS_DATA.length) * 100)}
            >
              <ProgressLabel className="text-[11px] font-normal text-muted-foreground sm:text-xs">
                Mastered
              </ProgressLabel>
              <ProgressValue />
            </Progress>
          </CardContent>
        </Card>

        <Card size="sm" style={getLeftAccentStyle("var(--nav-overview)")}>
          <CardHeader className="pb-1">
            <CardDescription>09-01-2026 Syllabus</CardDescription>
            <CardTitle className="text-base font-bold tabular-nums sm:text-xl">
              {doneSyllabusBullets} / {totalSyllabusBullets} Bullets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress
              value={Math.round(
                (doneSyllabusBullets / totalSyllabusBullets) * 100
              )}
            >
              <ProgressLabel className="text-[11px] font-normal text-muted-foreground sm:text-xs">
                11 RPSC units
              </ProgressLabel>
              <ProgressValue />
            </Progress>
          </CardContent>
        </Card>

        <Card
          size="sm"
          className="col-span-2 lg:col-span-1"
          style={getLeftAccentStyle("var(--saffron)")}
        >
          <CardHeader className="pb-1">
            <CardDescription>PYQ Recurrence (2018–26)</CardDescription>
            <CardTitle className="text-base font-bold tabular-nums sm:text-xl">
              {PAPER_META.recurringStats.seenAgainIn2026} Repeated
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {PAPER_META.recurringStats.notSeenIn2026Q100} recurring topics unseen
            in 2026 Q1–100 · {PAPER_META.recurringStats.historyBlockTypes2026}{" "}
            History Qs statement/match/order.
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="concepts" className="flex flex-col gap-4">
        <TabsList className="h-auto! w-full flex-wrap justify-start gap-1 sm:w-fit">
          <TabsTrigger value="concepts">
            <BookMarkedIcon />
            Concepts (71)
          </TabsTrigger>
          <TabsTrigger value="syllabus">
            <CheckSquareIcon />
            Official Syllabus
          </TabsTrigger>
          <TabsTrigger value="subject-hub" className="md:hidden">
            <Layers3Icon />
            Subject Hub
          </TabsTrigger>
          <TabsTrigger value="recurring">
            <TrendingUpIcon />
            Top 20 &amp; 13 Unseen
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: ALL 71 CONCEPT CARDS */}
        <TabsContent value="concepts">
          <Card className="min-w-0">
            <CardHeader className="border-b">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <CardTitle>All 71 Concept Cards (Concepts Sheet)</CardTitle>
                  <CardDescription>
                    Color-coded by subject — track PYQ recurrence counts, 2026
                    question numbers, and memory hooks.
                  </CardDescription>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
                  <InputGroup className="w-full lg:w-52">
                    <InputGroupAddon>
                      <SearchIcon />
                    </InputGroupAddon>
                    <InputGroupInput
                      placeholder="Search topic or hook..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </InputGroup>

                  <Select
                    items={SUBJECT_FILTER_ITEMS}
                    value={subjectFilter}
                    onValueChange={(val) => {
                      if (val) setSubjectFilter(val)
                    }}
                  >
                    <SelectTrigger className="w-full lg:w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {SUBJECT_FILTER_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Select
                    items={STATUS_FILTER_ITEMS}
                    value={statusFilter}
                    onValueChange={(val) => {
                      if (val) setStatusFilter(val)
                    }}
                  >
                    <SelectTrigger className="w-full lg:w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {STATUS_FILTER_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <Select
                    items={SEEN_2026_ITEMS}
                    value={seenFilter}
                    onValueChange={(val) => {
                      if (val) setSeenFilter(val)
                    }}
                  >
                    <SelectTrigger className="w-full lg:w-52">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectGroup>
                        {SEEN_2026_ITEMS.map((item) => (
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
              <div className="mb-3 text-xs text-muted-foreground">
                Showing{" "}
                <strong className="text-foreground">
                  {filteredConcepts.length}
                </strong>{" "}
                of {CONCEPTS_DATA.length} concept cards
              </div>

              {/* Mobile Concept Cards */}
              <div className="flex flex-col gap-3 md:hidden">
                {filteredConcepts.map((c) => {
                  const st = getConceptStatus(c.key)
                  const subjColor = SUBJECT_COLOR_VARS[c.subjectId]
                  return (
                    <div
                      key={c.key}
                      style={getLeftAccentStyle(subjColor)}
                      className="flex flex-col gap-2 rounded-xl border bg-card p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(subjColor)}
                        >
                          {c.subject}
                        </Badge>
                        <div className="flex items-center gap-1">
                          {c.timesAsked !== null && (
                            <Badge variant="outline">{c.timesAsked}x</Badge>
                          )}
                          {c.q2026 !== "-" && (
                            <Badge variant="secondary">✓ {c.q2026}</Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-sm font-semibold">{c.topic}</div>
                      <p className="text-xs text-muted-foreground">
                        {c.conceptInBrief}
                      </p>
                      <div className="rounded-md border bg-muted/40 px-2.5 py-1.5 text-xs">
                        {c.memoryHook}
                      </div>
                      <Select
                        items={ROW_STATUS_ITEMS}
                        value={st}
                        onValueChange={(val) => {
                          if (val) setConceptStatus(c.key, val as StudyStatus)
                        }}
                      >
                        <SelectTrigger size="sm" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent alignItemWithTrigger={false}>
                          <SelectGroup>
                            {ROW_STATUS_ITEMS.map((opt) => (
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

              {/* Desktop Concept Table */}
              <div className="hidden rounded-lg border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-48">Subject</TableHead>
                      <TableHead>Topic &amp; Concept in Brief</TableHead>
                      <TableHead className="w-24 text-right">Asked</TableHead>
                      <TableHead className="w-28">2026 Q. no.</TableHead>
                      <TableHead>Memory Hook / Formula</TableHead>
                      <TableHead className="w-36">My Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredConcepts.map((c) => {
                      const st = getConceptStatus(c.key)
                      const subjColor = SUBJECT_COLOR_VARS[c.subjectId]
                      return (
                        <TableRow key={c.key}>
                          <TableCell
                            style={getLeftAccentStyle(subjColor)}
                            className="align-top text-xs font-medium whitespace-normal"
                          >
                            <Badge
                              variant="outline"
                              style={getSoftPillStyle(subjColor)}
                            >
                              {c.subject}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-xs align-top whitespace-normal">
                            <div className="font-medium">{c.topic}</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">
                              {c.conceptInBrief}
                            </div>
                          </TableCell>
                          <TableCell className="text-right align-top font-mono tabular-nums">
                            {c.timesAsked !== null ? (
                              <div className="flex flex-col items-end gap-1">
                                <span className="font-semibold">
                                  {c.timesAsked}x
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  {c.papersSeen}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="align-top font-mono text-xs whitespace-normal">
                            {c.q2026 !== "-" ? (
                              <Badge variant="secondary">✓ {c.q2026}</Badge>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-sm align-top text-xs whitespace-normal">
                            {c.memoryHook}
                          </TableCell>
                          <TableCell className="align-top">
                            <Select
                              items={ROW_STATUS_ITEMS}
                              value={st}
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
                                  {ROW_STATUS_ITEMS.map((opt) => (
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
        </TabsContent>

        {/* TAB 2: OFFICIAL 09-01-2026 RPSC SYLLABUS */}
        <TabsContent value="syllabus" className="flex flex-col gap-4">
          <Alert style={getLeftAccentStyle("var(--nav-syllabus)")}>
            <BookMarkedIcon style={{ color: "var(--nav-syllabus)" }} />
            <AlertTitle>
              RPSC, Ajmer — Scheme &amp; Syllabus Dated 09-01-2026
            </AlertTitle>
            <AlertDescription>
              Check off every official syllabus sub-topic as you cover it across
              the 38-week plan. Includes the Rajasthan Public Examination
              (Measures for Prevention of Unfair Means in Recruitment) Act, 2022.
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle>Complete 11-Unit Official Syllabus Checklist</CardTitle>
              <CardDescription>
                General Knowledge &amp; General Science · 200 Marks · 150 MCQs ·
                3 Hours · 1/3 Negative Marking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion
                multiple
                defaultValue={[OFFICIAL_SYLLABUS[0].id, OFFICIAL_SYLLABUS[4].id]}
              >
                {OFFICIAL_SYLLABUS.map((unit) => {
                  const total = unit.sections.reduce(
                    (acc, s) => acc + s.bullets.length,
                    0
                  )
                  let done = 0
                  unit.sections.forEach((sec, sIdx) => {
                    sec.bullets.forEach((_, bIdx) => {
                      if (isSyllabusBulletDone(`${unit.id}-${sIdx}-${bIdx}`))
                        done += 1
                    })
                  })
                  const pct = Math.round((done / total) * 100)
                  const unitColor = SUBJECT_COLOR_VARS[unit.subjectId]

                  return (
                    <AccordionItem key={unit.id} value={unit.id}>
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex flex-1 flex-wrap items-center justify-between gap-2 pr-3">
                          <span className="flex items-center gap-2 font-semibold">
                            <span
                              className="inline-block size-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: unitColor }}
                            />
                            <span>{unit.unitTitle}</span>
                          </span>
                          <Badge
                            variant="outline"
                            style={getSoftPillStyle(unitColor)}
                          >
                            {done}/{total} ({pct}%)
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="flex flex-col gap-4 pt-1">
                          {unit.sections.map((sec, sIdx) => (
                            <div key={sIdx} className="flex flex-col gap-2">
                              {sec.title && (
                                <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                  {sec.title}
                                </div>
                              )}
                              <div className="flex flex-col gap-2">
                                {sec.bullets.map((bullet, bIdx) => {
                                  const bulletId = `${unit.id}-${sIdx}-${bIdx}`
                                  const checked = isSyllabusBulletDone(bulletId)
                                  return (
                                    <label
                                      key={bulletId}
                                      htmlFor={bulletId}
                                      style={getLeftAccentStyle(unitColor)}
                                      className="flex cursor-pointer items-start gap-2.5 rounded-md border bg-muted/20 px-3 py-2 text-sm transition-colors hover:bg-muted/40"
                                    >
                                      <Checkbox
                                        id={bulletId}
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
                      </AccordionContent>
                    </AccordionItem>
                  )
                })}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: TOP 20 RECURRING & 13 UNSEEN DRILL */}
        <TabsContent value="recurring" className="flex flex-col gap-6">
          <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">
            <Card size="sm" style={getLeftAccentStyle("var(--success)")}>
              <CardHeader>
                <CardDescription>Seen Again in 2026</CardDescription>
                <CardTitle className="text-2xl font-bold text-success">
                  30 of 43
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Recurring topics (asked 3+ times in 2018–24) that appeared again
                in 2026.
              </CardContent>
            </Card>

            <Card size="sm" style={getLeftAccentStyle("var(--saffron)")}>
              <CardHeader>
                <CardDescription>Not Seen in 2026 Q1–100</CardDescription>
                <CardTitle className="text-2xl font-bold text-saffron">
                  13 Topics
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                High-frequency topics absent in 2026 Q1–100 — prime Revision
                Pass 2 targets!
              </CardContent>
            </Card>

            <Card size="sm" style={getLeftAccentStyle("var(--nav-roi)")}>
              <CardHeader>
                <CardDescription>2026 History Format Shift</CardDescription>
                <CardTitle className="text-2xl font-bold">21 of 25</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                History-block questions in 2026 were statement, match, or
                chronological order type.
              </CardContent>
            </Card>
          </div>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Top 20 Recurring Topics (2018–2024 Tagged Set)</CardTitle>
              <CardDescription>
                Green = also appeared in 2026 Q1–100. Amber = missed in 2026
                Q1–100 (prime revision targets like Budgeting 11x &amp; Ancient
                Lit 9x).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={top20ChartConfig}
                className="h-[480px] w-full sm:h-[520px]"
              >
                <BarChart
                  data={top20ChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    dataKey="shortLabel"
                    type="category"
                    width={150}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10 }}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value, _name, item) => (
                          <span className="font-mono">
                            {item.payload.label}: {value}x{" "}
                            {item.payload.in2026
                              ? "(✓ in 2026)"
                              : "(unseen in 2026 Q1-100)"}
                          </span>
                        )}
                      />
                    }
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {top20ChartData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.in2026 ? "var(--chart-2)" : "var(--chart-4)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlameIcon className="size-4 text-saffron" />
                Recurring Topics (3+ Times) Absent in 2026 Q1–100 (
                {recurringUnseenCards.length} listed in Concepts)
              </CardTitle>
              <CardDescription>
                Explicitly drilled during Weeks 27–34 so high-probability topics
                aren&apos;t neglected.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Mobile Cards */}
              <div className="flex flex-col gap-2.5 md:hidden">
                {recurringUnseenCards.map((c) => {
                  const subjColor = SUBJECT_COLOR_VARS[c.subjectId]
                  return (
                    <div
                      key={c.key}
                      style={getLeftAccentStyle(subjColor)}
                      className="flex flex-col gap-1.5 rounded-lg border bg-card p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(subjColor)}
                        >
                          {c.subject}
                        </Badge>
                        <Badge variant="secondary">{c.timesAsked}x asked</Badge>
                      </div>
                      <div className="text-sm font-semibold">{c.topic}</div>
                      <div className="text-xs text-muted-foreground">
                        {c.memoryHook}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden rounded-lg border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Topic</TableHead>
                      <TableHead className="text-right">Times Asked</TableHead>
                      <TableHead>Memory Hook</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recurringUnseenCards.map((c) => {
                      const subjColor = SUBJECT_COLOR_VARS[c.subjectId]
                      return (
                        <TableRow key={c.key}>
                          <TableCell className="text-xs font-medium">
                            <Badge
                              variant="outline"
                              style={getSoftPillStyle(subjColor)}
                            >
                              {c.subject}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{c.topic}</TableCell>
                          <TableCell className="text-right font-mono font-semibold tabular-nums">
                            {c.timesAsked}x
                          </TableCell>
                          <TableCell className="text-xs whitespace-normal text-muted-foreground">
                            {c.memoryHook}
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

        {/* MOBILE-ONLY TAB: SUBJECT HUB */}
        <TabsContent value="subject-hub" className="md:hidden">
          <SubjectHubView />
        </TabsContent>
      </Tabs>
    </div>
  )
}
