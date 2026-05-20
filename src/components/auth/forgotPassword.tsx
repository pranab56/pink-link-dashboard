"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader, Mail } from "lucide-react"
import { useRouter } from "next/navigation"
import { useForgotEmailMutation } from "@/features/auth/authApi"
import toast from "react-hot-toast"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const router = useRouter()
  const [forgotEmail, { isLoading }] = useForgotEmailMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await forgotEmail({ email }).unwrap();
      toast.success(response.message || "OTP sent successfully");
      router.push(`/auth/verify-email?token=${response.data.forgetToken}`);
    } catch (error: any) {
      toast.error(error.data.message || "Failed to send OTP");
    }
  }

  return (
    <Card className="w-full max-w-md border-border/50 bg-card/80 shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold text-sidebar-foreground">
          Forgot Password
        </CardTitle>
        <CardDescription className="text-sidebar-foreground">
          Enter your email to reset your password
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="font-medium text-sidebar-foreground">
              Enter your email
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email to reset your password"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-border/50 bg-input/60 pl-10 text-card-foreground placeholder:text-muted-foreground transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-ring"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#0b2f21] py-2.5 font-medium text-white transition-all duration-200 hover:bg-[#0b2f21] hover:text-white hover:shadow-lg hover:shadow-[#6FAE97]/25"
          >
            {isLoading && <Loader className="h-4 w-4 animate-spin mr-2" />} Send OTP
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push("/auth/login")}
            className="w-full text-sidebar-foreground hover:bg-transparent hover:text-sidebar-foreground/80 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Button>
        </form>
      </CardContent>
    </Card >
  )
}
