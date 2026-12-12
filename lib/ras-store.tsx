"use client"

import * as React from "react"
import {
  StudyStatus,
  SubjectId,
  SubjectOverride,
} from "./ras-data"
import { DayCompletionStatus } from "./ras-plan"

export interface MockTestLog {
  id: string
  label: string
  date: string
  correct: number
  wrong: number
  optionE: number
}

export interface ClientAuthUser {
  id: string
  email: string
  name: string
}

export type DbSyncStatus = "loading" | "synced" | "saving" | "guest" | "offline"

interface RasStoreState {
  conceptStatuses: Record<string, StudyStatus>
  topicOrderStatuses: Record<string, StudyStatus>
  syllabusDone: Record<string, boolean>
  dayStatuses: Record<string, DayCompletionStatus>
  subjectOverrides: Partial<Record<SubjectId, SubjectOverride>>
  mockLogs: MockTestLog[]
}

const DEFAULT_STATE: RasStoreState = {
  conceptStatuses: {},
  topicOrderStatuses: {},
  syllabusDone: {},
  dayStatuses: {},
  subjectOverrides: {},
  mockLogs: [
    {
      id: "sample-1",
      label: "Excel Sample Benchmark",
      date: "2026-12-14",
      correct: 90,
      wrong: 30,
      optionE: 30,
    },
  ],
}

const STORAGE_KEY = "ras-prelims-2027-command-centre-v1"

// External store backed by localStorage (guest/offline cache) + optional Neon PostgreSQL user sync
let cachedRaw: string | null = null
let cachedSnapshot: RasStoreState = DEFAULT_STATE
let currentUser: ClientAuthUser | null = null
let currentSyncStatus: DbSyncStatus = "loading"
let pendingMutations = 0
const listeners = new Set<() => void>()

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function setSyncMeta(user: ClientAuthUser | null, status: DbSyncStatus) {
  currentUser = user
  currentSyncStatus = status
  emitChange()
}

function setSyncStatus(next: DbSyncStatus) {
  if (currentSyncStatus !== next) {
    currentSyncStatus = next
    emitChange()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = null
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

function getSnapshot(): RasStoreState {
  if (typeof window === "undefined") return DEFAULT_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === cachedRaw) return cachedSnapshot
    cachedRaw = raw
    if (!raw) {
      cachedSnapshot = DEFAULT_STATE
      return cachedSnapshot
    }
    const parsed = JSON.parse(raw) as Partial<RasStoreState>
    cachedSnapshot = {
      conceptStatuses: parsed.conceptStatuses ?? {},
      topicOrderStatuses: parsed.topicOrderStatuses ?? {},
      syllabusDone: parsed.syllabusDone ?? {},
      dayStatuses: parsed.dayStatuses ?? {},
      subjectOverrides: parsed.subjectOverrides ?? {},
      mockLogs: Array.isArray(parsed.mockLogs)
        ? parsed.mockLogs
        : DEFAULT_STATE.mockLogs,
    }
    return cachedSnapshot
  } catch {
    return DEFAULT_STATE
  }
}

function getServerSnapshot(): RasStoreState {
  return DEFAULT_STATE
}

function getSyncSnapshot(): DbSyncStatus {
  return currentSyncStatus
}

function getServerSyncSnapshot(): DbSyncStatus {
  return "loading"
}

function getUserSnapshot(): ClientAuthUser | null {
  return currentUser
}

function getServerUserSnapshot(): ClientAuthUser | null {
  return null
}

function updateStore(updater: (prev: RasStoreState) => RasStoreState) {
  const prev = getSnapshot()
  const next = updater(prev)
  try {
    const serialized = JSON.stringify(next)
    cachedRaw = serialized
    cachedSnapshot = next
    window.localStorage.setItem(STORAGE_KEY, serialized)
  } catch {
    cachedSnapshot = next
  }
  emitChange()
}

async function syncRequest(
  url: string,
  options: RequestInit
): Promise<boolean> {
  if (!currentUser) return false
  pendingMutations += 1
  setSyncStatus("saving")
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    })
    if (!res.ok) {
      setSyncStatus("offline")
      return false
    }
    return true
  } catch {
    setSyncStatus("offline")
    return false
  } finally {
    pendingMutations = Math.max(0, pendingMutations - 1)
    if (pendingMutations === 0 && currentSyncStatus === "saving") {
      setSyncStatus(currentUser ? "synced" : "guest")
    }
  }
}

interface AuthCredentials {
  email: string
  password: string
  syncGuest?: boolean
}

interface SignUpCredentials extends AuthCredentials {
  name: string
}

interface AuthResult {
  ok: boolean
  error?: string
}

interface RasStoreContextValue extends RasStoreState {
  user: ClientAuthUser | null
  syncStatus: DbSyncStatus
  getConceptStatus: (key: string) => StudyStatus
  setConceptStatus: (key: string, status: StudyStatus) => void
  getTopicOrderStatus: (id: string) => StudyStatus
  setTopicOrderStatus: (id: string, status: StudyStatus) => void
  isSyllabusBulletDone: (id: string) => boolean
  toggleSyllabusBullet: (id: string) => void
  getDayStatus: (dayId: string) => DayCompletionStatus
  setDayStatus: (dayId: string, status: DayCompletionStatus) => void
  setSubjectOverride: (id: SubjectId, override: SubjectOverride) => void
  resetSubjectOverrides: () => void
  addMockLog: (log: Omit<MockTestLog, "id">) => void
  removeMockLog: (id: string) => void
  resetAllData: () => void
  signUp: (creds: SignUpCredentials) => Promise<AuthResult>
  logIn: (creds: AuthCredentials) => Promise<AuthResult>
  logOut: () => Promise<void>
}

const RasStoreContext = React.createContext<RasStoreContextValue | null>(null)

export function RasStoreProvider({ children }: { children: React.ReactNode }) {
  const state = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )
  const syncStatus = React.useSyncExternalStore(
    subscribe,
    getSyncSnapshot,
    getServerSyncSnapshot
  )
  const user = React.useSyncExternalStore(
    subscribe,
    getUserSnapshot,
    getServerUserSnapshot
  )

  const overrideTimersRef = React.useRef<
    Record<string, ReturnType<typeof setTimeout>>
  >({})

  const hydrateFromServer = React.useCallback(async () => {
    try {
      const res = await fetch("/api/progress", { cache: "no-store" })
      if (!res.ok) {
        setSyncStatus(currentUser ? "offline" : "guest")
        return
      }
      const data = (await res.json()) as Partial<RasStoreState> & {
        authenticated?: boolean
        user?: ClientAuthUser | null
      }
      if (!data.authenticated || !data.user) {
        setSyncMeta(null, "guest")
        return
      }
      updateStore(() => ({
        conceptStatuses: data.conceptStatuses ?? {},
        topicOrderStatuses: data.topicOrderStatuses ?? {},
        syllabusDone: data.syllabusDone ?? {},
        dayStatuses: data.dayStatuses ?? {},
        subjectOverrides: data.subjectOverrides ?? {},
        mockLogs: Array.isArray(data.mockLogs) ? data.mockLogs : [],
      }))
      setSyncMeta(data.user, "synced")
    } catch {
      setSyncStatus(currentUser ? "offline" : "guest")
    }
  }, [])

  React.useEffect(() => {
    void hydrateFromServer()
  }, [hydrateFromServer])

  const getConceptStatus = React.useCallback(
    (key: string): StudyStatus => state.conceptStatuses[key] ?? "Not started",
    [state.conceptStatuses]
  )

  const setConceptStatus = React.useCallback((key: string, status: StudyStatus) => {
    updateStore((prev) => ({
      ...prev,
      conceptStatuses: { ...prev.conceptStatuses, [key]: status },
    }))
    void syncRequest("/api/progress", {
      method: "PATCH",
      body: JSON.stringify({ type: "concept", key, status }),
    })
  }, [])

  const getTopicOrderStatus = React.useCallback(
    (id: string): StudyStatus => state.topicOrderStatuses[id] ?? "Not started",
    [state.topicOrderStatuses]
  )

  const setTopicOrderStatus = React.useCallback((id: string, status: StudyStatus) => {
    updateStore((prev) => ({
      ...prev,
      topicOrderStatuses: { ...prev.topicOrderStatuses, [id]: status },
    }))
    void syncRequest("/api/progress", {
      method: "PATCH",
      body: JSON.stringify({ type: "topicOrder", id, status }),
    })
  }, [])

  const isSyllabusBulletDone = React.useCallback(
    (id: string): boolean => Boolean(state.syllabusDone[id]),
    [state.syllabusDone]
  )

  const toggleSyllabusBullet = React.useCallback((id: string) => {
    const nextDone = !getSnapshot().syllabusDone[id]
    updateStore((prev) => ({
      ...prev,
      syllabusDone: { ...prev.syllabusDone, [id]: nextDone },
    }))
    void syncRequest("/api/progress", {
      method: "PATCH",
      body: JSON.stringify({ type: "syllabus", id, done: nextDone }),
    })
  }, [])

  const getDayStatus = React.useCallback(
    (dayId: string): DayCompletionStatus => state.dayStatuses[dayId] ?? "pending",
    [state.dayStatuses]
  )

  const setDayStatus = React.useCallback((dayId: string, status: DayCompletionStatus) => {
    updateStore((prev) => ({
      ...prev,
      dayStatuses: { ...prev.dayStatuses, [dayId]: status },
    }))
    void syncRequest("/api/progress", {
      method: "PATCH",
      body: JSON.stringify({ type: "day", dayId, status }),
    })
  }, [])

  const setSubjectOverride = React.useCallback(
    (id: SubjectId, override: SubjectOverride) => {
      updateStore((prev) => ({
        ...prev,
        subjectOverrides: { ...prev.subjectOverrides, [id]: override },
      }))
      if (overrideTimersRef.current[id]) {
        clearTimeout(overrideTimersRef.current[id])
      }
      overrideTimersRef.current[id] = setTimeout(() => {
        void syncRequest("/api/progress", {
          method: "PATCH",
          body: JSON.stringify({
            type: "subjectOverride",
            subjectId: id,
            override,
          }),
        })
      }, 300)
    },
    []
  )

  const resetSubjectOverrides = React.useCallback(() => {
    updateStore((prev) => ({ ...prev, subjectOverrides: {} }))
    void syncRequest("/api/progress", {
      method: "PATCH",
      body: JSON.stringify({ type: "resetOverrides" }),
    })
  }, [])

  const addMockLog = React.useCallback((log: Omit<MockTestLog, "id">) => {
    const id = `mock-${Date.now()}`
    const fullLog: MockTestLog = { ...log, id }
    updateStore((prev) => ({
      ...prev,
      mockLogs: [fullLog, ...prev.mockLogs],
    }))
    void syncRequest("/api/progress/mocks", {
      method: "POST",
      body: JSON.stringify(fullLog),
    })
  }, [])

  const removeMockLog = React.useCallback((id: string) => {
    updateStore((prev) => ({
      ...prev,
      mockLogs: prev.mockLogs.filter((m) => m.id !== id),
    }))
    void syncRequest(`/api/progress/mocks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
  }, [])

  const resetAllData = React.useCallback(() => {
    updateStore(() => DEFAULT_STATE)
    void syncRequest("/api/progress", { method: "DELETE" })
  }, [])

  const signUp = React.useCallback(
    async ({ name, email, password, syncGuest = true }: SignUpCredentials): Promise<AuthResult> => {
      try {
        const importState = syncGuest ? getSnapshot() : undefined
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, importState }),
        })
        const data = (await res.json()) as {
          user?: ClientAuthUser
          error?: string
        }
        if (!res.ok || !data.user) {
          return { ok: false, error: data.error ?? "Sign up failed." }
        }
        setSyncMeta(data.user, "loading")
        await hydrateFromServer()
        return { ok: true }
      } catch {
        return { ok: false, error: "Network error while creating account." }
      }
    },
    [hydrateFromServer]
  )

  const logIn = React.useCallback(
    async ({ email, password, syncGuest = false }: AuthCredentials): Promise<AuthResult> => {
      try {
        const importState = syncGuest ? getSnapshot() : undefined
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, importState }),
        })
        const data = (await res.json()) as {
          user?: ClientAuthUser
          error?: string
        }
        if (!res.ok || !data.user) {
          return { ok: false, error: data.error ?? "Invalid credentials." }
        }
        setSyncMeta(data.user, "loading")
        await hydrateFromServer()
        return { ok: true }
      } catch {
        return { ok: false, error: "Network error while signing in." }
      }
    },
    [hydrateFromServer]
  )

  const logOut = React.useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } finally {
      updateStore(() => DEFAULT_STATE)
      setSyncMeta(null, "guest")
    }
  }, [])

  const value: RasStoreContextValue = {
    ...state,
    user,
    syncStatus,
    getConceptStatus,
    setConceptStatus,
    getTopicOrderStatus,
    setTopicOrderStatus,
    isSyllabusBulletDone,
    toggleSyllabusBullet,
    getDayStatus,
    setDayStatus,
    setSubjectOverride,
    resetSubjectOverrides,
    addMockLog,
    removeMockLog,
    resetAllData,
    signUp,
    logIn,
    logOut,
  }

  return (
    <RasStoreContext.Provider value={value}>{children}</RasStoreContext.Provider>
  )
}

export function useRasStore() {
  const ctx = React.useContext(RasStoreContext)
  if (!ctx) {
    throw new Error("useRasStore must be used inside <RasStoreProvider>")
  }
  return ctx
}
