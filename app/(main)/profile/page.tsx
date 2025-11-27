"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { LogOut, Edit, Car, Package, CreditCard, FileText, CheckCircle, XCircle, Clock, Trash2, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AccountDeleteDialog } from "@/components/account-delete-dialog"
import { useAuthStore } from "@/lib/store"
import { userAPI } from "@/lib/api"

export default function ProfilePage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [deleteAccountDialogOpen, setDeleteAccountDialogOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !user) {
      router.push('/login')
    }
  }, [mounted, user, router])

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  const handleDeleteAccountClick = () => {
    setDeleteAccountDialogOpen(true)
  }

  const handleDeleteAccountConfirm = async (password: string) => {
    setLoading(true)
    setError("")

    try {
      await userAPI.deleteAccount(password)
      setDeleteAccountDialogOpen(false)
      logout()
      router.push('/')
    } catch (err: any) {
      setError(err.response?.data?.error || "Erreur lors de la suppression du compte")
      setDeleteAccountDialogOpen(false)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted || !user) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded-2xl w-1/3" />
          <div className="h-48 bg-muted rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="space-y-4 mb-6">
        <h1 className="text-4xl md:text-5xl font-medium">Profil</h1>
        <p className="text-lg text-muted-foreground">Gérez vos informations personnelles</p>
      </div>

      {error && (
        <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Informations personnelles */}
        <div className="bg-card rounded-2xl shadow-sm border p-6">
          <div className="space-y-6">
            <div className="flex flex-col items-center gap-4">
              <Avatar className="size-24">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="text-2xl">
                  {user.first_name[0]}{user.last_name[0]}
                </AvatarFallback>
              </Avatar>

              <div className="text-center">
                <h2 className="text-2xl font-medium">
                  {user.first_name} {user.last_name}
                </h2>
                <p className="text-muted-foreground mt-1">{user.university}</p>
                <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
                {user.phone && (
                  <p className="text-sm text-muted-foreground">{user.phone}</p>
                )}
                {user.student_id && (
                  <p className="text-sm text-muted-foreground">N° étudiant: {user.student_id}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Button variant="outline" asChild className="h-12">
                <Link href="/profile/edit">
                  <Edit className="size-4 mr-2" />
                  Modifier le profil
                </Link>
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="h-12"
              >
                <LogOut className="size-4 mr-2" />
                Déconnexion
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccountClick}
                disabled={loading}
                className="h-12"
              >
                <Trash2 className="size-4 mr-2" />
                Supprimer mon compte
              </Button>
            </div>
          </div>
        </div>

        {/* Documents et vérifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Permis de conduire */}
          <Link href="/profile/license">
            <div className="bg-card rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <CreditCard className="size-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Permis de conduire</h3>
                  <p className="text-sm text-muted-foreground">
                    {user.drivers_license_number ?
                      `N° ${user.drivers_license_number}` :
                      'Non renseigné'}
                  </p>
                </div>
                {user.drivers_license_number ? (
                  <CheckCircle className="size-5 text-green-600" />
                ) : (
                  <ChevronRight className="size-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </Link>

          {/* Véhicule */}
          <Link href="/profile/vehicle">
            <div className="bg-card rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Car className="size-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Véhicule</h3>
                  <p className="text-sm text-muted-foreground">
                    {user.vehicle_brand && user.vehicle_model ?
                      `${user.vehicle_brand} ${user.vehicle_model}${user.vehicle_plate ? ` - ${user.vehicle_plate}` : ''}` :
                      'Non renseigné'}
                  </p>
                </div>
                {user.vehicle_brand && user.vehicle_model && user.vehicle_plate ? (
                  <CheckCircle className="size-5 text-green-600" />
                ) : (
                  <ChevronRight className="size-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </Link>

          {/* Vérification étudiant */}
          <Link href="/profile/verification">
            <div className="bg-card rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer md:col-span-2">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <FileText className="size-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">Vérification étudiant</h3>
                  <p className="text-sm text-muted-foreground">
                    {user.student_verification_status === 'approved' && 'Approuvé'}
                    {user.student_verification_status === 'pending' && 'En attente'}
                    {user.student_verification_status === 'rejected' && 'Refusé'}
                    {!user.student_verification_status && 'Non vérifié'}
                  </p>
                </div>
                {user.student_verification_status === 'approved' && (
                  <CheckCircle className="size-5 text-green-600" />
                )}
                {user.student_verification_status === 'pending' && (
                  <Clock className="size-5 text-yellow-600" />
                )}
                {user.student_verification_status === 'rejected' && (
                  <XCircle className="size-5 text-red-600" />
                )}
                {!user.student_verification_status && (
                  <ChevronRight className="size-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </Link>
        </div>

        {/* Mes trajets et réservations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/my-trips">
            <div className="bg-card rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Car className="size-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Vos trajets</h3>
                  <p className="text-sm text-muted-foreground">Trajets que vous conduisez</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/my-bookings">
            <div className="bg-card rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Package className="size-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">Vos réservations</h3>
                  <p className="text-sm text-muted-foreground">Trajets que vous avez réservés</p>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      <AccountDeleteDialog
        open={deleteAccountDialogOpen}
        onOpenChange={setDeleteAccountDialogOpen}
        onConfirm={handleDeleteAccountConfirm}
        loading={loading}
      />
    </div>
  )
}
