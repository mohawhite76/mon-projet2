"use client"

import { Input } from "@/components/ui/input"
import { forwardRef } from "react"

interface PlateInputProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

export const PlateInput = forwardRef<HTMLInputElement, PlateInputProps>(
  ({ value, onChange, className }, ref) => {
    const formatPlate = (input: string) => {
      // Enlever tous les caractères non alphanumériques
      const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, '')

      // Format français: AB-123-CD
      let formatted = ''

      // Premières 2 lettres
      if (cleaned.length > 0) {
        formatted += cleaned.substring(0, 2)
      }

      // Tiret après les 2 premières lettres
      if (cleaned.length > 2) {
        formatted += '-' + cleaned.substring(2, 5)
      }

      // Tiret après les 3 chiffres
      if (cleaned.length > 5) {
        formatted += '-' + cleaned.substring(5, 7)
      }

      return formatted
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value
      const formatted = formatPlate(input)

      // Limiter à 9 caractères (AB-123-CD)
      if (formatted.length <= 9) {
        onChange(formatted)
      }
    }

    return (
      <Input
        ref={ref}
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="AB-123-CD"
        maxLength={9}
        className={className}
        pattern="[A-Z]{2}-[0-9]{3}-[A-Z]{2}"
        title="Format: AB-123-CD"
      />
    )
  }
)

PlateInput.displayName = "PlateInput"
