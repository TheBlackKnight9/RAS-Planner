"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  Loader2Icon,
  LogInIcon,
  UserPlusIcon,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { useRasStore } from "@/lib/ras-store"

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const { signUp, logIn } = useRasStore()

  const [tab, setTab] = React.useState<"login" | "signup">("login")
  const [submitting, setSubmitting] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null)

  // Login state
  const [loginEmail, setLoginEmail] = React.useState("")
  const [loginPassword, setLoginPassword] = React.useState("")
  const [mergeOnLogin, setMergeOnLogin] = React.useState(false)

  // Signup state
  const [signupName, setSignupName] = React.useState("")
  const [signupEmail, setSignupEmail] = React.useState("")
  const [signupPassword, setSignupPassword] = React.useState("")
  const [syncGuestOnSignup, setSyncGuestOnSignup] = React.useState(true)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSubmitting(true)
    const res = await logIn({
      email: loginEmail,
      password: loginPassword,
      syncGuest: mergeOnLogin,
    })
    setSubmitting(false)
    if (!res.ok) {
      setErrorMsg(res.error ?? "Failed to sign in.")
      return
    }
    onOpenChange(false)
    toast.add({
      title: "Signed in & synced",
      description: "Your progress is now backed by Neon PostgreSQL.",
      type: "success",
    })
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSubmitting(true)
    const res = await signUp({
      name: signupName,
      email: signupEmail,
      password: signupPassword,
      syncGuest: syncGuestOnSignup,
    })
    setSubmitting(false)
    if (!res.ok) {
      setErrorMsg(res.error ?? "Failed to create account.")
      return
    }
    onOpenChange(false)
    toast.add({
      title: "Account created",
      description: syncGuestOnSignup
        ? "Your local progress was uploaded to Neon PostgreSQL."
        : "Your new cloud study profile is ready.",
      type: "success",
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setErrorMsg(null)
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LogInIcon className="size-4 text-primary" />
            Sign In / Create Account
          </DialogTitle>
          <DialogDescription>
            Sign in or create an account to sync your 38-week plan, concept
            cards, syllabus ticks, and mock scores across phone and desktop. You
            can also continue as a guest anytime.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(val) => {
            if (val === "login" || val === "signup") {
              setTab(val)
              setErrorMsg(null)
            }
          }}
          className="flex flex-col gap-4"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">
              <LogInIcon />
              Login
            </TabsTrigger>
            <TabsTrigger value="signup">
              <UserPlusIcon />
              Sign Up
            </TabsTrigger>
          </TabsList>

          {errorMsg && (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertTitle>Authentication error</AlertTitle>
              <AlertDescription>{errorMsg}</AlertDescription>
            </Alert>
          )}

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="login-email">Email</FieldLabel>
                  <Input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="aspirant@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <Input
                    id="login-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    id="merge-login"
                    checked={mergeOnLogin}
                    onCheckedChange={(v) => setMergeOnLogin(Boolean(v))}
                  />
                  <FieldLabel htmlFor="merge-login" className="font-normal">
                    Merge my current guest progress into this account
                  </FieldLabel>
                </Field>
              </FieldGroup>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? (
                  <Loader2Icon
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <LogInIcon data-icon="inline-start" />
                )}
                {submitting ? "Logging in..." : "Login"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignup} className="flex flex-col gap-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="signup-name">Name</FieldLabel>
                  <Input
                    id="signup-name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    placeholder="Your name"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                  <Input
                    id="signup-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="aspirant@example.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="signup-password">Password</FieldLabel>
                  <Input
                    id="signup-password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                  />
                  <FieldDescription>
                    Hashed securely with per-user scrypt salt.
                  </FieldDescription>
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    id="sync-guest-signup"
                    checked={syncGuestOnSignup}
                    onCheckedChange={(v) => setSyncGuestOnSignup(Boolean(v))}
                  />
                  <FieldLabel
                    htmlFor="sync-guest-signup"
                    className="font-normal"
                  >
                    Upload my current guest progress to this account
                  </FieldLabel>
                </Field>
              </FieldGroup>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? (
                  <Loader2Icon
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <UserPlusIcon data-icon="inline-start" />
                )}
                {submitting ? "Signing up..." : "Sign Up"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
