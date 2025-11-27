"use client"

import { useEffect, useState } from "react"
import { ArrowLeft, Check, X, User } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { tripAPI, bookingAPI } from "@/lib/api"
import { useAuthStore } from "@/lib/store"
import { formatDate } from "@/lib/utils"

export default function TripBookingsPage({ params }: { params: { id: string } }) {
  const user = useAuthStore((state) => state.user)
  const [trip, setTrip] = useState<any>(null)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [params.id])

  const fetchData = async () => {
    try {
      const [tripData, bookingsData] = await Promise.all([
        tripAPI.getTripById(params.id),
        bookingAPI.getTripBookings(params.id)
      ])
      setTrip(tripData.data.trip)
      setBookings(bookingsData.data.bookings)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (bookingId: string, status: 'confirmed' | 'rejected') => {
    setProcessingId(bookingId)
    try {
      await bookingAPI.updateBookingStatus(bookingId, status)
      fetchData()
    } catch (error) {
      console.error('Error updating booking:', error)
      alert('Erreur lors de la mise à jour de la réservation')
    } finally {
      setProcessingId(null)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    )
  }

  if (!trip || trip.driver_id !== user?.id) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Accès non autorisé</p>
            <Button asChild className="mt-4">
              <Link href="/">Retour à l'accueil</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const pendingBookings = bookings.filter((b: any) => b.status === 'pending')
  const confirmedBookings = bookings.filter((b: any) => b.status === 'confirmed')
  const rejectedBookings = bookings.filter((b: any) => b.status === 'rejected')

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/trips/${params.id}`}>
            <ArrowLeft className="size-4 mr-2" />
            Retour au trajet
          </Link>
        </Button>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Trajet</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Départ</span>
              <span className="font-semibold">{trip.departure}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Destination</span>
              <span className="font-semibold">{trip.destination}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Date</span>
              <span className="font-semibold">{formatDate(trip.date_time)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Places disponibles</span>
              <span className="font-semibold">{trip.seats_available} / {trip.total_seats}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {pendingBookings.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="bg-yellow-500 text-white size-6 rounded-full flex items-center justify-center text-sm">
                  {pendingBookings.length}
                </span>
                Demandes en attente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingBookings.map((booking: any) => (
                <div key={booking.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={booking.passenger?.avatar} />
                      <AvatarFallback>
                        {booking.passenger?.first_name[0]}{booking.passenger?.last_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">
                        {booking.passenger?.first_name} {booking.passenger?.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {booking.passenger?.university}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {booking.seats} place{booking.seats > 1 ? 's' : ''} • Demandé le {new Date(booking.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(booking.id, 'rejected')}
                      disabled={processingId === booking.id}
                      className="flex-1 text-destructive hover:text-destructive"
                    >
                      <X className="size-4 mr-1" />
                      Refuser
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(booking.id, 'confirmed')}
                      disabled={processingId === booking.id}
                      className="flex-1"
                    >
                      <Check className="size-4 mr-1" />
                      Accepter
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {confirmedBookings.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="bg-green-500 text-white size-6 rounded-full flex items-center justify-center text-sm">
                  {confirmedBookings.length}
                </span>
                Réservations confirmées
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {confirmedBookings.map((booking: any) => (
                <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg bg-green-50 dark:bg-green-950">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={booking.passenger?.avatar} />
                      <AvatarFallback>
                        {booking.passenger?.first_name[0]}{booking.passenger?.last_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">
                        {booking.passenger?.first_name} {booking.passenger?.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {booking.passenger?.university}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {booking.seats} place{booking.seats > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/messages/${booking.passenger_id}`}>
                      Contacter
                    </Link>
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {rejectedBookings.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="bg-red-500 text-white size-6 rounded-full flex items-center justify-center text-sm">
                  {rejectedBookings.length}
                </span>
                Demandes refusées
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {rejectedBookings.map((booking: any) => (
                <div key={booking.id} className="flex items-center gap-3 p-4 border rounded-lg bg-red-50 dark:bg-red-950 opacity-60">
                  <Avatar>
                    <AvatarImage src={booking.passenger?.avatar} />
                    <AvatarFallback>
                      {booking.passenger?.first_name[0]}{booking.passenger?.last_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">
                      {booking.passenger?.first_name} {booking.passenger?.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Refusé le {new Date(booking.updated_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {bookings.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <User className="size-12 mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">Aucune réservation pour ce trajet</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
