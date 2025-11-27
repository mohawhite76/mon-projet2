"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Plus, Search, Filter, X, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { TripCard } from "@/components/trip-card"
import { LocationInput } from "@/components/location-input"
import { tripAPI } from "@/lib/api"
import { useAuthStore } from "@/lib/store"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from "date-fns"
import { fr } from "date-fns/locale"

const popularRoutes = [
  {
    route: "Paris - Lyon",
    departure: "Paris",
    destination: "Lyon",
    image: "/images/cities/paris.jpeg"
  },
  {
    route: "Marseille - Nice",
    departure: "Marseille",
    destination: "Nice",
    image: "/images/cities/marseille.jpeg"
  },
  {
    route: "Toulouse - Bordeaux",
    departure: "Toulouse",
    destination: "Bordeaux",
    image: "/images/cities/toulouse.jpeg"
  },
  {
    route: "Lille - Paris",
    departure: "Lille",
    destination: "Paris",
    image: "/images/cities/lille.jpeg"
  },
  {
    route: "Lyon - Marseille",
    departure: "Lyon",
    destination: "Marseille",
    image: "/images/cities/lyon.jpeg"
  },
  {
    route: "Bordeaux - Paris",
    departure: "Bordeaux",
    destination: "Paris",
    image: "/images/cities/bordeaux.jpeg"
  },
  {
    route: "Nantes - Paris",
    departure: "Nantes",
    destination: "Paris",
    image: "/images/cities/nantes.jpeg"
  },
  {
    route: "Strasbourg - Paris",
    departure: "Strasbourg",
    destination: "Paris",
    image: "/images/cities/strasbourg.jpeg"
  }
]

export default function HomePage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [filters, setFilters] = useState({
    departure: "",
    destination: "",
    date: format(new Date(), "yyyy-MM-dd"),
    minPrice: "",
    maxPrice: ""
  })

  const fetchTrips = async () => {
    setLoading(true)
    setHasSearched(true)
    try {
      const params: any = { limit: 20 }
      if (filters.departure) params.departure = filters.departure
      if (filters.destination) params.destination = filters.destination
      if (filters.date) params.date = filters.date
      if (filters.minPrice) params.minPrice = filters.minPrice
      if (filters.maxPrice) params.maxPrice = filters.maxPrice

      const { data } = await tripAPI.getTrips(params)
      setTrips(data.data)
    } catch (error) {
      console.error("Error fetching trips:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleLocationChange = (name: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSearch = () => {
    fetchTrips()
  }

  const handleClearFilters = () => {
    const today = new Date()
    setSelectedDate(today)
    setFilters({
      departure: "",
      destination: "",
      date: format(today, "yyyy-MM-dd"),
      minPrice: "",
      maxPrice: ""
    })
    setTimeout(() => fetchTrips(), 0)
  }

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date)
    setFilters(prev => ({
      ...prev,
      date: format(date, "yyyy-MM-dd")
    }))
    setShowCalendar(false)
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

  const hasActiveFilters = Object.values(filters).some(v => v !== "")

  return (
    <div>
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="space-y-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-medium">Rechercher un trajet</h1>
              <p className="text-lg text-muted-foreground">Trouvez votre prochain covoiturage</p>
            </div>

            <div className="bg-card rounded-2xl shadow-sm border p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <LocationInput
                  name="departure"
                  placeholder="D'où partez-vous ?"
                  value={filters.departure}
                  onChange={(value) => handleLocationChange("departure", value)}
                  showGeolocation={true}
                />
                <LocationInput
                  name="destination"
                  placeholder="Où allez-vous ?"
                  value={filters.destination}
                  onChange={(value) => handleLocationChange("destination", value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCalendar(true)}
                  className="w-full h-14 text-base justify-start font-normal"
                >
                  {(() => {
                    const today = new Date()
                    today.setHours(0, 0, 0, 0)
                    const tomorrow = new Date(today)
                    tomorrow.setDate(tomorrow.getDate() + 1)
                    const selected = new Date(selectedDate)
                    selected.setHours(0, 0, 0, 0)

                    if (selected.getTime() === today.getTime()) {
                      return "Aujourd'hui"
                    } else if (selected.getTime() === tomorrow.getTime()) {
                      return "Demain"
                    } else {
                      return format(selectedDate, "EEEE d MMMM yyyy", { locale: fr })
                    }
                  })()}
                </Button>
              </div>

              {hasSearched && showFilters && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <Input
                    name="minPrice"
                    type="number"
                    placeholder="Prix minimum"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    min="0"
                    className="h-12"
                  />
                  <Input
                    name="maxPrice"
                    type="number"
                    placeholder="Prix maximum"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    min="0"
                    className="h-12"
                  />
                </div>
              )}

              {hasSearched && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className="text-sm"
                  >
                    <Filter className="size-4 mr-2" />
                    {showFilters ? "Moins de filtres" : "Plus de filtres"}
                  </Button>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearFilters}
                      className="text-sm"
                    >
                      <X className="size-4 mr-2" />
                      Réinitialiser
                    </Button>
                  )}
                </div>
              )}

              <Button onClick={handleSearch} className="w-full h-14 text-base font-medium">
                <Search className="size-5 mr-2" />
                Rechercher
              </Button>
            </div>
          </div>

          {!hasSearched ? (
            <div className="space-y-4">
              <h2 className="text-xl font-medium">Recherches populaires</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {popularRoutes.map((item) => (
                  <button
                    key={item.route}
                    onClick={() => {
                      setFilters(prev => ({
                        ...prev,
                        departure: item.departure,
                        destination: item.destination
                      }))
                    }}
                    className="group relative h-48 overflow-hidden rounded-2xl transition-all hover:scale-[1.02] hover:shadow-lg"
                  >
                    <Image
                      src={item.image}
                      alt={item.route}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="text-white text-xl font-medium">{item.route}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {loading ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-48 bg-muted animate-pulse rounded-2xl" />
                  ))}
                </>
              ) : trips.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="space-y-2">
                    <p className="text-xl font-medium">Aucun trajet trouvé</p>
                    <p className="text-muted-foreground">
                      Essayez de modifier vos critères de recherche
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {trips.length} trajet{trips.length > 1 ? 's' : ''} trouvé{trips.length > 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="space-y-4">
                    {trips.map((trip: any) => (
                      <TripCard key={trip.id} trip={trip} />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <Dialog open={showCalendar} onOpenChange={setShowCalendar}>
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
                            onClick={() => !isPast && handleDateSelect(day)}
                            disabled={isPast}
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
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
