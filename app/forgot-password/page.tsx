import { ForgotPasswordForm } from "@/components/forgot-password-form"
import Image from "next/image"

export default function ForgotPasswordPage() {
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
            <ForgotPasswordForm />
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
