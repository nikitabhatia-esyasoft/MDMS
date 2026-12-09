import { useCallback, useEffect, useRef, useState } from "react";

import {
  Button,
  EmptyState,
  Input,
  Skeleton,
} from "../../../shared/components";

import { useAlertRefresh } from "../../../shared/hooks/useAlertRefresh";

import { useFetch } from "../../../shared/hooks/useFetch";

import { formatMonth, formatUnits } from "../../../shared/utils/format";

import { loadGoogleMaps } from "../../../shared/utils/googleMaps";

import { getZoneMap } from "../services/zoneMapService";

import type { ZoneMapPoint, ZoneMapResult } from "../services/zoneMapService";

function currentMonth() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 7);
}

function createInfoContent(zone: ZoneMapPoint, month: string) {
  const container = document.createElement("div");

  container.className = "zone-map-popup";

  const title = document.createElement("h3");

  title.textContent = zone.zoneName;

  container.appendChild(title);

  const rows = [
    ["Location", zone.location],

    ["Status", zone.isActive ? "Active" : "Deactivated"],

    ["Total users", String(zone.userCount)],

    ["Active users", String(zone.activeUserCount)],

    [
      formatMonth(month),
      zone.monthlyConsumption === null
        ? "No readings"
        : formatUnits(zone.monthlyConsumption),
    ],

    ["Critical alerts", String(zone.criticalAlerts)],
  ];

  rows.forEach(([label, value]) => {
    const row = document.createElement("p");

    const heading = document.createElement("strong");

    heading.textContent = `${label}: `;

    row.appendChild(heading);

    row.appendChild(document.createTextNode(value));

    container.appendChild(row);
  });

  return container;
}

function MapCanvas({ data }: { data: ZoneMapResult }) {
  const mapRef = useRef<HTMLDivElement>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const cleanups: Array<() => void> = [];

    async function initialize() {
      try {
        const { maps, markers } = await loadGoogleMaps();

        if (cancelled || !mapRef.current) {
          return;
        }

        const map = new maps.Map(mapRef.current, {
          center: {
            lat: 13.1,
            lng: 74.8,
          },

          zoom: 10,

          mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID",

          streetViewControl: false,

          mapTypeControl: false,

          fullscreenControl: true,
        });

        const infoWindow = new maps.InfoWindow();

        const bounds = new google.maps.LatLngBounds();

        let pinnedZoneId: string | null = null;

        const closeListener = infoWindow.addListener("closeclick", () => {
          pinnedZoneId = null;
        });

        const mapClickListener = map.addListener("click", () => {
          pinnedZoneId = null;
          infoWindow.close();
        });

        cleanups.push(() => {
          closeListener.remove();
          mapClickListener.remove();
          infoWindow.close();
        });

        for (const zone of data.zones) {
          const position = {
            lat: zone.latitude,
            lng: zone.longitude,
          };

          const pin = new markers.PinElement({
            background: "#ea4335",
            borderColor: "#b3261e",
            glyphColor: "#ffffff",
            scale: 1.1,
          });

          const marker = new markers.AdvancedMarkerElement({
            map,
            position,
            title: zone.zoneName,
            content: pin.element,
            gmpClickable: true,
          });

          bounds.extend(position);

          function showInfo() {
            infoWindow.setContent(createInfoContent(zone, data.month));

            infoWindow.open({
              map,
              anchor: marker,
              shouldFocus: false,
            });
          }

          function handleMouseEnter() {
            if (pinnedZoneId === null) {
              showInfo();
            }
          }

          function handleMouseLeave() {
            if (pinnedZoneId === null) {
              infoWindow.close();
            }
          }

          const clickListener = marker.addListener("click", () => {
            pinnedZoneId = zone.zoneId;

            showInfo();
          });

          pin.element.addEventListener("mouseenter", handleMouseEnter);

          pin.element.addEventListener("mouseleave", handleMouseLeave);

          cleanups.push(() => {
            clickListener.remove();

            pin.element.removeEventListener("mouseenter", handleMouseEnter);

            pin.element.removeEventListener("mouseleave", handleMouseLeave);

            marker.map = null;
          });
        }

        if (data.zones.length === 1) {
          const zone = data.zones[0];

          map.setCenter({
            lat: zone.latitude,
            lng: zone.longitude,
          });

          map.setZoom(12);
        } else if (data.zones.length > 1) {
          map.fitBounds(bounds, 60);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load Google Maps.",
          );
        }
      }
    }

    void initialize();

    return () => {
      cancelled = true;

      cleanups.forEach((cleanup) => cleanup());
    };
  }, [data]);

  return (
    <>
      {error && (
        <EmptyState title="Google Maps unavailable" description={error} />
      )}

      <div
        ref={mapRef}
        className="zone-map-canvas"
        style={{
          display: error ? "none" : undefined,
        }}
      />
    </>
  );
}

export default function ZoneMap() {
  const [month, setMonth] = useState(currentMonth);

  const fetcher = useCallback(
    (signal: AbortSignal) => getZoneMap(month, signal),
    [month],
  );

  const query = useFetch(fetcher);

  useAlertRefresh(query.refresh, !query.loading, 30000);

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const criticalZones =
    query.data?.zones.filter((zone) => zone.criticalAlerts > 0) ?? [];

  const criticalAlertCount = criticalZones.reduce(
    (total, zone) => total + zone.criticalAlerts,
    0,
  );

  return (
    <section className="enterprise-panel">
      <div className="enterprise-heading">
        <div>
          <h2>Geographical zone overview</h2>

          <p className="zone-map-subtitle">
            Hover or click a marker to view zone statistics.
          </p>
        </div>

        <div className="zone-map-controls">
          <Input
            label="Consumption month"
            type="month"
            value={month}
            max={currentMonth()}
            onChange={(event) => {
              if (event.target.value) {
                setMonth(event.target.value);
              }
            }}
          />

          <Button
            variant="secondary"
            onClick={query.refresh}
            disabled={query.loading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {criticalAlertCount > 0 && (
        <div className="critical-zone-summary" role="status">
          <strong>{criticalAlertCount} unresolved critical alerts</strong>

          <span>Across {criticalZones.length} affected zones</span>

          <div className="critical-zone-list">
            {criticalZones.map((zone) => (
              <span key={zone.zoneId}>
                {zone.zoneName}: {zone.criticalAlerts}
              </span>
            ))}
          </div>
        </div>
      )}

      {!apiKey ? (
        <EmptyState
          title="Google Maps API key required"
          description="Configure VITE_GOOGLE_MAPS_API_KEY in your .env file and restart Vite."
        />
      ) : query.loading ? (
        <Skeleton height={420} />
      ) : query.error ? (
        <EmptyState
          title="Unable to load zone statistics"
          description={query.error}
          action={<Button onClick={query.refresh}>Retry</Button>}
        />
      ) : !query.data?.zones.length ? (
        <EmptyState title="No zones available" />
      ) : (
        <MapCanvas key={query.data.month} data={query.data} />
      )}

      <p className="zone-map-subtitle">
        User counts and unresolved critical alerts represent the current status.
        Consumption represents the selected month.
      </p>
    </section>
  );
}
