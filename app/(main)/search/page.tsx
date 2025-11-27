"use client"

import { useState, useEffect } from "react"
import { ArrowRight, Filter, Users, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LocationInput } from "@/components/location-input"
import { TripCard } from "@/components/trip-card"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { tripAPI } from "@/lib/api"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function SearchPage() {
  const [trips, setTrips] = useState([])
  const [filteredTrips, setFilteredTrips] = useState([])
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const [searchParams, setSearchParams] = useState({
    departure: "",
    destination: "",
    date: format(new Date(), "yyyy-MM-dd"),
    passengers: 1
  })

  const [filters, setFilters] = useState({
    sortBy: "earliest", // earliest, cheapest, shortest
    timeSlot: "all", // all, morning, afternoon, evening
  })

  useEffect(() => {
    searchTrips()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [trips, filters])

  const searchTrips = async () => {
    setLoading(true)
    try {
      const params: any = {}
      if (searchParams.departure) params.departure = searchParams.departure
      if (searchParams.destination) params.destination = searchParams.destination
      if (searchParams.date) params.dateFrom = searchParams.date

      const { data } = await tripAPI.getTrips(params)
      setTrips(data.data || [])
    } catch (error) {
      console.error('Error searching trips:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...trips]

    // Filtre par créneau horaire
    if (filters.timeSlot !== "all") {
      filtered = filtered.filter((trip: any) => {
        const date = new Date(trip.date_time)
        const hour = date.getHours()

        if (filters.timeSlot === "morning") return hour >= 6 && hour <= 12
        if (filters.timeSlot === "afternoon") return hour >= 12 && hour <= 18
        if (filters.timeSlot === "evening") return hour > 18
        return true
      })
    }

    // Tri
    if (filters.sortBy === "earliest") {
      filtered.sort((a: any, b: any) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime())
    } else if (filters.sortBy === "cheapest") {
      filtered.sort((a: any, b: any) => a.price - b.price)
    } else if (filters.sortBy === "shortest") {
      filtered.sort((a: any, b: any) => (a.duration || 0) - (b.duration || 0))
    }

    setFilteredTrips(filtered)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    searchTrips()
  }

  const getTimeSlotCount = (slot: string) => {
    return trips.filter((trip: any) => {
      const date = new Date(trip.date_time)
      const hour = date.getHours()

      if (slot === "morning") return hour >= 6 && hour <= 12
      if (slot === "afternoon") return hour >= 12 && hour <= 18
      if (slot === "evening") return hour > 18
      return false
    }).length
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="space-y-4 mb-6">
        <h1 className="text-4xl md:text-5xl font-medium">Rechercher</h1>
        <p className="text-lg text-muted-foreground">Trouvez votre trajet</p>
      </div>

      <form onSubmit={handleSearch} className="space-y-4 mb-6">
        <div className="bg-card rounded-2xl shadow-sm border p-6">
          <div className="space-y-4">
            <LocationInput
              name="departure"
              placeholder="D'où partez-vous ?"
              value={searchParams.departure}
              onChange={(value) => setSearchParams(prev => ({ ...prev, departure: value }))}
              showGeolocation={true}
            />

            <div className="flex justify-center">
              <ArrowRight className="size-5 text-muted-foreground" />
            </div>

            <LocationInput
              name="destination"
              placeholder="Où allez-vous ?"
              value={searchParams.destination}
              onChange={(value) => setSearchParams(prev => ({ ...prev, destination: value }))}
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm mb-2 block">Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={searchParams.date}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, date: e.target.value }))}
                    min={format(new Date(), "yyyy-MM-dd")}
                    className="w-full h-12 pl-10 pr-3 rounded-md border border-input bg-background"
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm mb-2 block">Passagers</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={searchParams.passengers}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, passengers: parseInt(e.target.value) }))}
                    className="w-full h-12 pl-10 pr-3 rounded-md border border-input bg-background"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={loading} className="flex-1 h-12">
                {loading ? "Recherche..." : "Rechercher"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowFilters(true)} className="h-12">
                <Filter className="size-4 mr-2" />
                Filtrer
              </Button>
            </div>
          </div>
        </div>
      </form>

      <div className="space-y-4">
        {loading ? (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-muted animate-pulse rounded-2xl" />
            ))}
          </>
        ) : filteredTrips.length === 0 ? (
          <div className="bg-card rounded-2xl shadow-sm border p-12 text-center">
            <p className="text-muted-foreground">
              Aucun trajet trouvé pour ces critères
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {filteredTrips.length} trajet{filteredTrips.length > 1 ? 's' : ''} trouvé{filteredTrips.length > 1 ? 's' : ''}
            </p>
            {filteredTrips.map((trip: any) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={showFilters} onOpenChange={setShowFilters}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl">Filtrer</AlertDialogTitle>
          </AlertDialogHeader>

          <div className="space-y-6 py-4">
            {/* Trier par */}
            <div>
              <h3 className="font-medium mb-3">Trier par</h3>
              <RadioGroup value={filters.sortBy} onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="earliest" id="earliest" />
                  <Label htmlFor="earliest" className="flex-1 cursor-pointer">Départ le plus tôt</Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="cheapest" id="cheapest" />
                  <Label htmlFor="cheapest" className="flex-1 cursor-pointer">Prix le plus bas</Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-accent cursor-pointer">
                  <RadioGroupItem value="shortest" id="shortest" />
                  <Label htmlFor="shortest" className="flex-1 cursor-pointer">Trajet le plus court</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Heure de départ */}
            <div>
              <h3 className="font-medium mb-3">Heure de départ</h3>
              <RadioGroup value={filters.timeSlot} onValueChange={(value) => setFilters(prev => ({ ...prev, timeSlot: value }))}>
                <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 flex-1">
                    <RadioGroupItem value="all" id="all" />
                    <Label htmlFor="all" className="cursor-pointer">Toute la journée</Label>
                  </div>
                  <span className="text-sm text-muted-foreground">{trips.length}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 flex-1">
                    <RadioGroupItem value="morning" id="morning" />
                    <Label htmlFor="morning" className="cursor-pointer">06:00 - 12:00</Label>
                  </div>
                  <span className="text-sm text-muted-foreground">{getTimeSlotCount("morning")}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 flex-1">
                    <RadioGroupItem value="afternoon" id="afternoon" />
                    <Label htmlFor="afternoon" className="cursor-pointer">12:01 - 18:00</Label>
                  </div>
                  <span className="text-sm text-muted-foreground">{getTimeSlotCount("afternoon")}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent cursor-pointer">
                  <div className="flex items-center space-x-2 flex-1">
                    <RadioGroupItem value="evening" id="evening" />
                    <Label htmlFor="evening" className="cursor-pointer">Après 18:00</Label>
                  </div>
                  <span className="text-sm text-muted-foreground">{getTimeSlotCount("evening")}</span>
                </div>
              </RadioGroup>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setFilters({ sortBy: "earliest", timeSlot: "all" })
                setShowFilters(false)
              }}
              className="flex-1"
            >
              Réinitialiser
            </Button>
            <Button onClick={() => setShowFilters(false)} className="flex-1">
              Appliquer
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
