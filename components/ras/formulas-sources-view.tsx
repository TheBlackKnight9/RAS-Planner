"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  ExternalLinkIcon,
  SearchIcon,
  SigmaIcon,
  ZapIcon,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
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
  FORMULA_AREA_COLOR_VARS,
  getLeftAccentStyle,
  getSoftPillStyle,
} from "@/lib/ras-colors"
import {
  DATA_LIMITS,
  FORMULA_WORKED_EXAMPLE,
  FORMULAS_DATA,
  SOURCES_DATA,
} from "@/lib/ras-data"

const UNIQUE_AREAS = Array.from(new Set(FORMULAS_DATA.map((f) => f.area)))

const AREA_FILTER_ITEMS = [
  { label: `All Areas (${FORMULAS_DATA.length} formulas)`, value: "all" },
  ...UNIQUE_AREAS.map((area) => ({ label: area, value: area })),
]

export function FormulasSourcesView() {
  const [areaFilter, setAreaFilter] = React.useState("all")
  const [query, setQuery] = React.useState("")

  const filteredFormulas = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return FORMULAS_DATA.filter((f) => {
      if (areaFilter !== "all" && f.area !== areaFilter) return false
      if (q) {
        const hay = `${f.area} ${f.concept} ${f.formula}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [areaFilter, query])

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <Alert style={getLeftAccentStyle("var(--nav-formulas)")}>
        <ZapIcon style={{ color: "var(--nav-formulas)" }} />
        <AlertTitle>{FORMULA_WORKED_EXAMPLE.questionRef}</AlertTitle>
        <AlertDescription>
          <span className="font-medium">{FORMULA_WORKED_EXAMPLE.problem}:</span>{" "}
          <span className="font-mono">{FORMULA_WORKED_EXAMPLE.solution}</span>
        </AlertDescription>
      </Alert>

      {/* Formula Sheet */}
      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <SigmaIcon
                  className="size-4"
                  style={{ color: "var(--nav-formulas)" }}
                />
                One-Page Night-Before Formula Sheet (35 Formulas)
              </CardTitle>
              <CardDescription>
                Color-coded by area across Arithmetic, Series, Reasoning,
                Counting, Statistics, Mensuration, Physics, Chemistry, Economy &amp;
                Geography.
              </CardDescription>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
              <InputGroup className="w-full sm:w-52">
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="Search formula..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </InputGroup>

              <Select
                items={AREA_FILTER_ITEMS}
                value={areaFilter}
                onValueChange={(val) => {
                  if (val) setAreaFilter(val)
                }}
              >
                <SelectTrigger className="w-full sm:w-52">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {AREA_FILTER_ITEMS.map((item) => (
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
          {/* Mobile Formula Cards */}
          <div className="flex flex-col gap-2.5 md:hidden">
            {filteredFormulas.map((f) => {
              const areaColor =
                FORMULA_AREA_COLOR_VARS[f.area] ?? "var(--nav-formulas)"
              return (
                <div
                  key={f.id}
                  style={getLeftAccentStyle(areaColor)}
                  className="flex flex-col gap-1.5 rounded-lg border bg-card p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" style={getSoftPillStyle(areaColor)}>
                      {f.area}
                    </Badge>
                    <span className="text-xs font-medium text-muted-foreground">
                      {f.concept}
                    </span>
                  </div>
                  <div className="rounded bg-muted/40 px-2.5 py-1.5 font-mono text-sm font-medium">
                    {f.formula}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Formula Table */}
          <div className="hidden rounded-lg border md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-36">Area</TableHead>
                  <TableHead className="w-64">Concept</TableHead>
                  <TableHead>Formula</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFormulas.map((f) => {
                  const areaColor =
                    FORMULA_AREA_COLOR_VARS[f.area] ?? "var(--nav-formulas)"
                  return (
                    <TableRow key={f.id}>
                      <TableCell style={getLeftAccentStyle(areaColor)}>
                        <Badge
                          variant="outline"
                          style={getSoftPillStyle(areaColor)}
                        >
                          {f.area}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium whitespace-normal">
                        {f.concept}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-normal sm:text-sm">
                        {f.formula}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Sources & Limits of Data */}
      <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="min-w-0 lg:col-span-7">
          <CardHeader>
            <CardTitle>Sources &amp; Verification Links (Sources Sheet)</CardTitle>
            <CardDescription>
              Underlying PYQ tagging, weightage tables, and 2026 solved paper
              references.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Mobile Sources List */}
            <div className="flex flex-col gap-2.5 md:hidden">
              {SOURCES_DATA.map((src) => (
                <div
                  key={src.usedFor}
                  className="flex items-start justify-between gap-3 rounded-lg border bg-card p-3"
                >
                  <div>
                    <div className="text-sm font-semibold">{src.usedFor}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {src.source}
                    </div>
                  </div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium text-primary hover:bg-muted"
                  >
                    Open
                    <ExternalLinkIcon className="size-3" />
                  </a>
                </div>
              ))}
            </div>

            {/* Desktop Sources Table */}
            <div className="hidden rounded-lg border md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-44">Used For</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead className="w-20 text-right">Link</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SOURCES_DATA.map((src) => (
                    <TableRow key={src.usedFor}>
                      <TableCell className="font-medium whitespace-normal">
                        {src.usedFor}
                      </TableCell>
                      <TableCell className="text-xs whitespace-normal text-muted-foreground">
                        {src.source}
                      </TableCell>
                      <TableCell className="text-right">
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          Open
                          <ExternalLinkIcon className="size-3" />
                        </a>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircleIcon className="size-4 text-warning" />
              What This Pack Is Based On &amp; Its Limits
            </CardTitle>
            <CardDescription>
              Important methodological notes from the PDF playbook &amp; Excel
              pack.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {DATA_LIMITS.map((limit, idx) => (
              <div
                key={idx}
                className="rounded-lg border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground"
              >
                {limit}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
