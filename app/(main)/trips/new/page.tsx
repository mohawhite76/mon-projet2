"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react"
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

export default function NewTripPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showDatePicker, setShowDatePicker] = useState(false)

  // Initialiser avec demain à 10h
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(10, 0, 0, 0)
  const [selectedDate, setSelectedDate] = useState<Date>(tomorrow)
  const [selectedTime, setSelectedTime] = useState({
    hours: '10',
    minutes: '00'
  })

  const [formData, setFormData] = useState({
    departure: "",
    destination: "",
    departureCoords: { lat: 49.4432, lng: 1.0993 },
    destinationCoords: { lat: 48.8566, lng: 2.3522 },
    dateTime: format(tomorrow, "yyyy-MM-dd'T'HH:mm"),
    seats: 4,
    price: 10,
    description: "",
    meetingPoint: "",
    distance: undefined as number | undefined,
    duration: undefined as number | undefined,
    // Préférences de trajet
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
    }
  }, [user, router])

  if (!user) {
    return null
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

      const { data } = await tripAPI.createTrip(tripData)
      router.push(`/trips/${data.trip.id}`)
    } catch (err: any) {
      console.error('Create trip error:', err.response?.data)
      if (err.response?.data?.errors) {
        const errorMessages = err.response.data.errors.map((e: any) => e.msg).join(', ')
        setError(errorMessages)
      } else {
        setError(err.response?.data?.error || "Erreur lors de la création du trajet")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLocationChange = (name: string, value: string, coords?: { lat: number; lng: number }) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      }

      // Mettre à jour les coordonnées si disponibles
      if (coords) {
        if (name === 'departure') {
          newData.departureCoords = coords
        } else if (name === 'destination') {
          newData.destinationCoords = coords
        }
      }

      return newData
    })

    // Calculer la durée et distance si on a les deux coordonnées
    if (coords) {
      const departure = name === 'departure' ? coords : formData.departureCoords
      const destination = name === 'destination' ? coords : formData.destinationCoords

      if (departure && destination) {
        calculateRoute(departure, destination)
      }
    }
  }

  const calculateRoute = async (departure: { lat: number; lng: number }, destination: { lat: number; lng: number }) => {
    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${departure.lng},${departure.lat};${destination.lng},${destination.lat}?overview=false`
      )
      const data = await response.json()

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0]
        const distance = Math.round(route.distance / 1000) // en km
        const duration = Math.round(route.duration / 60) // en minutes

        setFormData(prev => ({
          ...prev,
          distance,
          duration
        }))
      }
    } catch (error) {
      console.error("Erreur lors du calcul du trajet:", error)
    }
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

  const minDateTime = new Date().toISOString().slice(0, 16)

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/">
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Link>
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-medium">Proposer un trajet</h1>
          <p className="text-lg text-muted-foreground">Partagez votre trajet avec d'autres étudiants</p>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                {error}
              </div>
            )}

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

            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <Input
                  id="seats"
                  name="seats"
                  type="number"
                  placeholder="Nombre de places"
                  min="1"
                  max="4"
                  value={formData.seats}
                  onChange={handleChange}
                  required
                  className="h-14 text-base pr-16"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                  places
                </div>
              </div>

              <div className="relative">
                <Input
                  id="price"
                  name="price"
                  type="number"
                  placeholder="Prix par personne"
                  min="0"
                  max="500"
                  step="0.5"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="h-14 text-base pr-12"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                  €
                </div>
              </div>
            </div>

            <Input
              id="meetingPoint"
              name="meetingPoint"
              placeholder="Point de rencontre (optionnel)"
              value={formData.meetingPoint}
              onChange={handleChange}
              className="h-14 text-base"
            />

            <div className="space-y-2">
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Description (optionnel)"
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                maxLength={500}
              />
              <p className="text-sm text-muted-foreground text-right">
                {formData.description.length}/500 caractères
              </p>
            </div>

            <div className="border-t pt-4 space-y-4">
              <h3 className="text-lg font-medium">Préférences de trajet</h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="luggageSize">Taille des bagages acceptés</Label>
                  <Select value={formData.luggageSize} onValueChange={(value) => setFormData(prev => ({ ...prev, luggageSize: value }))}>
                    <SelectTrigger className="h-12 text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Petit sac à dos</SelectItem>
                      <SelectItem value="medium">Valise moyenne</SelectItem>
                      <SelectItem value="large">Grandes valises</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="conversationLevel">Ambiance durant le trajet</Label>
                  <Select value={formData.conversationLevel} onValueChange={(value) => setFormData(prev => ({ ...prev, conversationLevel: value }))}>
                    <SelectTrigger className="h-12 text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="talkative">Bavard - J'aime discuter</SelectItem>
                      <SelectItem value="moderate">Modéré - Selon l'envie</SelectItem>
                      <SelectItem value="quiet">Calme - Je préfère le silence</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg">
                    <Checkbox
                      id="petsAllowed"
                      checked={formData.petsAllowed}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, petsAllowed: checked as boolean }))}
                    />
                    <Label htmlFor="petsAllowed" className="text-sm cursor-pointer">
                      Animaux acceptés
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border rounded-lg">
                    <Checkbox
                      id="smokingAllowed"
                      checked={formData.smokingAllowed}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, smokingAllowed: checked as boolean }))}
                    />
                    <Label htmlFor="smokingAllowed" className="text-sm cursor-pointer">
                      Fumeur
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border rounded-lg">
                    <Checkbox
                      id="musicAllowed"
                      checked={formData.musicAllowed}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, musicAllowed: checked as boolean }))}
                    />
                    <Label htmlFor="musicAllowed" className="text-sm cursor-pointer">
                      Musique
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border rounded-lg">
                    <Checkbox
                      id="instantBooking"
                      checked={formData.instantBooking}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, instantBooking: checked as boolean }))}
                    />
                    <Label htmlFor="instantBooking" className="text-sm cursor-pointer">
                      Réservation instantanée
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-4 space-y-4">
              <h3 className="text-lg font-medium">Flexibilité</h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="detoursAllowed">Détours possibles</Label>
                  <Select value={formData.detoursAllowed} onValueChange={(value) => setFormData(prev => ({ ...prev, detoursAllowed: value }))}>
                    <SelectTrigger className="h-12 text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Oui, je peux faire des détours</SelectItem>
                      <SelectItem value="no">Non, trajet direct uniquement</SelectItem>
                      <SelectItem value="discuss">À discuter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="plannedStops">Arrêts prévus (optionnel)</Label>
                  <Input
                    id="plannedStops"
                    name="plannedStops"
                    placeholder="Ex: Pause café à mi-chemin, arrêt essence..."
                    value={formData.plannedStops}
                    onChange={handleChange}
                    className="h-12 text-base"
                  />
                </div>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-14 text-base font-medium">
              {loading ? "Création..." : "Publier le trajet"}
            </Button>
          </form>
        </div>
      </div>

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
