"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LocationInput } from "@/components/location-input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, startOfWeek, endOfWeek, setHours, setMinutes } from "date-fns"
import { fr } from "date-fns/locale"
import { tripAPI } from "@/lib/api"
import { useAuthStore } from "@/lib/store"

export default function EditTripPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [loading, setLoading] = useState(false)
  const [fetchingTrip, setFetchingTrip] = useState(true)
  const [error, setError] = useState("")
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedTime, setSelectedTime] = useState({
    hours: '10',
    minutes: '00'
  })

  const [formData, setFormData] = useState({
    departure: "",
    destination: "",
    departureCoords: { lat: 0, lng: 0 },
    destinationCoords: { lat: 0, lng: 0 },
    dateTime: "",
    seats: 1,
    price: 0,
    description: "",
    meetingPoint: "",
    distance: undefined as number | undefined,
    duration: undefined as number | undefined,
    luggageSize: "medium",
    petsAllowed: false,
    smokingAllowed: false,
    musicAllowed: true,
    conversationLevel: "moderate",
    detoursAllowed: "discuss",
    plannedStops: "",
    instantBooking: false
  })

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    fetchTrip()
  }, [params.id, user, router])

  const fetchTrip = async () => {
    try {
      const { data } = await tripAPI.getTripById(params.id)
      const trip = data.trip

      // Check if user is the owner
      if (trip.driver_id !== user?.id) {
        router.push(`/trips/${params.id}`)
        return
      }

      const tripDate = trip.date_time ? new Date(trip.date_time) : new Date()

      setFormData({
        departure: trip.departure || "",
        destination: trip.destination || "",
        departureCoords: {
          lat: parseFloat(trip.departure_lat) || 0,
          lng: parseFloat(trip.departure_lng) || 0
        },
        destinationCoords: {
          lat: parseFloat(trip.destination_lat) || 0,
          lng: parseFloat(trip.destination_lng) || 0
        },
        dateTime: trip.date_time ? format(tripDate, "yyyy-MM-dd'T'HH:mm") : "",
        seats: trip.seats_available || 1,
        price: trip.price || 0,
        description: trip.description || "",
        meetingPoint: trip.meeting_point || "",
        distance: trip.distance,
        duration: trip.duration,
        luggageSize: trip.luggage_size || "medium",
        petsAllowed: trip.pets_allowed || false,
        smokingAllowed: trip.smoking_allowed || false,
        musicAllowed: trip.music_allowed !== false,
        conversationLevel: trip.conversation_level || "moderate",
        detoursAllowed: trip.detours_allowed || "discuss",
        plannedStops: trip.planned_stops || "",
        instantBooking: trip.instant_booking || false
      })

      setSelectedDate(tripDate)
      setSelectedTime({
        hours: format(tripDate, 'HH'),
        minutes: format(tripDate, 'mm')
      })
    } catch (err) {
      console.error('Error fetching trip:', err)
      setError("Trajet non trouvé")
    } finally {
      setFetchingTrip(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'seats' || name === 'price' ? Number(value) : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const tripData: any = {
        departure: formData.departure,
        destination: formData.destination,
        departure_lat: formData.departureCoords.lat,
        departure_lng: formData.departureCoords.lng,
        destination_lat: formData.destinationCoords.lat,
        destination_lng: formData.destinationCoords.lng,
        distance: formData.distance,
        duration: formData.duration,
        date_time: formData.dateTime,
        price: formData.price,
        seats_available: formData.seats,
        meeting_point: formData.meetingPoint || undefined,
        description: formData.description || undefined,
        luggage_size: formData.luggageSize,
        pets_allowed: formData.petsAllowed,
        smoking_allowed: formData.smokingAllowed,
        music_allowed: formData.musicAllowed,
        conversation_level: formData.conversationLevel,
        detours_allowed: formData.detoursAllowed,
        planned_stops: formData.plannedStops || undefined,
        instant_booking: formData.instantBooking
      }

      await tripAPI.updateTrip(params.id, tripData)
      router.push(`/trips/${params.id}`)
    } catch (err: any) {
      console.error('Update trip error:', err.response?.data)
      setError(err.response?.data?.error || "Erreur lors de la modification du trajet")
    } finally {
      setLoading(false)
    }
  }

  const handleLocationChange = (name: string, value: string, coords?: { lat: number; lng: number }) => {
    setFormData(prev => {
      const newData = { ...prev, [name]: value }
      if (coords) {
        if (name === 'departure') {
          newData.departureCoords = coords
        } else if (name === 'destination') {
          newData.destinationCoords = coords
        }
      }
      return newData
    })
  }

  const handleDateTimeConfirm = () => {
    const dateWithTime = setMinutes(setHours(selectedDate, parseInt(selectedTime.hours)), parseInt(selectedTime.minutes))
    const formattedDateTime = format(dateWithTime, "yyyy-MM-dd'T'HH:mm")
    setFormData(prev => ({
      ...prev,
      dateTime: formattedDateTime
    }))
    setShowDatePicker(false)
  }

  const getDaysInMonth = (month: Date) => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }

  const getMonthsToDisplay = () => {
    const months = []
    for (let i = 0; i < 12; i++) {
      months.push(addMonths(new Date(), i))
    }
    return months
  }

  const getDateTimeDisplay = () => {
    if (!formData.dateTime) {
      return "Date et heure du départ"
    }
    const date = new Date(formData.dateTime)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const selectedDay = new Date(date)
    selectedDay.setHours(0, 0, 0, 0)

    let dateStr = ""
    if (selectedDay.getTime() === today.getTime()) {
      dateStr = "Aujourd'hui"
    } else if (selectedDay.getTime() === tomorrow.getTime()) {
      dateStr = "Demain"
    } else {
      dateStr = format(date, "EEEE d MMMM", { locale: fr })
    }
    return `${dateStr} à ${format(date, "HH:mm")}`
  }

  if (!user || fetchingTrip) {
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
          <Link href="/my-trips">
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Link>
        </Button>
      </div>

      <div className="space-y-4 mb-6">
        <h1 className="text-4xl md:text-5xl font-medium">Modifier le trajet</h1>
        <p className="text-lg text-muted-foreground">Mettez à jour les informations de votre trajet</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card rounded-2xl shadow-sm border p-6 space-y-4">
          <h2 className="text-xl font-medium">Itinéraire</h2>

          <LocationInput
            name="departure"
            placeholder="D'où partez-vous ?"
            value={formData.departure}
            onChange={(value, coords) => handleLocationChange("departure", value, coords)}
            showGeolocation={true}
          />

          <LocationInput
            name="destination"
            placeholder="Où allez-vous ?"
            value={formData.destination}
            onChange={(value, coords) => handleLocationChange("destination", value, coords)}
          />

          <Button
            type="button"
            variant="outline"
            onClick={() => setShowDatePicker(true)}
            className="w-full h-14 text-base justify-start font-normal"
          >
            {getDateTimeDisplay()}
          </Button>

          <Input
            type="text"
            name="meetingPoint"
            placeholder="Point de rencontre (optionnel)"
            value={formData.meetingPoint}
            onChange={handleChange}
            className="h-12"
          />
        </div>

        <div className="bg-card rounded-2xl shadow-sm border p-6 space-y-4">
          <h2 className="text-xl font-medium">Prix et places</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Prix par personne (€)</Label>
              <Input
                type="number"
                id="price"
                name="price"
                min="0"
                step="0.5"
                value={formData.price}
                onChange={handleChange}
                className="h-12 mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="seats">Nombre de places</Label>
              <Input
                type="number"
                id="seats"
                name="seats"
                min="1"
                max="4"
                value={formData.seats}
                onChange={handleChange}
                className="h-12 mt-2"
                required
              />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border p-6 space-y-4">
          <h2 className="text-xl font-medium">Préférences</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="luggageSize">Bagages</Label>
              <Select value={formData.luggageSize} onValueChange={(value) => setFormData(prev => ({ ...prev, luggageSize: value }))}>
                <SelectTrigger className="h-12 mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Petit sac</SelectItem>
                  <SelectItem value="medium">Valise moyenne</SelectItem>
                  <SelectItem value="large">Grandes valises</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="conversationLevel">Ambiance</Label>
              <Select value={formData.conversationLevel} onValueChange={(value) => setFormData(prev => ({ ...prev, conversationLevel: value }))}>
                <SelectTrigger className="h-12 mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="talkative">Bavard</SelectItem>
                  <SelectItem value="moderate">Modéré</SelectItem>
                  <SelectItem value="quiet">Calme</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="petsAllowed"
                checked={formData.petsAllowed}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, petsAllowed: checked as boolean }))}
              />
              <Label htmlFor="petsAllowed">Animaux acceptés</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="smokingAllowed"
                checked={formData.smokingAllowed}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, smokingAllowed: checked as boolean }))}
              />
              <Label htmlFor="smokingAllowed">Fumeur autorisé</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="musicAllowed"
                checked={formData.musicAllowed}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, musicAllowed: checked as boolean }))}
              />
              <Label htmlFor="musicAllowed">Musique</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="instantBooking"
                checked={formData.instantBooking}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, instantBooking: checked as boolean }))}
              />
              <Label htmlFor="instantBooking">Réservation instantanée</Label>
            </div>
          </div>

          <textarea
            name="description"
            placeholder="Description (optionnel)"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full p-3 border rounded-md"
          />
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
            disabled={loading}
            className="flex-1 h-14 text-base font-medium"
          >
            {loading ? "Enregistrement..." : "Enregistrer les modifications"}
          </Button>
        </div>
      </form>

      <Dialog open={showDatePicker} onOpenChange={setShowDatePicker}>
        <DialogContent className="!max-w-full !w-screen !h-screen !m-0 !p-0 !rounded-none !left-0 !top-0 !translate-x-0 !translate-y-0 flex flex-col !border-0">
          <DialogHeader className="p-6 pb-4 border-b">
            <DialogTitle className="text-2xl font-medium">Quand partez-vous ?</DialogTitle>
          </DialogHeader>

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="sticky top-0 bg-background z-10 px-6 py-4 border-b">
              <div className="w-full max-w-2xl mx-auto">
                <div className="grid grid-cols-7 gap-2">
                  {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((day, i) => (
                    <div key={i} className="text-center text-sm font-medium text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="w-full max-w-2xl mx-auto space-y-8">
                {getMonthsToDisplay().map((month, monthIndex) => (
                  <div key={monthIndex}>
                    <h3 className="text-lg font-medium capitalize mb-4">
                      {format(month, "MMMM yyyy", { locale: fr })}
                    </h3>
                    <div className="grid grid-cols-7 gap-2">
                      {getDaysInMonth(month).map((day, dayIndex) => {
                        const isToday = isSameDay(day, new Date())
                        const isSelected = isSameDay(day, selectedDate)
                        const isCurrentMonth = isSameMonth(day, month)
                        const isPast = day < new Date(new Date().setHours(0, 0, 0, 0))

                        return (
                          <button
                            key={dayIndex}
                            onClick={() => !isPast && setSelectedDate(day)}
                            disabled={isPast}
                            type="button"
                            className={`
                              aspect-square rounded-xl text-base font-medium transition-all
                              ${!isCurrentMonth && "text-muted-foreground/40"}
                              ${isPast && "opacity-30 cursor-not-allowed"}
                              ${isSelected && "bg-foreground text-background"}
                              ${!isSelected && isToday && "border-2 border-foreground"}
                              ${!isSelected && !isPast && isCurrentMonth && "hover:bg-accent"}
                            `}
                          >
                            {format(day, "d")}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t p-6 bg-background">
              <div className="w-full max-w-2xl mx-auto space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Heure de départ</label>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="number"
                      min="0"
                      max="23"
                      value={selectedTime.hours}
                      onChange={(e) => setSelectedTime(prev => ({ ...prev, hours: e.target.value.padStart(2, '0') }))}
                      placeholder="HH"
                      className="h-12 text-center text-lg"
                    />
                    <Input
                      type="number"
                      min="0"
                      max="59"
                      value={selectedTime.minutes}
                      onChange={(e) => setSelectedTime(prev => ({ ...prev, minutes: e.target.value.padStart(2, '0') }))}
                      placeholder="MM"
                      className="h-12 text-center text-lg"
                    />
                  </div>
                </div>
                <Button onClick={handleDateTimeConfirm} className="w-full h-12">
                  Confirmer
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
