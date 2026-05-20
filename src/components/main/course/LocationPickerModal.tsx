"use client"

import React, { useState, useCallback, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { GoogleMap, useLoadScript, Marker, Autocomplete } from "@react-google-maps/api"
import { Input } from "@/components/ui/input"
import { toast } from "react-hot-toast"

const libraries: any[] = ["places"]

const mapContainerStyle = {
  width: "100%",
  height: "400px",
}

const defaultCenter = {
  lat: 39.8283,
  lng: -98.5795, // Center of US
}

type LocationPickerModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLocationSelect: (location: { name: string; lat: number; lng: number }) => void
}

export default function LocationPickerModal({ open, onOpenChange, onLocationSelect }: LocationPickerModalProps) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: "AIzaSyDwBdLOatYV5UMXO-zGDQMj2R1ErlK8Pqs",
    libraries,
  })

  const [markerPos, setMarkerPos] = useState<google.maps.LatLngLiteral | null>(null)
  const [locationName, setLocationName] = useState("")
  const [isGeocoding, setIsGeocoding] = useState(false)

  const mapRef = useRef<google.maps.Map | null>(null)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)

  const onLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map
  }, [])

  const onUnmount = useCallback(() => {
    mapRef.current = null
  }, [])

  const onLoadAutocomplete = (autocomplete: google.maps.places.Autocomplete) => {
    autocompleteRef.current = autocomplete
  }

  const syncInputValue = (name: string) => {
    setLocationName(name)
    const input = document.getElementById("location-search") as HTMLInputElement
    if (input) {
      input.value = name
    }
  }

  const onPlaceChanged = async () => {
    if (autocompleteRef.current !== null) {
      const place = autocompleteRef.current.getPlace()
      
      let lat: number
      let lng: number
      let name = place?.formatted_address || place?.name || ""
      
      const input = document.getElementById("location-search") as HTMLInputElement
      const currentInputValue = input?.value || locationName
      
      // If place has no geometry (e.g. user pressed enter without selecting prediction),
      // we fallback to Geocoding the input text.
      if (!place || !place.geometry || !place.geometry.location) {
        setIsGeocoding(true)
        try {
          const geocoder = new google.maps.Geocoder()
          const response = await geocoder.geocode({ address: currentInputValue })
          if (response.results[0]) {
            lat = response.results[0].geometry.location.lat()
            lng = response.results[0].geometry.location.lng()
            name = response.results[0].formatted_address
          } else {
            toast.error("Could not find this location")
            setIsGeocoding(false)
            return
          }
        } catch (error) {
          console.error("Geocoding fallback failed:", error)
          toast.error("Could not find this location")
          setIsGeocoding(false)
          return
        } finally {
          setIsGeocoding(false)
        }
      } else {
        lat = place.geometry.location.lat()
        lng = place.geometry.location.lng()
        
        if (place.address_components) {
          const city = place.address_components.find(c => c.types.includes("locality"))?.long_name
          const state = place.address_components.find(c => c.types.includes("administrative_area_level_1"))?.long_name
          const country = place.address_components.find(c => c.types.includes("country"))?.long_name
          
          if (city && state) {
            name = `${city}, ${state}`
          } else if (state && country) {
            name = `${state}, ${country}`
          }
        }
      }

      setMarkerPos({ lat, lng })
      syncInputValue(name)
      mapRef.current?.panTo({ lat, lng })
      mapRef.current?.setZoom(14)
    }
  }

  const handleMapClick = async (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return
    const lat = e.latLng.lat()
    const lng = e.latLng.lng()
    setMarkerPos({ lat, lng })

    // Reverse geocoding to get name
    setIsGeocoding(true)
    try {
      const geocoder = new google.maps.Geocoder()
      const response = await geocoder.geocode({ location: { lat, lng } })
      if (response.results[0]) {
        let name = response.results[0].formatted_address
        const addressComponents = response.results[0].address_components

        const city = addressComponents.find(c => c.types.includes("locality"))?.long_name
        const state = addressComponents.find(c => c.types.includes("administrative_area_level_1"))?.long_name
        const country = addressComponents.find(c => c.types.includes("country"))?.long_name

        if (city && state) {
          name = `${city}, ${state}`
        } else if (state && country) {
          name = `${state}, ${country}`
        }

        syncInputValue(name)
      } else {
        syncInputValue(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`)
      }
    } catch (error) {
      console.error("Geocoding failed:", error)
      syncInputValue(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`)
    } finally {
      setIsGeocoding(false)
    }
  }

  const handleConfirm = () => {
    if (markerPos) {
      onLocationSelect({
        name: locationName,
        lat: markerPos.lat,
        lng: markerPos.lng,
      })
      onOpenChange(false)
    } else {
      toast.error("Please select a location on the map")
    }
  }

  if (loadError) return <div>Error loading maps</div>
  if (!isLoaded) return <div>Loading Maps...</div>

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-emerald-900/50 bg-emerald-950/95 text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">Select Location</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex flex-col gap-2 relative">
            <Autocomplete 
              onLoad={onLoadAutocomplete} 
              onPlaceChanged={onPlaceChanged}
              fields={["address_components", "geometry", "name", "formatted_address"]}
            >
              <Input
                id="location-search"
                defaultValue={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Search location..."
                className="w-full border-emerald-800/60 bg-white text-zinc-900 placeholder:text-zinc-500"
              />
            </Autocomplete>
          </div>
          <div className="rounded-lg overflow-hidden border border-emerald-800/60">
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={markerPos || defaultCenter}
              zoom={markerPos ? 12 : 4}
              onClick={handleMapClick}
              onLoad={onLoad}
              onUnmount={onUnmount}
              options={{
                streetViewControl: false,
                mapTypeControl: false,
                colorScheme: "LIGHT", // Force light mode
                styles: [], // Clear any custom styles
              }}
            >
              {markerPos && <Marker position={markerPos} />}
            </GoogleMap>
          </div>
          <p className="text-sm text-zinc-400">
            {isGeocoding ? "Finding location details..." : "Search above or click anywhere on the map to place a pin."}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="bg-transparent border-emerald-800 text-white hover:bg-emerald-800/40">
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!markerPos} className="bg-emerald-600 text-white hover:bg-emerald-500">
            Confirm Location
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
