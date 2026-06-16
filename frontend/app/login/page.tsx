'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthStore } from '@/lib/auth-store'
import { AiselLogo } from '@/components/aisel-logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters'),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuthStore()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      await login(data.email, data.password)
      toast.success('Welcome back')
      router.replace('/patients')
    } catch (err) {
      toast.error((err as Error).message || 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — navy brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy flex-col justify-between p-12">
        <AiselLogo variant="light" />
        <div className="space-y-6">
          <blockquote className="text-white/90 text-2xl font-light leading-relaxed text-balance">
            &ldquo;Psychiatry is narrative medicine. We built systems that preserve the narrative.&rdquo;
          </blockquote>
          <p className="text-white/50 text-sm">Aisel Health — Scale clinical capacity without compromise</p>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <p className="text-white text-2xl font-semibold">40%</p>
            <p className="text-white/50 text-xs mt-1">more time for care</p>
          </div>
          <div className="w-px bg-white/10" />
          <div className="text-center">
            <p className="text-white text-2xl font-semibold">6+</p>
            <p className="text-white/50 text-xs mt-1">countries live</p>
          </div>
          <div className="w-px bg-white/10" />
          <div className="text-center">
            <p className="text-white text-2xl font-semibold">GDPR</p>
            <p className="text-white/50 text-xs mt-1">compliant</p>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 bg-background relative">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden">
            <AiselLogo />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Sign in
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Access your clinic&apos;s patient management system.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@aisel.co"
                autoComplete="email"
                aria-invalid={!!errors.email}
                {...register('email')}
                className={cn(
                  'h-10 transition-colors',
                  errors.email && 'border-destructive focus-visible:ring-destructive/30'
                )}
              />
              {errors.email && (
                <p className="text-xs text-destructive mt-1" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  {...register('password')}
                  className={cn(
                    'h-10 pr-10 transition-colors',
                    errors.password && 'border-destructive focus-visible:ring-destructive/30'
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive mt-1" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-10 bg-brand hover:bg-brand/90 text-brand-foreground font-medium transition-all"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>

          {/* Demo credentials hint */}
          <div className="rounded-lg border border-border bg-muted/50 p-4 space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Demo credentials
            </p>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span className="font-medium text-foreground">Admin</span>
                <span>admin@aisel.co / admin123</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-foreground">Clinician</span>
                <span>clinician@aisel.co / user123</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
