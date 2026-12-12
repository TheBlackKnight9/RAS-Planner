"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  Scatter,
  ScatterChart,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts"
import {
  AlertTriangleIcon,
  CalculatorIcon,
  CheckCircle2Icon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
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
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import {
  getLeftAccentStyle,
  getSoftPillStyle,
  SUBJECT_COLOR_VARS,
} from "@/lib/ras-colors"
import {
  ATTEMPT_ROUNDS,
  computeAllSubjects,
  PAPER_META,
  SCORE_MATH_BENCHMARKS,
} from "@/lib/ras-data"
import { useRasStore } from "@/lib/ras-store"
import { cn } from "@/lib/utils"

const scatterConfig = {
  expectedNetMarks: {
    label: "Expected Net Marks",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

const roiBarConfig = {
  netMarksPer10h: {
    label: "Net Marks / 10h",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

function easeDots(ease: number): string {
  const filled = Math.max(0, Math.min(5, Math.round(ease)))
  return "●".repeat(filled) + "○".repeat(5 - filled)
}

export function RoiScoreView() {
  const {
    subjectOverrides,
    setSubjectOverride,
    resetSubjectOverrides,
    mockLogs,
    addMockLog,
    removeMockLog,
  } = useRasStore()

  const [mockLabel, setMockLabel] = React.useState("Mock Test #1")
  const [correct, setCorrect] = React.useState<number>(90)
  const [wrong, setWrong] = React.useState<number>(30)
  const [optionE, setOptionE] = React.useState<number>(30)

  const subjects = React.useMemo(
    () =>
      [...computeAllSubjects(subjectOverrides)].sort(
        (a, b) => a.priorityRank - b.priorityRank
      ),
    [subjectOverrides]
  )

  const totalStudyHours = React.useMemo(
    () => subjects.reduce((sum, s) => sum + s.studyHours, 0),
    [subjects]
  )

  const totalExpectedNetMarks = React.useMemo(
    () => subjects.reduce((sum, s) => sum + s.expectedNetMarks, 0),
    [subjects]
  )

  const scatterData = React.useMemo(
    () =>
      subjects.map((s) => ({
        id: s.id,
        name: s.shortName,
        studyHours: s.studyHours,
        expectedNetMarks: Number(s.expectedNetMarks.toFixed(1)),
        netMarksPer10h: Number(s.netMarksPer10h.toFixed(2)),
        verdict: s.verdict,
        color: SUBJECT_COLOR_VARS[s.id],
        z: Math.round(s.avg2021_26 * 10),
      })),
    [subjects]
  )

  const roiBarData = React.useMemo(
    () =>
      subjects.map((s) => ({
        id: s.id,
        subject: s.shortName,
        netMarksPer10h: Number(s.netMarksPer10h.toFixed(2)),
        verdict: s.verdict,
        color: SUBJECT_COLOR_VARS[s.id],
      })),
    [subjects]
  )

  const totalAccounted = correct + wrong + optionE
  const scoreOutOf200 = correct * (4 / 3) - wrong * (4 / 9)
  const accuracyPct =
    correct + wrong > 0 ? (correct / (correct + wrong)) * 100 : 0
  const marksLostNegative = wrong * (4 / 9)
  const isTotal150 = totalAccounted === 150
  const uncircled = Math.max(0, 150 - totalAccounted)

  const handleSaveMock = () => {
    if (!isTotal150) {
      toast.add({
        title: "Totals must equal 150",
        description: `Currently accounted for ${totalAccounted} of 150 questions.`,
        type: "error",
      })
      return
    }
    const today = new Date().toISOString().slice(0, 10)
    addMockLog({
      label: mockLabel.trim() || "Practice Mock",
      date: today,
      correct,
      wrong,
      optionE,
    })
    toast.add({
      title: "Mock score saved",
      description: `${mockLabel}: ${scoreOutOf200.toFixed(2)} / 200 (${accuracyPct.toFixed(1)}% accuracy)`,
      type: "success",
    })
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Ease vs Score Scatter + Net Marks / 10h Bar */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-7">
          <CardHeader>
            <CardTitle>Easy vs High-Scoring vs Time-Hungry Quadrant</CardTitle>
            <CardDescription>
              X: Study hours · Y: Expected net marks. Top-left (&le;80h,
              &ge;10 marks) = Do First!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={scatterConfig}
              className="h-64 w-full sm:h-80"
            >
              <ScatterChart margin={{ top: 12, right: 12, bottom: 8, left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="studyHours"
                  name="Study Hours"
                  unit="h"
                  domain={[30, 145]}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="expectedNetMarks"
                  name="Net Marks"
                  domain={[2, 22]}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                />
                <ZAxis type="number" dataKey="z" range={[110, 380]} />
                <ReferenceLine
                  x={80}
                  stroke="var(--border)"
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  y={10}
                  stroke="var(--border)"
                  strokeDasharray="4 4"
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(_val, _name, item) => {
                        const p = item.payload
                        return (
                          <span className="font-mono">
                            {p.name}: {p.expectedNetMarks} marks / {p.studyHours}h (
                            {p.netMarksPer10h} per 10h)
                          </span>
                        )
                      }}
                    />
                  }
                />
                <Scatter data={scatterData}>
                  {scatterData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="min-w-0 lg:col-span-5">
          <CardHeader>
            <CardTitle>Net Marks per 10 Study Hours</CardTitle>
            <CardDescription>
              Subject-colored ROI efficiency ranked highest to lowest.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={roiBarConfig}
              className="h-72 w-full sm:h-80"
            >
              <BarChart
                data={roiBarData}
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
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="netMarksPer10h" radius={[0, 6, 6, 0]}>
                  {roiBarData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Editable Ease_vs_Score Planning Table */}
      <Card className="min-w-0">
        <CardHeader className="border-b">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>
                Editable ROI Calibration (Ease_vs_Score Sheet)
              </CardTitle>
              <CardDescription>
                Adjust Hours, Ease (1–5), or Expected Accuracy (%) — ranks &amp;
                verdicts recalculate live.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                resetSubjectOverrides()
                toast.add({
                  title: "Reset to pack defaults",
                  description: "Restored 935-hour baseline planning estimates.",
                })
              }}
            >
              <RotateCcwIcon data-icon="inline-start" />
              Reset Defaults
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {/* Mobile Editable ROI Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {subjects.map((s) => {
              const subjColor = SUBJECT_COLOR_VARS[s.id]
              return (
                <div
                  key={s.id}
                  style={getLeftAccentStyle(subjColor)}
                  className="flex flex-col gap-2.5 rounded-xl border bg-card p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        style={getSoftPillStyle(subjColor)}
                      >
                        #{s.priorityRank}
                      </Badge>
                      <span className="text-sm font-semibold">
                        {s.shortName}
                      </span>
                    </div>
                    <Badge
                      variant={
                        s.verdict === "Quick win"
                          ? "default"
                          : s.verdict === "Core builder"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {s.verdict}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <Field>
                      <FieldLabel className="text-[11px]">Hours</FieldLabel>
                      <Input
                        type="number"
                        min={5}
                        max={300}
                        value={s.studyHours}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 0)
                          setSubjectOverride(s.id, {
                            studyHours: val,
                            ease: s.ease,
                            expectedAccuracy: s.expectedAccuracy,
                          })
                        }}
                        className="h-8 font-mono text-xs"
                      />
                    </Field>
                    <Field>
                      <FieldLabel className="text-[11px]">Ease (1–5)</FieldLabel>
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        value={s.ease}
                        onChange={(e) => {
                          const val = Math.min(
                            5,
                            Math.max(1, Number(e.target.value) || 1)
                          )
                          setSubjectOverride(s.id, {
                            studyHours: s.studyHours,
                            ease: val,
                            expectedAccuracy: s.expectedAccuracy,
                          })
                        }}
                        className="h-8 font-mono text-xs"
                      />
                    </Field>
                    <Field>
                      <FieldLabel className="text-[11px]">Acc %</FieldLabel>
                      <Input
                        type="number"
                        min={10}
                        max={100}
                        step={5}
                        value={Math.round(s.expectedAccuracy * 100)}
                        onChange={(e) => {
                          const pct = Math.min(
                            100,
                            Math.max(0, Number(e.target.value) || 0)
                          )
                          setSubjectOverride(s.id, {
                            studyHours: s.studyHours,
                            ease: s.ease,
                            expectedAccuracy: pct / 100,
                          })
                        }}
                        className="h-8 font-mono text-xs"
                      />
                    </Field>
                  </div>

                  <div className="flex items-center justify-between rounded-md bg-muted/40 px-2.5 py-1.5 text-xs">
                    <span>
                      Net:{" "}
                      <strong className="font-mono">
                        {s.expectedNetMarks.toFixed(1)}
                      </strong>{" "}
                      ({s.avg2021_26.toFixed(1)} Q)
                    </span>
                    <span className="font-mono font-semibold">
                      {s.netMarksPer10h.toFixed(2)} / 10h
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {s.howToAttack}
                  </p>
                </div>
              )
            })}
            <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-3 py-2.5 text-xs font-semibold">
              <span>Total: {totalStudyHours} hrs</span>
              <span className="font-mono">
                Expected Net: {totalExpectedNetMarks.toFixed(1)} marks
              </span>
            </div>
          </div>

          {/* Desktop Editable ROI Table */}
          <div className="hidden rounded-lg border md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Rank</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead className="w-16 text-right">Avg Q</TableHead>
                  <TableHead className="w-24">Hours</TableHead>
                  <TableHead className="w-28">Ease (1–5)</TableHead>
                  <TableHead className="w-24">Acc %</TableHead>
                  <TableHead className="w-24 text-right">Net Marks</TableHead>
                  <TableHead className="w-24 text-right">Per 10h</TableHead>
                  <TableHead className="w-28">Verdict</TableHead>
                  <TableHead>How to Attack</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects.map((s) => {
                  const subjColor = SUBJECT_COLOR_VARS[s.id]
                  return (
                    <TableRow key={s.id}>
                      <TableCell
                        style={getLeftAccentStyle(subjColor)}
                        className="font-mono font-semibold"
                      >
                        #{s.priorityRank}
                      </TableCell>
                      <TableCell className="font-medium whitespace-normal">
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(subjColor)}
                        >
                          {s.shortName}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {s.avg2021_26.toFixed(1)}
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min={5}
                          max={300}
                          value={s.studyHours}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 0)
                            setSubjectOverride(s.id, {
                              studyHours: val,
                              ease: s.ease,
                              expectedAccuracy: s.expectedAccuracy,
                            })
                          }}
                          className="h-7 w-20 font-mono text-xs"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Input
                            type="number"
                            min={1}
                            max={5}
                            value={s.ease}
                            onChange={(e) => {
                              const val = Math.min(
                                5,
                                Math.max(1, Number(e.target.value) || 1)
                              )
                              setSubjectOverride(s.id, {
                                studyHours: s.studyHours,
                                ease: val,
                                expectedAccuracy: s.expectedAccuracy,
                              })
                            }}
                            className="h-7 w-12 font-mono text-xs"
                          />
                          <span className="text-xs text-saffron">
                            {easeDots(s.ease)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min={10}
                          max={100}
                          step={5}
                          value={Math.round(s.expectedAccuracy * 100)}
                          onChange={(e) => {
                            const pct = Math.min(
                              100,
                              Math.max(0, Number(e.target.value) || 0)
                            )
                            setSubjectOverride(s.id, {
                              studyHours: s.studyHours,
                              ease: s.ease,
                              expectedAccuracy: pct / 100,
                            })
                          }}
                          className="h-7 w-16 font-mono text-xs"
                        />
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold tabular-nums">
                        {s.expectedNetMarks.toFixed(1)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold tabular-nums">
                        {s.netMarksPer10h.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            s.verdict === "Quick win"
                              ? "default"
                              : s.verdict === "Core builder"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {s.verdict}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs text-xs whitespace-normal text-muted-foreground">
                        {s.howToAttack}
                      </TableCell>
                    </TableRow>
                  )
                })}
                <TableRow className="bg-muted/50 font-semibold">
                  <TableCell>—</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    150.0
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {totalStudyHours} hrs
                  </TableCell>
                  <TableCell>—</TableCell>
                  <TableCell>—</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {totalExpectedNetMarks.toFixed(1)}
                  </TableCell>
                  <TableCell>—</TableCell>
                  <TableCell>—</TableCell>
                  <TableCell className="text-xs font-normal text-muted-foreground">
                    Assumes +1.33 correct / -0.44 wrong
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Mock Test Score Calculator + 3-Round Exam Strategy */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          className="min-w-0 lg:col-span-6"
          style={getLeftAccentStyle("var(--nav-roi)")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalculatorIcon
                className="size-4"
                style={{ color: "var(--nav-roi)" }}
              />
              Mock Test Score Calculator (Score_Calc Sheet)
            </CardTitle>
            <CardDescription>
              Exact RPSC marking: +4/3 (+1.33) per correct, -4/9 (-0.44) per
              wrong, Option E for skip.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="mock-label">Mock Test Label</FieldLabel>
                <Input
                  id="mock-label"
                  value={mockLabel}
                  onChange={(e) => setMockLabel(e.target.value)}
                  placeholder="e.g., Full Mock #1"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="mock-correct">Correct Answers</FieldLabel>
                <Input
                  id="mock-correct"
                  type="number"
                  min={0}
                  max={150}
                  value={correct}
                  onChange={(e) =>
                    setCorrect(
                      Math.max(0, Math.min(150, Number(e.target.value) || 0))
                    )
                  }
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="mock-wrong">Wrong Answers</FieldLabel>
                <Input
                  id="mock-wrong"
                  type="number"
                  min={0}
                  max={150}
                  value={wrong}
                  onChange={(e) =>
                    setWrong(
                      Math.max(0, Math.min(150, Number(e.target.value) || 0))
                    )
                  }
                />
              </Field>

              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="mock-opt-e">
                  Marked Option E (Not Attempted)
                </FieldLabel>
                <Input
                  id="mock-opt-e"
                  type="number"
                  min={0}
                  max={150}
                  value={optionE}
                  onChange={(e) =>
                    setOptionE(
                      Math.max(0, Math.min(150, Number(e.target.value) || 0))
                    )
                  }
                />
                <FieldDescription>
                  Accounted for: {totalAccounted} / 150 questions
                </FieldDescription>
              </Field>
            </FieldGroup>

            {!isTotal150 && (
              <Alert variant="destructive">
                <AlertTriangleIcon />
                <AlertTitle>Totals Must Equal 150</AlertTitle>
                <AlertDescription>
                  Currently {totalAccounted} accounted for.{" "}
                  {uncircled > 15 &&
                    `Leaving ${uncircled} questions (>10%) uncircled triggers disqualification!`}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg border bg-muted/40 p-3">
                <div className="text-xs text-muted-foreground">Score / 200</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums">
                  {scoreOutOf200.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg border bg-muted/40 p-3">
                <div className="text-xs text-muted-foreground">Accuracy</div>
                <div className="mt-1 font-mono text-xl font-bold text-success tabular-nums">
                  {accuracyPct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-lg border bg-muted/40 p-3">
                <div className="text-xs text-muted-foreground">Negative Lost</div>
                <div className="mt-1 font-mono text-xl font-bold text-destructive tabular-nums">
                  -{marksLostNegative.toFixed(2)}
                </div>
              </div>
              <div className="rounded-lg border bg-muted/40 p-3">
                <div className="text-xs text-muted-foreground">OMR Check</div>
                <div className="mt-1 flex items-center gap-1 text-xs font-semibold">
                  {isTotal150 ? (
                    <Badge variant="default">OK: 150</Badge>
                  ) : (
                    <Badge variant="destructive">{totalAccounted}/150</Badge>
                  )}
                </div>
              </div>
            </div>

            <Button onClick={handleSaveMock} disabled={!isTotal150}>
              <PlusIcon data-icon="inline-start" />
              Log This Mock Score
            </Button>

            {mockLogs.length > 0 && (
              <>
                {/* Mobile Mock Logs */}
                <div className="flex flex-col gap-2 md:hidden">
                  {mockLogs.map((log) => {
                    const score = log.correct * (4 / 3) - log.wrong * (4 / 9)
                    const acc =
                      log.correct + log.wrong > 0
                        ? (log.correct / (log.correct + log.wrong)) * 100
                        : 0
                    return (
                      <div
                        key={log.id}
                        className="flex items-center justify-between gap-2 rounded-lg border bg-muted/20 p-2.5 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-semibold">{log.label}</div>
                          <div className="text-muted-foreground">
                            {log.date} · C/W/E: {log.correct}/{log.wrong}/{log.optionE} · {acc.toFixed(1)}%
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <Badge variant="secondary" className="font-mono">
                            {score.toFixed(2)}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Remove mock log"
                            onClick={() => removeMockLog(log.id)}
                          >
                            <Trash2Icon />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Desktop Mock Logs Table */}
                <div className="hidden rounded-lg border md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mock</TableHead>
                        <TableHead className="text-right">C / W / E</TableHead>
                        <TableHead className="text-right">Acc %</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                        <TableHead className="w-10" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockLogs.map((log) => {
                        const score = log.correct * (4 / 3) - log.wrong * (4 / 9)
                        const acc =
                          log.correct + log.wrong > 0
                            ? (log.correct / (log.correct + log.wrong)) * 100
                            : 0
                        return (
                          <TableRow key={log.id}>
                            <TableCell className="text-xs font-medium">
                              <div>{log.label}</div>
                              <div className="text-muted-foreground">{log.date}</div>
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs tabular-nums">
                              {log.correct}/{log.wrong}/{log.optionE}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs tabular-nums">
                              {acc.toFixed(1)}%
                            </TableCell>
                            <TableCell className="text-right font-mono font-semibold tabular-nums">
                              {score.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Remove mock log"
                                onClick={() => removeMockLog(log.id)}
                              >
                                <Trash2Icon />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Attempt in 3 Rounds + Score Math */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-6">
          <Card>
            <CardHeader>
              <CardTitle>Attempt in Three Rounds (Topper&apos;s Game Plan)</CardTitle>
              <CardDescription>
                Structured 3-pass OMR execution during the 3-hour exam window.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {ATTEMPT_ROUNDS.map((r) => {
                  const roundColor =
                    r.round === "R1"
                      ? "var(--success)"
                      : r.round === "R2"
                        ? "var(--warning)"
                        : "var(--destructive)"
                  return (
                    <div
                      key={r.round}
                      style={getLeftAccentStyle(roundColor)}
                      className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-3"
                    >
                      <Badge variant="outline" style={getSoftPillStyle(roundColor)}>
                        {r.round}
                      </Badge>
                      <div className="text-sm font-semibold">{r.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.description}
                      </div>
                      <div className="mt-auto pt-1 text-xs font-medium">
                        {r.action}
                      </div>
                    </div>
                  )
                })}
              </div>

              <Alert>
                <CheckCircle2Icon />
                <AlertTitle>Mandatory Option-E OMR Rule</AlertTitle>
                <AlertDescription>{PAPER_META.optionERule}</AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Score Math: Same 120 Attempts, Different Accuracy</CardTitle>
              <CardDescription>
                Why accuracy beats reckless attempts under 1/3 negative marking.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SCORE_MATH_BENCHMARKS.map((b) => (
                  <div
                    key={b.accuracy}
                    className={cn(
                      "rounded-lg border p-3 text-center",
                      b.accuracy >= 80 && "bg-accent/50"
                    )}
                  >
                    <div className="font-mono text-2xl font-bold tabular-nums">
                      {b.marks}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      marks @ {b.accuracy}% acc
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      ({b.attempts} attempts)
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
