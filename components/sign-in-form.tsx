"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { ProductMark } from "@/components/product-mark"

type SignInFormProps = {
  onSignIn: () => void
  isSigningIn: boolean
}

export function SignInForm({ onSignIn, isSigningIn }: SignInFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  return (
    <div className="w-full max-w-[400px] rounded-xl border border-border bg-card p-8 shadow-sm">
      <form
        className="flex flex-col gap-8"
        onSubmit={(event) => {
          event.preventDefault()
          if (!isSigningIn) onSignIn()
        }}
      >
        <div className="flex flex-col items-center gap-6">
          <ProductMark className="size-10" />
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-2xl font-semibold text-balance text-foreground">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground">
              Sign in to your Client Portal.
            </p>
          </div>
        </div>

        <FieldGroup className="gap-6">
          <Field>
            <FieldLabel htmlFor="email">Email address</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              className="h-11 rounded-[10px]"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isSigningIn}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className="h-11 rounded-[10px] pr-10"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSigningIn}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute inset-y-0 right-3 flex items-center text-muted-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <Image
                  src="/figma/eye-off.svg"
                  alt=""
                  width={16}
                  height={16}
                  aria-hidden="true"
                />
              </button>
            </div>
          </Field>
        </FieldGroup>

        <div className="flex flex-col items-center gap-6">
          <Button
            type="submit"
            className="h-11 w-full rounded-[10px]"
            disabled={isSigningIn}
          >
            {isSigningIn ? (
              <>
                <Spinner data-icon="inline-start" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
          <a
            href="#"
            className="text-[13px] text-muted-foreground hover:text-foreground"
          >
            Forgot password?
          </a>
        </div>
      </form>
    </div>
  )
}
