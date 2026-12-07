import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button, Input } from "../../../shared/components";
import { loadGoogleMaps } from "../../../shared/utils/googleMaps";

type Position = google.maps.LatLngLiteral;

export interface ZoneLocationAddress {
  location: string;
  pincode: string;
}

interface ZoneLocationPickerProps {
  position: Position | null;
  disabled: boolean;
  getManualEditVersion: () => number;
  onPositionChange: (position: Position) => void;
  onAddressChange: (address: ZoneLocationAddress) => void;
}

const defaultCenter: Position = { lat: 13.1, lng: 74.8 };

export default function ZoneLocationPicker({
  position,
  disabled,
  getManualEditVersion,
  onPositionChange,
  onAddressChange,
}: ZoneLocationPickerProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const lookup = useRef({ version: 0 });
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [mapError, setMapError] = useState("");
  const [status, setStatus] = useState("");

  async function geocode(request: google.maps.GeocoderRequest, fromSearch: boolean) {
    const version = ++lookup.current.version;
    const manualEditVersion = getManualEditVersion();
    setStatus(fromSearch ? "Searching for location…" : "Looking up address…");

    function isCurrent() {
      return version === lookup.current.version;
    }

    try {
      const { Geocoder } = await google.maps.importLibrary(
        "geocoding",
      ) as google.maps.GeocodingLibrary;
      if (!isCurrent() || manualEditVersion !== getManualEditVersion()) return;

      const { results } = await new Geocoder().geocode(request);
      if (!isCurrent() || manualEditVersion !== getManualEditVersion()) return;

      const result = results[0];
      if (!result) throw new Error("No geocoding results");

      if (fromSearch) {
        const match = result.geometry.location.toJSON();
        onPositionChange(match);
        mapRef.current?.panTo(match);
        mapRef.current?.setZoom(15);
      }

      const addressResults = fromSearch ? [result] : results;
      const pincode = addressResults
        .flatMap((match) => match.address_components)
        .find((part) =>
          part.types.includes("postal_code") && /^[0-9]{6}$/.test(part.long_name),
        )?.long_name ?? "";
      const location = result.formatted_address.slice(0, 250);

      onAddressChange({ location, pincode });
      setStatus(
        pincode
          ? ""
          : "Google Maps did not return a six-digit pincode. Enter it below.",
      );
    } catch {
      if (isCurrent() && manualEditVersion === getManualEditVersion()) {
        setStatus(
          fromSearch
            ? "Unable to find this address. Try a more specific search or use the map."
            : "Address lookup failed. Enter the location and pincode below.",
        );
      }
    } finally {
      if (isCurrent() && manualEditVersion !== getManualEditVersion()) {
        setStatus("");
      }
    }
  }

  const handleMapClick = useEffectEvent((event: google.maps.MapMouseEvent) => {
    if (disabled || !event.latLng) return;

    const selected = event.latLng.toJSON();
    onPositionChange(selected);
    void geocode({ location: selected }, false);
  });

  const getInitialPosition = useEffectEvent(() => position);

  useEffect(() => {
    const activeLookup = lookup.current;
    let cancelled = false;
    let clickListener: google.maps.MapsEventListener | undefined;

    async function initialize() {
      try {
        const { maps, markers } = await loadGoogleMaps();
        if (cancelled || !canvasRef.current) return;

        const initialPosition = getInitialPosition();
        const map = new maps.Map(canvasRef.current, {
          center: initialPosition ?? defaultCenter,
          zoom: initialPosition ? 15 : 10,
          mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID",
          clickableIcons: false,
          fullscreenControl: false,
          mapTypeControl: false,
          streetViewControl: false,
        });
        const marker = new markers.AdvancedMarkerElement({
          map,
          position: initialPosition,
          title: "Selected zone location",
        });

        mapRef.current = map;
        markerRef.current = marker;
        clickListener = map.addListener("click", (event: google.maps.MapMouseEvent) => {
          handleMapClick(event);
        });
        setReady(true);
      } catch {
        if (!cancelled) {
          setMapError("Google Maps is unavailable. Enter the zone details below.");
        }
      }
    }

    if (import.meta.env.VITE_GOOGLE_MAPS_API_KEY) void initialize();

    return () => {
      cancelled = true;
      activeLookup.version++;
      clickListener?.remove();
      if (markerRef.current) markerRef.current.map = null;
      markerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (markerRef.current) markerRef.current.position = position;
  }, [position]);

  function findAddress() {
    const address = query.trim();
    if (ready && !disabled && address) {
      void geocode({ address, region: "in" }, true);
    }
  }

  if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
    return (
      <p className="form-helper">
        Google Maps is unconfigured. Enter the zone details manually below.
      </p>
    );
  }

  return (
    <section className="enterprise-detail" aria-label="Zone location picker">
      <div className="zone-map-controls">
        <Input
          label="Search for an address"
          type="search"
          value={query}
          disabled={!ready}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              findAddress();
            }
          }}
        />
        <Button variant="secondary" disabled={!ready || !query.trim()} onClick={findAddress}>
          Find address
        </Button>
      </div>
      <p className="form-helper">Click the map to select the zone location.</p>
      <div
        ref={canvasRef}
        className="zone-map-canvas zone-location-picker-canvas"
        aria-label="Map for selecting a zone location"
        hidden={Boolean(mapError)}
      />
      <div className="form-helper" role="status">
        {mapError || status || (!ready ? "Loading Google Maps…" : "")}
      </div>
    </section>
  );
}
