"use client"

import { VerifyEmailForm } from "@/components/verify-email-form"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import Image from "next/image"

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""

  if (!email) {
    return (
      <div className="text-center">
        <p className="text-destructive">Email manquant</p>
      </div>
    )
  }

  return <VerifyEmailForm email={email} />
}

export default function VerifyEmailPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="/" className="text-2xl font-medium">
            Kovo
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <Suspense fallback={<div>Chargement...</div>}>
              <VerifyEmailContent />
            </Suspense>
          </div>
        </div>
      </div>
      <div className="relative hidden lg:block overflow-hidden">
        <Image
          src="/img1.jpeg"
          alt="Background"
          fill
          className="object-cover opacity-50"
          priority
        />
      </div>
    </div>
  )
}
