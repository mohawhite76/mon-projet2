"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/lib/store"
import { userAPI } from "@/lib/api"

export default function LicensePage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const licensePhotoRef = useRef<HTMLInputElement>(null)

  const [licenseData, setLicenseData] = useState({
    number: user?.drivers_license_number || "",
    uploading: false
  })

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    setLicenseData({
      number: user.drivers_license_number || "",
      uploading: false
    })
  }, [user, router])

  const handleLicenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!licenseData.number) {
      setError("Veuillez entrer votre numéro de permis")
      return
    }

    setLicenseData(prev => ({ ...prev, uploading: true }))
    setError("")
    setSuccess("")

    try {
      const photo = licensePhotoRef.current?.files?.[0]
      const { data } = await userAPI.updateDriversLicense({
        number: licenseData.number,
        photo
      })
      setUser(data.user)
      setSuccess("Permis de conduire mis à jour avec succès")
      if (licensePhotoRef.current) licensePhotoRef.current.value = ''
    } catch (err: any) {
      setError(err.response?.data?.error || "Erreur lors de la mise à jour du permis")
    } finally {
      setLicenseData(prev => ({ ...prev, uploading: false }))
    }
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded-2xl w-1/3" />
          <div className="h-64 bg-muted rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/profile">
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Link>
        </Button>
      </div>

      <div className="space-y-4 mb-6">
        <div className="flex items-center gap-3">
          <CreditCard className="size-8 text-primary" />
          <h1 className="text-4xl md:text-5xl font-medium">Permis de conduire</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Gérez votre permis de conduire
        </p>
      </div>

      {success && (
        <div className="text-sm text-green-600 bg-green-50 p-3 rounded-md mb-4">
          {success}
        </div>
      )}

      <form onSubmit={handleLicenseSubmit} className="space-y-6">
        <div className="bg-card rounded-2xl shadow-sm border p-6 space-y-4">
          <Input
            placeholder="Numéro de permis"
            value={licenseData.number}
            onChange={(e) => setLicenseData(prev => ({ ...prev, number: e.target.value }))}
            className="h-12"
            required
          />
          <div>
            <label className="text-sm text-muted-foreground block mb-2">
              Photo du permis (optionnel)
            </label>
            <input
              ref={licensePhotoRef}
              type="file"
              accept="image/*"
              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>
          {user.drivers_license_photo && (
            <p className="text-sm text-green-600">✓ Photo du permis ajoutée</p>
          )}
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="flex-1 h-14 text-base"
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={licenseData.uploading}
            className="flex-1 h-14 text-base font-medium"
          >
            {licenseData.uploading ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>
      </form>
    </div>
  )
}
