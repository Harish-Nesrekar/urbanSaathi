"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LeafletMouseEvent } from "leaflet";

type Props = {
  latitude: number | null;
  longitude: number | null;
  onLocationSelect: (
    latitude: number,
    longitude: number,
    accuracy?: number | null
  ) => void;
  onPlaceSelect?: (address: string) => void;
};

type Place = {
  lat: number;
  lng: number;
  display_name: string;
  place_id: string;
};

const DEFAULT_CENTER: [number, number] = [15.8497, 74.4977]; // Belagavi
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
  );
}

function MapController({ position }: { position: [number, number] | null }) {
  const map = useMap();

  useEffect(() => {
    if (position) map.flyTo(position, 17, { duration: 0.5 });
  }, [map, position]);

  return null;
}

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(event: LeafletMouseEvent) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export default function LocationPicker({
  latitude,
  longitude,
  onLocationSelect,
  onPlaceSelect,
}: Props) {
  // Compute the incoming position BEFORE using it to initialize React state.
  const incomingPosition: [number, number] | null =
    latitude != null && longitude != null && isValidCoordinate(latitude, longitude)
      ? [latitude, longitude]
      : null;

  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [selectedPlace, setSelectedPlace] = useState("");
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [mapPosition, setMapPosition] = useState<[number, number] | null>(incomingPosition);

  const searchAbort = useRef<AbortController | null>(null);
  const lastSearchAt = useRef(0);
  const locationRequestId = useRef(0);
  const mounted = useRef(true);

  // Sync only when the parent actually changes the coordinate props.
  useEffect(() => {
    setMapPosition(incomingPosition);
  }, [latitude, longitude]); // intentionally use primitive props, not a new array each render

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      searchAbort.current?.abort();
      locationRequestId.current += 1;
    };
  }, []);

  const applyLocation = useCallback((
    lat: number,
    lng: number,
    label: string,
    reportedAccuracy: number | null = null
  ) => {
    if (!isValidCoordinate(lat, lng)) {
      setError("The selected location returned invalid coordinates. Please try again.");
      return;
    }
    setMapPosition([lat, lng]);
    setSelectedPlace(label);
    setAccuracy(reportedAccuracy);
    setError("");
    onLocationSelect(lat, lng, reportedAccuracy);
    if (label && label !== "Custom map pin" && label !== "Your device's current location") {
      onPlaceSelect?.(label);
    }
  }, [onLocationSelect, onPlaceSelect]);

  const searchPlaces = useCallback(async () => {
    const searchText = query.trim();
    if (searchText.length < 3) {
      setError("Enter at least 3 characters to search.");
      return;
    }

    // Respect the public Nominatim service's one-request-per-second guidance.
    const wait = 1100 - (Date.now() - lastSearchAt.current);
    if (wait > 0) {
      setError("Please wait a moment before searching again.");
      return;
    }

    searchAbort.current?.abort();
    const controller = new AbortController();
    searchAbort.current = controller;
    lastSearchAt.current = Date.now();
    setSearching(true);
    setError("");
    setPlaces([]);

    try {
      const params = new URLSearchParams({
        q: `${searchText}, Belagavi, Karnataka, India`,
        format: "jsonv2",
        addressdetails: "1",
        limit: "5",
        countrycodes: "in",
      });
      const response = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
        method: "GET",
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`Search service returned ${response.status}.`);

      const data = (await response.json()) as Array<{
        place_id: number | string;
        lat: string;
        lon: string;
        display_name: string;
      }>;
      const results = data
        .map((item) => ({
          lat: Number(item.lat),
          lng: Number(item.lon),
          display_name: item.display_name,
          place_id: String(item.place_id),
        }))
        .filter((item) => isValidCoordinate(item.lat, item.lng));

      if (!results.length) {
        setError("No matching place found. Try a nearby landmark, road, area, or PIN code.");
        return;
      }

      setPlaces(results);
      // Automatically select the best result so the pin moves immediately.
      const first = results[0];
      applyLocation(first.lat, first.lng, first.display_name, null);
      setQuery(first.display_name);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      console.error("Location search failed:", err);
      setError("Location search is temporarily unavailable. Please try again or select a point on the map.");
    } finally {
      if (searchAbort.current === controller && mounted.current) setSearching(false);
    }
  }, [query, applyLocation]);

  function choosePlace(place: Place) {
    applyLocation(place.lat, place.lng, place.display_name, null);
    setQuery(place.display_name);
    setPlaces([]);
  }

  function selectMapPoint(lat: number, lng: number) {
    applyLocation(lat, lng, "Custom map pin", null);
    setPlaces([]);
  }

  function useCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Your browser does not support location detection.");
      return;
    }
    if (!window.isSecureContext && window.location.hostname !== "localhost") {
      setError("Location access requires HTTPS or localhost.");
      return;
    }

    const requestId = ++locationRequestId.current;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (result) => {
        if (!mounted.current || requestId !== locationRequestId.current) return;
        const { latitude: lat, longitude: lng, accuracy: reportedAccuracy } = result.coords;
        applyLocation(lat, lng, "Your device's current location", reportedAccuracy);
        setQuery("Your device's current location");
        setPlaces([]);
        setLocating(false);
        if (reportedAccuracy > 100) {
          setError(`Your device reports an accuracy of about ${Math.round(reportedAccuracy)} metres. You can adjust the pin manually.`);
        }
      },
      (geoError) => {
        if (!mounted.current || requestId !== locationRequestId.current) return;
        setLocating(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError("Location permission was denied. Allow location access in your browser settings.");
        } else if (geoError.code === geoError.TIMEOUT) {
          setError("Getting your location timed out. Try again or search for the address.");
        } else {
          setError("Unable to detect your location. Search for a place or select it on the map.");
        }
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
  }

  function removeLocation() {
    setMapPosition(null);
    setSelectedPlace("");
    setAccuracy(null);
    setQuery("");
    setPlaces([]);
    setError("");
    // Keep the existing callback contract. Parent should treat invalid coordinates as cleared.
    onLocationSelect(Number.NaN, Number.NaN, null);
    onPlaceSelect?.("");
  }

  return (
    <section className="rounded-3xl border border-[#E2EAF3] bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-[#142B4A]">Find a complaint location</h3>
          <p className="mt-1 text-sm text-[#53657B]">Search for a road, landmark, area, or address in Belagavi.</p>
        </div>
        <button type="button" onClick={useCurrentLocation} disabled={locating}
          className="rounded-xl border border-[#D7E3F0] bg-white px-4 py-3 text-sm font-semibold text-[#245B91] hover:bg-[#F3F6FA] disabled:cursor-not-allowed disabled:opacity-60">
          {locating ? "Finding location…" : "◎ Use my location"}
        </button>
      </div>

      {/* Use a div instead of a nested form. This component may be rendered
          inside the complaint form; a nested form can cause accidental submits
          and a full-page refresh when the search button is clicked. */}
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void searchPlaces();
            }
          }}
          placeholder="e.g. Ramtirth Nagar Main Road"
          aria-label="Search for a place"
          maxLength={200}
          className="min-w-0 flex-1 rounded-xl border border-[#D7E3F0] bg-white px-4 py-3 text-sm text-[#263B53] outline-none focus:border-[#245B91] focus:ring-4 focus:ring-[#E6EDF5]"
        />
        <button
          type="button"
          onClick={() => void searchPlaces()}
          disabled={searching}
          className="rounded-xl bg-[#245B91] px-5 py-3 text-sm font-semibold text-white hover:bg-[#142B4A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {searching ? "Searching…" : "Search place"}
        </button>
      </div>

      {places.length > 0 && (
        <div className="mt-3 overflow-hidden rounded-xl border border-[#D7E3F0] bg-white">
          {places.map((place) => (
            <button type="button" key={place.place_id} onClick={() => choosePlace(place)}
              className="block w-full border-b border-[#EAF0F6] px-4 py-3 text-left last:border-b-0 hover:bg-[#F3F6FA]">
              <span className="block text-sm font-semibold text-[#142B4A]">{place.display_name.split(",")[0]}</span>
              <span className="mt-1 block text-xs leading-5 text-[#53657B]">{place.display_name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-2xl border border-[#D7E3F0] bg-[#F3F6FA]">
        <MapContainer center={mapPosition ?? DEFAULT_CENTER} zoom={mapPosition ? 17 : 13}
          scrollWheelZoom className="h-[300px] w-full sm:h-[400px]">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapController position={mapPosition} />
          <MapClickHandler onSelect={selectMapPoint} />
          {mapPosition && <CircleMarker center={mapPosition} radius={10}
            pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#245B91", fillOpacity: 1 }} />}
        </MapContainer>
      </div>

      <p className="mt-3 text-xs leading-5 text-[#53657B]">Search places to move the pin automatically, choose another result, or click the map to set the exact complaint location.</p>
      <p className="mt-1 text-xs text-[#718096]">Map data © OpenStreetMap contributors.</p>

      {error && <div role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800">{error}</div>}

      {mapPosition && (
        <div className="mt-4 rounded-2xl border border-[#D7E3F0] bg-gradient-to-br from-white to-[#F3F6FA] p-4">
          <p className="text-sm font-semibold text-[#245B91]">✓ {selectedPlace || "Location selected"}</p>
          <p className="mt-2 break-words text-xs leading-5 text-[#53657B]">{selectedPlace || "Selected map location"}</p>
          <p className="mt-2 break-all font-mono text-xs text-[#263B53]">{mapPosition[0].toFixed(6)}, {mapPosition[1].toFixed(6)}</p>
          {accuracy !== null && <p className="mt-2 text-xs text-[#53657B]">Device-reported accuracy: approximately {Math.round(accuracy)} metres.</p>}
          <button type="button" onClick={removeLocation} className="mt-3 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">Remove location</button>
        </div>
      )}
    </section>
  );
}
