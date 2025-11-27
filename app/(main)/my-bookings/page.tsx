"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Users, Check, X, Hourglass } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { bookingAPI } from "@/lib/api"
import { formatDate, formatCurrency } from "@/lib/utils"

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const { data } = await bookingAPI.getMyBookings()
      setBookings(data.bookings || [])
    } catch (error) {
      console.error('Error fetching my bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded-2xl w-1/3" />
          <div className="h-48 bg-muted rounded-2xl" />
          <div className="h-48 bg-muted rounded-2xl" />
        </div>
      </div>
    )
  }

  const pendingBookings = bookings.filter((b: any) => b.status === 'pending')
  const confirmedBookings = bookings.filter((b: any) => b.status === 'confirmed')
  const cancelledBookings = bookings.filter((b: any) => b.status === 'cancelled' || b.status === 'rejected')

  const BookingCard = ({ booking, status }: { booking: any, status: 'confirmed' | 'pending' | 'cancelled' }) => {
    const statusConfig = {
      confirmed: {
        icon: <Check className="size-3" />,
        text: 'Confirmée',
        color: 'text-green-600 bg-green-50 dark:bg-green-950'
      },
      pending: {
        icon: <Hourglass className="size-3" />,
        text: 'En attente',
        color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950'
      },
      cancelled: {
        icon: <X className="size-3" />,
        text: booking.status === 'rejected' ? 'Refusée' : 'Annulée',
        color: 'text-red-600 bg-red-50 dark:bg-red-950'
      }
    }

    const config = statusConfig[status]

    return (
      <Link href={`/trips/${booking.trip_id}`} className="block">
        <div className={`bg-card rounded-2xl shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer ${status === 'cancelled' ? 'opacity-60' : ''}`}>
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-medium mb-2">{booking.trip?.departure}</h3>
              <div className="h-px bg-border my-2" />
              <h3 className="text-xl font-medium">{booking.trip?.destination}</h3>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{formatDate(booking.trip?.date_time)}</p>
                <div className="flex items-center gap-2">
                  <Avatar className="size-8">
                    <AvatarImage src={booking.trip?.driver?.avatar} />
                    <AvatarFallback className="text-xs">
                      {booking.trip?.driver?.first_name[0]}{booking.trip?.driver?.last_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-muted-foreground">
                    {booking.trip?.driver?.first_name} {booking.trip?.driver?.last_name}
                  </span>
                </div>
              </div>

              <div className="text-right space-y-2">
                <div className="text-2xl font-medium">
                  {formatCurrency(booking.trip?.price * booking.seats)}
                </div>
                <div className="flex items-center gap-1 justify-end">
                  <Users className="size-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{booking.seats} place{booking.seats > 1 ? 's' : ''}</span>
                </div>
                <div className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${config.color} w-fit ml-auto`}>
                  {config.icon}
                  {config.text}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="space-y-4 mb-6">
        <h1 className="text-4xl md:text-5xl font-medium">Vos réservations</h1>
        <p className="text-lg text-muted-foreground">Gérez vos réservations de trajets</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-card rounded-2xl shadow-sm border p-12 text-center">
          <p className="text-muted-foreground mb-6">
            Vous n'avez pas encore réservé de trajet
          </p>
          <Button asChild className="h-14 text-base font-medium">
            <Link href="/">Rechercher un trajet</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {confirmedBookings.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-green-500 text-white size-8 rounded-full flex items-center justify-center text-sm font-medium">
                  {confirmedBookings.length}
                </span>
                <h2 className="text-xl font-medium">Réservations confirmées</h2>
              </div>
              <div className="space-y-4">
                {confirmedBookings.map((booking: any) => (
                  <BookingCard key={booking.id} booking={booking} status="confirmed" />
                ))}
              </div>
            </div>
          )}

          {pendingBookings.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-yellow-500 text-white size-8 rounded-full flex items-center justify-center text-sm font-medium">
                  {pendingBookings.length}
                </span>
                <h2 className="text-xl font-medium">En attente de confirmation</h2>
              </div>
              <div className="space-y-4">
                {pendingBookings.map((booking: any) => (
                  <BookingCard key={booking.id} booking={booking} status="pending" />
                ))}
              </div>
            </div>
          )}

          {cancelledBookings.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-red-500 text-white size-8 rounded-full flex items-center justify-center text-sm font-medium">
                  {cancelledBookings.length}
                </span>
                <h2 className="text-xl font-medium">Refusées ou annulées</h2>
              </div>
              <div className="space-y-4">
                {cancelledBookings.map((booking: any) => (
                  <BookingCard key={booking.id} booking={booking} status="cancelled" />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
