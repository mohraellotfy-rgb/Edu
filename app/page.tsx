"use client"

import React, { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { School, Eye, EyeOff } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function LoginPage() {
  const { login } = useAuth()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorLine, setErrorLine] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorLine("")

    try {
      console.log(`Attempting login for: ${username} / ${password}`)
      
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("username", username)
        .eq("password", password)
        .single()

      if (error) {
        console.error("Supabase Login Error:", error)
        setErrorLine(`DB Error: ${error.message} (Hint: Was the user created via Admin UI? Ensure password matches the 'password_hash' column precisely, it might be 'default_hash').`)
        setLoading(false)
      } else if (!data) {
        setErrorLine("Invalid username or password.")
        setLoading(false)
      } else {
        login(data)
      }
    } catch (err: any) {
      console.error(err);
      setErrorLine(err.message || "An error occurred during login.")
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Panel */}
      <div className="hidden flex-col justify-between bg-primary p-12 lg:flex lg:w-1/2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground/20">
            <School className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-primary-foreground">EduManage</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight text-primary-foreground text-balance">
            Manage your school with ease and efficiency
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/70 leading-relaxed">
            A complete platform for administrators, teachers, students, and parents to collaborate seamlessly.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/50">
          EduManage School Management System
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex flex-1 items-center justify-center bg-background p-6 lg:p-12">
        <Card className="w-full max-w-md border-border/50 shadow-lg">
          <CardHeader className="items-center pb-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary lg:hidden">
              <School className="h-7 w-7 text-primary-foreground" />
            </div>
            <h1 className="mt-2 text-2xl font-bold text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {errorLine && (
                <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                  {errorLine}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Label htmlFor="username" className="text-sm font-medium text-foreground">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="h-11"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="password" className="text-sm font-medium text-foreground">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="h-11 w-full text-sm font-semibold" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
