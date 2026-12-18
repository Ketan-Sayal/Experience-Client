import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Minus, LocateFixed, ExternalLink } from "lucide-react";

export interface MapMarker {
  id: string;
  lat: number;
  lon: number;
  label: string;
  sublabel?: string;
  type: "primary" | "attraction" | "dining" | "facility";
  href?: string;
  onClick?: () => void;
}

interface InteractiveMapProps {
  centerLat: number;
  centerLon: number;
  initialZoom?: number;
  markers: MapMarker[];
  heightClassName?: string;
  onMarkerSelect?: (marker: MapMarker) => void;
}

const TILE_SIZE = 256;

function latLonToWorldPixel(lat: number, lon: number, zoom: number): { x: number; y: number } {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const x = ((lon + 180) / 360) * scale;
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function markerColor(type: MapMarker["type"]): string {
  switch (type) {
    case "primary":
      return "bg-amber-500 border-white text-slate-950 ring-4 ring-amber-500/30";
    case "attraction":
      return "bg-sky-500 border-white text-white";
    case "dining":
      return "bg-emerald-500 border-white text-white";
    case "facility":
      return "bg-purple-500 border-white text-white";
  }
}

/**
 * Interactive OpenStreetMap slippy-tile map with real Web Mercator projection,
 * drag panning, zoom controls, clickable markers, and OpenStreetMap attribution.
 */
const InteractiveMap = ({
  centerLat,
  centerLon,
  initialZoom = 14,
  markers,
  heightClassName = "h-72 sm:h-80",
  onMarkerSelect,
}: InteractiveMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, height: 320 });
  const [zoom, setZoom] = useState(initialZoom);
  const [viewCenter, setViewCenter] = useState({ lat: centerLat, lon: centerLon });
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [prevCenterKey, setPrevCenterKey] = useState(`${centerLat},${centerLon},${initialZoom}`);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; worldX: number; worldY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    worldX: 0,
    worldY: 0,
  });

  const currentCenterKey = `${centerLat},${centerLon},${initialZoom}`;
  if (prevCenterKey !== currentCenterKey) {
    setPrevCenterKey(currentCenterKey);
    setViewCenter({ lat: centerLat, lon: centerLon });
    setZoom(initialZoom);
    setSelectedMarker(null);
  }

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      setSize({
        width: el.clientWidth || 640,
        height: el.clientHeight || 320,
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const centerPx = useMemo(
    () => latLonToWorldPixel(viewCenter.lat, viewCenter.lon, zoom),
    [viewCenter.lat, viewCenter.lon, zoom]
  );

  const tiles = useMemo(() => {
    const maxTile = Math.pow(2, zoom);
    const halfW = size.width / 2;
    const halfH = size.height / 2;
    const minTileX = Math.floor((centerPx.x - halfW) / TILE_SIZE);
    const maxTileX = Math.floor((centerPx.x + halfW) / TILE_SIZE);
    const minTileY = Math.max(0, Math.floor((centerPx.y - halfH) / TILE_SIZE));
    const maxTileY = Math.min(maxTile - 1, Math.floor((centerPx.y + halfH) / TILE_SIZE));

    const list: Array<{ key: string; url: string; left: number; top: number }> = [];
    for (let tx = minTileX; tx <= maxTileX; tx++) {
      for (let ty = minTileY; ty <= maxTileY; ty++) {
        const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
        const left = tx * TILE_SIZE - centerPx.x + halfW;
        const top = ty * TILE_SIZE - centerPx.y + halfH;
        list.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
          left,
          top,
        });
      }
    }
    return list;
  }, [centerPx.x, centerPx.y, size.width, size.height, zoom]);

  const worldPixelToLatLon = (wx: number, wy: number, z: number) => {
    const scale = TILE_SIZE * Math.pow(2, z);
    const lon = (wx / scale) * 360 - 180;
    const n = Math.PI - (2 * Math.PI * wy) / scale;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return {
      lat: Math.max(-85, Math.min(85, lat)),
      lon: ((lon + 540) % 360) - 180,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button,a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      worldX: centerPx.x,
      worldY: centerPx.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const next = worldPixelToLatLon(
      dragRef.current.worldX - dx,
      dragRef.current.worldY - dy,
      zoom
    );
    setViewCenter(next);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full ${heightClassName} rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-slate-100 dark:bg-slate-900 select-none cursor-grab active:cursor-grabbing`}
      style={{ touchAction: "none" }}
    >
      {/* OpenStreetMap Slippy Tiles */}
      <div className="absolute inset-0 pointer-events-none">
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.url}
            alt=""
            draggable={false}
            className="absolute w-[256px] h-[256px] max-w-none dark:brightness-90 dark:contrast-110"
            style={{ left: `${t.left}px`, top: `${t.top}px` }}
          />
        ))}
      </div>

      {/* Real Coordinate Markers */}
      {markers.map((marker) => {
        const px = latLonToWorldPixel(marker.lat, marker.lon, zoom);
        const left = px.x - centerPx.x + size.width / 2;
        const top = px.y - centerPx.y + size.height / 2;
        if (left < -40 || left > size.width + 40 || top < -40 || top > size.height + 40) {
          return null;
        }
        const isPrimary = marker.type === "primary";
        return (
          <button
            key={marker.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedMarker(marker);
              onMarkerSelect?.(marker);
              marker.onClick?.();
            }}
            style={{ left: `${left}px`, top: `${top}px` }}
            title={marker.label}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center rounded-full border-2 shadow-lg transition-transform hover:scale-125 ${
              isPrimary ? "w-7 h-7 z-20" : "w-4 h-4"
            } ${markerColor(marker.type)}`}
          >
            {isPrimary && <span className="w-2 h-2 rounded-full bg-slate-950" />}
          </button>
        );
      })}

      {/* Selected Marker Info Card */}
      {selectedMarker && (
        <div className="absolute left-3 bottom-9 z-30 max-w-[260px] rounded-xl bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-gray-200 dark:border-gray-700 p-3 shadow-xl text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-bold text-gray-950 dark:text-white truncate">
                {selectedMarker.label}
              </p>
              {selectedMarker.sublabel && (
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                  {selectedMarker.sublabel}
                </p>
              )}
              <p className="text-[10px] font-mono text-gray-400 mt-1">
                {selectedMarker.lat.toFixed(4)}°, {selectedMarker.lon.toFixed(4)}°
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedMarker(null)}
              className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-bold"
            >
              ×
            </button>
          </div>
          {selectedMarker.href && (
            <a
              href={selectedMarker.href}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline"
            >
              <span>View source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      {/* Map Controls */}
      <div className="absolute right-2.5 top-2.5 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(18, z + 1))}
          className="w-8 h-8 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:border-amber-400 shadow-sm"
          title="Zoom in"
          aria-label="Zoom in map"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(2, z - 1))}
          className="w-8 h-8 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:border-amber-400 shadow-sm"
          title="Zoom out"
          aria-label="Zoom out map"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setViewCenter({ lat: centerLat, lon: centerLon });
            setZoom(initialZoom);
          }}
          className="w-8 h-8 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-amber-600 dark:text-amber-400 hover:border-amber-400 shadow-sm"
          title="Recenter map"
          aria-label="Recenter map"
        >
          <LocateFixed className="w-4 h-4" />
        </button>
      </div>

      {/* OSM Attribution */}
      <div className="absolute right-2 bottom-1.5 z-20 px-2 py-0.5 rounded bg-white/85 dark:bg-gray-900/85 text-[10px] text-gray-600 dark:text-gray-400">
        ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          OpenStreetMap
        </a>{" "}
        contributors
      </div>
    </div>
  );
};

export default InteractiveMap;
