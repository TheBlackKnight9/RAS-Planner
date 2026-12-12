"use client"

import * as React from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { DailyPlanItem } from "@/lib/ras-plan"
import { useRasStore } from "@/lib/ras-store"
import { cn } from "@/lib/utils"

function trimClause(text: string): string {
  const withoutParens = text.replace(/\s*\([^)]*\)/g, "").trim()
  const firstSentence =
    withoutParens.split(/\.\s+(?=[A-Z])/)[0]?.trim() ?? withoutParens
  return firstSentence.replace(/[.,;]+$/, "")
}

interface DailyTaskChecklistProps {
  day: DailyPlanItem
  dayDone: boolean
  idPrefix: string
}

/** Concise 3-point interactive tickbox list for Today's / Current Date target cards. */
export function DailyTaskChecklist({
  day,
  dayDone,
  idPrefix,
}: DailyTaskChecklistProps) {
  const { isSyllabusBulletDone, toggleSyllabusBullet } = useRasStore()

  const items = React.useMemo(
    () => [
      { key: "focus", label: trimClause(day.primaryDetails) },
      {
        key: "reasoning",
        label: `Reasoning: ${trimClause(day.dailyReasoningTask)}`,
      },
      {
        key: "ca",
        label: `CA: ${trimClause(day.dailyCurrentAffairsTask)}`,
      },
    ],
    [day.dailyCurrentAffairsTask, day.dailyReasoningTask, day.primaryDetails]
  )

  return (
    <div className="flex flex-col gap-1.5 rounded-md border bg-muted/30 p-2.5">
      {items.map((item) => {
        const storeKey = `daytask:${day.id}:${item.key}`
        const inputId = `${idPrefix}-${day.id}-${item.key}`
        const checked = dayDone || isSyllabusBulletDone(storeKey)

        return (
          <label
            key={item.key}
            htmlFor={inputId}
            className="flex cursor-pointer items-start gap-2 rounded px-1 py-0.5 text-xs leading-snug transition-colors hover:bg-muted/50"
          >
            <Checkbox
              id={inputId}
              checked={checked}
              disabled={dayDone}
              onCheckedChange={() => toggleSyllabusBullet(storeKey)}
              className="mt-0.5"
            />
            <span
              className={cn(
                "min-w-0 break-words",
                checked
                  ? "text-muted-foreground line-through"
                  : "text-foreground/90"
              )}
            >
              {item.label}
            </span>
          </label>
        )
      })}
    </div>
  )
}
