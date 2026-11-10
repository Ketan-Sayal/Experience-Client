import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useAppSelector } from '../../hooks/useRootState';
import { 
  RotateCcw, 
  Play, 
  Pause, 
  Navigation, 
  Layers, 
  Compass, 
  Image as ImageIcon,
  Sparkles,
  Globe,
  CheckCircle2,
  Landmark
} from 'lucide-react';
import { fetchPlaceOnlineIntel, type PlaceIntel } from '../../utils/onlinePlaceService';
import { buildLandmarkModel, type LandmarkBuildResult } from './Landmark3DBuilder';
import { reconstruct3DHologram } from '../../utils/imageTo3D';

interface Experience3DViewerProps {
  placeName?: string;
  experienceTitle?: string;
  imageUrl?: string;
  className?: string;
}

export type ViewMode = 'photorealistic' | 'photoRelief' | 'contours' | 'lidar';

export const Experience3DViewer = ({
  placeName = 'Destination',
  experienceTitle = '',
  imageUrl,
  className = '',
}: Experience3DViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = useAppSelector((state) => state.theme.theme);

  const [placeIntel, setPlaceIntel] = useState<PlaceIntel | null>(null);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('photorealistic');
  const [coordsInfo, setCoordsInfo] = useState({ azimuth: 34, altitude: 22 });

  // Refs for dynamic scene interaction without tearing down WebGL
  const viewModeRef = useRef<ViewMode>(viewMode);
  const isAutoRotatingRef = useRef<boolean>(isAutoRotating);
  const resetActionRef = useRef<() => void>(() => {});

  useEffect(() => {
    viewModeRef.current = viewMode;
    isAutoRotatingRef.current = isAutoRotating;
  }, [viewMode, isAutoRotating]);

  // Fetch online imagery, coordinates, and geographic telemetry for the destination
  useEffect(() => {
    let isCancelled = false;
    fetchPlaceOnlineIntel(placeName, experienceTitle).then((intel) => {
      if (!isCancelled) {
        setPlaceIntel(intel);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [placeName, experienceTitle]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !placeIntel) return;

    let isDisposed = false;

    // 1. Three.js Scene, Perspective Camera, and Renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 2.7, 4.3);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const isDark = theme === 'dark' || document.documentElement.classList.contains('dark');
    const cyanGlow = isDark ? 0x38bdf8 : 0x0284c7;
    const goldGlow = isDark ? 0xf59e0b : 0xd97706;

    // 2. Realistic Environmental Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, isDark ? 1.1 : 1.45);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.8);
    sunLight.position.set(4.5, 8.5, 4);
    scene.add(sunLight);

    const skyFillLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    skyFillLight.position.set(-5, 4, -3);
    scene.add(skyFillLight);

    const landmarkBeaconLight = new THREE.PointLight(goldGlow, 2.5, 6);
    landmarkBeaconLight.position.set(0, 2.2, 0);
    scene.add(landmarkBeaconLight);

    // Master 3D Group
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Initial cinematic 3D perspective angle
    worldGroup.rotation.x = 0.38;
    worldGroup.rotation.y = 0.55;

    // 3. Sci-Fi Holographic Base Platform
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -0.05, 0);
    worldGroup.add(pedestalGroup);

    // Coordinate grid beneath model
    const gridHelper = new THREE.GridHelper(4.0, 16, cyanGlow, isDark ? 0x1e293b : 0xcbd5e1);
    pedestalGroup.add(gridHelper);

    // Outer & Inner Holographic Radar Rings
    const baseRing1 = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.16, 64),
      new THREE.MeshBasicMaterial({ color: cyanGlow, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
    );
    baseRing1.rotation.x = Math.PI / 2;
    pedestalGroup.add(baseRing1);

    const baseRing2 = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 2.44, 64),
      new THREE.MeshBasicMaterial({ color: goldGlow, side: THREE.DoubleSide, transparent: true, opacity: 0.4 })
    );
    baseRing2.rotation.x = Math.PI / 2;
    pedestalGroup.add(baseRing2);

    // 4. Build the Accurate 3D Landmark of this Place (e.g. Open Hand for Chandigarh)
    const landmarkResult: LandmarkBuildResult = buildLandmarkModel(
      placeIntel.landmarkType,
      goldGlow,
      cyanGlow,
      isDark
    );
    worldGroup.add(landmarkResult.group);

    // 5. Build Alternative View Modes:
    // A) Photo-Relief Draped Mesh (Online Photo Mapped over smooth 3D terrain)
    const size = 3.4;
    const segments = 48;
    const reliefGeo = new THREE.PlaneGeometry(size, size, segments, segments);
    reliefGeo.rotateX(-Math.PI / 2);

    const photoReliefMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.65,
      metalness: 0.05,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    const photoReliefMesh = new THREE.Mesh(reliefGeo, photoReliefMat);
    photoReliefMesh.visible = false;
    worldGroup.add(photoReliefMesh);

    // B) Topographic Contour Wireframe
    const contourMat = new THREE.MeshBasicMaterial({
      color: cyanGlow,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const contourMesh = new THREE.Mesh(reliefGeo, contourMat);
    contourMesh.visible = false;
    worldGroup.add(contourMesh);

    // C) LiDAR Point Cloud
    const lidarGeo = reliefGeo.clone();
    const lidarMat = new THREE.PointsMaterial({
      vertexColors: true,
      size: 0.045,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const lidarPoints = new THREE.Points(lidarGeo, lidarMat);
    lidarPoints.visible = false;
    worldGroup.add(lidarPoints);

    // 6. Landmark Beacon Pin (with pulsing star & ring)
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(0, 2.0, 0);
    worldGroup.add(beaconGroup);

    const starGeo = new THREE.SphereGeometry(0.065, 16, 16);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const beaconStar = new THREE.Mesh(starGeo, starMat);
    beaconGroup.add(beaconStar);

    const beaconRingGeo = new THREE.RingGeometry(0.15, 0.19, 32);
    const beaconRingMat = new THREE.MeshBasicMaterial({ color: goldGlow, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    const beaconRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
    beaconRing.rotation.x = Math.PI / 2;
    beaconGroup.add(beaconRing);

    // 7. Load & Reconstruct 3D Holographic Relief from the Online Place Reference Image
    const activePhotoUrl = imageUrl || placeIntel.imageUrl;
    let canvasTexture: THREE.CanvasTexture | null = null;

    reconstruct3DHologram(activePhotoUrl, placeName, placeIntel.biome, segments + 1).then((reconstructed) => {
      if (isDisposed) return;

      const pos = reliefGeo.attributes.position;
      const vertexCount = pos.count;
      const hCount = reconstructed.heights.length;

      for (let i = 0; i < vertexCount; i++) {
        if (i < hCount) {
          pos.setY(i, reconstructed.heights[i]);
        }
      }
      pos.needsUpdate = true;
      reliefGeo.computeVertexNormals();

      // Bake authentic colors from the online photograph directly into vertices
      reliefGeo.setAttribute('color', new THREE.BufferAttribute(reconstructed.colors, 3));
      lidarGeo.setAttribute('color', new THREE.BufferAttribute(reconstructed.colors, 3));
      lidarGeo.setAttribute('position', pos.clone());

      // Assign in-memory Canvas Texture (100% immune to CORS or network blocks)
      canvasTexture = new THREE.CanvasTexture(reconstructed.canvas);
      canvasTexture.colorSpace = THREE.SRGBColorSpace;
      canvasTexture.wrapS = THREE.ClampToEdgeWrapping;
      canvasTexture.wrapT = THREE.ClampToEdgeWrapping;

      photoReliefMat.map = canvasTexture;
      photoReliefMat.needsUpdate = true;
    });

    // 8. Resize Handling
    const updateSize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(container);
    updateSize();

    // 9. Mouse & Touch Drag Controls
    let isDragging = false;
    let prevPointer = { x: 0, y: 0 };
    let velocity = { x: 0, y: 0 };

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const y = 'touches' in e ? e.touches[0].clientY : e.clientY;
      prevPointer = { x, y };
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const y = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const deltaX = x - prevPointer.x;
      const deltaY = y - prevPointer.y;

      velocity = { x: deltaX * 0.007, y: deltaY * 0.005 };

      worldGroup.rotation.y += velocity.x;
      worldGroup.rotation.x = Math.max(0.1, Math.min(1.1, worldGroup.rotation.x + velocity.y));

      prevPointer = { x, y };

      const az = Math.round((((worldGroup.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) * (180 / Math.PI));
      const alt = Math.round((worldGroup.rotation.x * 180) / Math.PI);
      setCoordsInfo({ azimuth: az, altitude: alt });
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('mouseup', onPointerUp);

    container.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // 10. Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Animate Landmark Specific Elements (e.g. Open Hand wind rotation, Lighthouse spotlight beam)
      if (landmarkResult.animatedElements?.openHand) {
        // Wind-vane sway of the Open Hand monument
        landmarkResult.animatedElements.openHand.rotation.y = Math.sin(elapsed * 0.8) * 0.28;
      }
      if (landmarkResult.animatedElements?.spotlightBeam) {
        // 360-degree rotating lighthouse beam
        landmarkResult.animatedElements.spotlightBeam.rotation.y = elapsed * 1.5;
      }
      if (landmarkResult.animatedElements?.clouds) {
        // Cloud drift
        landmarkResult.animatedElements.clouds.rotation.y = elapsed * 0.05;
      }

      // Pulse beacon ring on landmark
      const ringPulse = 1 + 0.3 * Math.sin(elapsed * 4);
      beaconRing.scale.set(ringPulse, ringPulse, 1);

      // Rotate pedestal rings
      baseRing1.rotation.z = elapsed * 0.25;
      baseRing2.rotation.z = -elapsed * 0.15;

      // Dynamic View Mode visibility from refs (Zero re-renders!)
      const currentMode = viewModeRef.current;
      landmarkResult.group.visible = currentMode === 'photorealistic';
      photoReliefMesh.visible = currentMode === 'photoRelief';
      contourMesh.visible = currentMode === 'contours';
      lidarPoints.visible = currentMode === 'lidar';

      // Continuous auto-orbit rotation
      if (!isDragging) {
        if (isAutoRotatingRef.current) {
          worldGroup.rotation.y += 0.007;
          worldGroup.rotation.x = 0.38 + Math.sin(elapsed * 0.4) * 0.06;
        } else {
          velocity.x *= 0.94;
          velocity.y *= 0.94;
          worldGroup.rotation.y += velocity.x;
          worldGroup.rotation.x = Math.max(0.1, Math.min(1.1, worldGroup.rotation.x + velocity.y));
        }

        const az = Math.round((((worldGroup.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) * (180 / Math.PI));
        const alt = Math.round((worldGroup.rotation.x * 180) / Math.PI);
        setCoordsInfo({ azimuth: az, altitude: alt });
      }

      renderer.render(scene, camera);
    };

    animate();

    resetActionRef.current = () => {
      worldGroup.rotation.set(0.38, 0.55, 0);
      velocity = { x: 0, y: 0 };
    };

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();

      container.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);

      container.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      gridHelper.dispose();
      baseRing1.geometry.dispose();
      baseRing2.geometry.dispose();
      reliefGeo.dispose();
      lidarGeo.dispose();
      starGeo.dispose();
      beaconRingGeo.dispose();

      if (canvasTexture) {
        canvasTexture.dispose();
      }

      photoReliefMat.dispose();
      contourMat.dispose();
      lidarMat.dispose();
      starMat.dispose();
      beaconRingMat.dispose();

      renderer.dispose();
    };
  }, [theme, placeIntel, imageUrl, placeName]);

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden bg-gradient-to-b from-slate-950 via-[#0B132B] to-slate-950 p-4 text-white shadow-2xl border border-cyan-500/30 flex flex-col items-center select-none ${className}`}
    >
      {/* Top HUD Status Bar */}
      <div className="w-full flex items-center justify-between pb-2.5 border-b border-cyan-500/20 z-10 text-xs">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping absolute" />
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
          </div>
          <span className="font-mono text-[11px] font-bold text-cyan-400 tracking-wider uppercase flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            {placeIntel?.officialTitle || `${placeName} • 3D Model`}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          {placeIntel?.source === 'wikipedia' ? (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
              <Globe className="w-3 h-3" />
              Wikipedia Verified
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
              <CheckCircle2 className="w-3 h-3" />
              GIS Satellite Recon
            </span>
          )}

          <div className="flex items-center gap-1.5 text-cyan-200 bg-cyan-950/60 px-2.5 py-1 rounded-lg border border-cyan-500/30">
            <Navigation className="w-3.5 h-3.5 text-amber-400" />
            <span className="truncate max-w-[150px]">
              {placeIntel ? `${placeIntel.elevation} • ${placeIntel.coordinates}` : 'Calculating...'}
            </span>
          </div>
        </div>
      </div>

      {/* 3D Canvas Area */}
      <div className="w-full relative flex items-center justify-center my-1">
        <div
          ref={containerRef}
          className="w-full h-64 sm:h-76 cursor-grab active:cursor-grabbing flex items-center justify-center relative"
          style={{ touchAction: 'none' }}
        />
      </div>

      {/* Bottom Controls & Mode Selectors */}
      <div className="w-full pt-2.5 border-t border-cyan-500/20 z-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        
        {/* Orientation Telemetry */}
        <div className="flex items-center gap-3 font-mono text-[11px] text-cyan-300/80">
          <div className="flex items-center gap-1">
            <span className="text-gray-500">AZ:</span>
            <span className="text-cyan-400 font-bold">{coordsInfo.azimuth}°</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-gray-500">ALT:</span>
            <span className="text-amber-400 font-bold">{coordsInfo.altitude}°</span>
          </div>
          <span className="text-[10px] text-gray-500 hidden sm:inline">• Drag 3D Model</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center sm:justify-end">
          
          {/* Photorealistic 3D Landmark */}
          <button
            onClick={() => setViewMode('photorealistic')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all active:scale-95 ${
              viewMode === 'photorealistic'
                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-md shadow-amber-500/20'
                : 'bg-white/10 hover:bg-white/20 text-cyan-200 border-cyan-500/30'
            }`}
            title="3D Iconic Landmark Model"
          >
            <Landmark className="w-3 h-3" />
            <span>3D Landmark</span>
          </button>

          {/* Photo Draped 3D Relief */}
          <button
            onClick={() => setViewMode('photoRelief')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all active:scale-95 ${
              viewMode === 'photoRelief'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-md shadow-cyan-500/20'
                : 'bg-white/10 hover:bg-white/20 text-cyan-200 border-cyan-500/30'
            }`}
            title="Satellite Photo Relief"
          >
            <ImageIcon className="w-3 h-3" />
            <span>Photo Relief</span>
          </button>

          {/* Contour Wireframe */}
          <button
            onClick={() => setViewMode('contours')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all active:scale-95 ${
              viewMode === 'contours'
                ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold shadow-md shadow-sky-500/20'
                : 'bg-white/10 hover:bg-white/20 text-cyan-200 border-cyan-500/30'
            }`}
            title="Elevation Contours"
          >
            <Layers className="w-3 h-3" />
            <span>Contours</span>
          </button>

          {/* LiDAR Point Cloud */}
          <button
            onClick={() => setViewMode('lidar')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all active:scale-95 ${
              viewMode === 'lidar'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-md shadow-emerald-500/20'
                : 'bg-white/10 hover:bg-white/20 text-cyan-200 border-cyan-500/30'
            }`}
            title="Holographic LiDAR"
          >
            <Sparkles className="w-3 h-3" />
            <span>LiDAR</span>
          </button>

          {/* Pause / Auto-Spin Toggle */}
          <button
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-cyan-200 border border-cyan-500/30 transition-all active:scale-95 text-[11px] font-semibold"
            title={isAutoRotating ? 'Pause orbit' : 'Start auto-orbit'}
          >
            {isAutoRotating ? <Pause className="w-3 h-3 text-amber-400" /> : <Play className="w-3 h-3 text-cyan-400" />}
          </button>

          {/* Reset Perspective */}
          <button
            onClick={() => {
              resetActionRef.current();
              setIsAutoRotating(true);
            }}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition-all active:scale-95 text-[11px] font-semibold"
            title="Reset perspective"
          >
            <RotateCcw className="w-3 h-3 text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
