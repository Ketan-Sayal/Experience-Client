import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useAppSelector } from "../../hooks/useRootState";
import { disposeObject3D, isWebGLAvailable, prefersReducedMotion } from "./webglUtils";
import { Box, Pause, Play, RotateCcw, Ticket, ZoomIn, ZoomOut, AlertCircle } from "lucide-react";

interface BookingPassParams {
  title: string;
  place: string;
  price: number;
  dateText: string;
  timeText: string;
  category: string;
  isDark: boolean;
}

function buildBookingPassMesh(params: BookingPassParams): THREE.Group {
  const group = new THREE.Group();
  const { title, place, price, dateText, timeText, category, isDark } = params;

  const standMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x475569 : 0x94a3b8,
    metalness: 0.8,
    roughness: 0.25,
  });
  const cradleBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.5), standMat);
  cradleBase.position.set(0, -0.68, 0);
  group.add(cradleBase);

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;

  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 600);
  bgGrad.addColorStop(0, "#0f172a");
  bgGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 600);

  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 0, 1024, 18);

  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.setLineDash([12, 10]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(720, 40);
  ctx.lineTo(720, 560);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("BOOKIT • EXPERIENCE PASS", 56, 86);

  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  ctx.fillRect(56, 114, 190, 40);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText((category || "EXPERIENCE").toUpperCase().slice(0, 14), 72, 141);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 40px sans-serif";
  ctx.fillText((title || "Booked Experience").slice(0, 26), 56, 224);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "28px sans-serif";
  ctx.fillText((place || "Verified Location").slice(0, 34), 56, 276);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("SCHEDULED DATE", 56, 390);
  ctx.fillText("TIME SLOT", 360, 390);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(dateText, 56, 434);
  ctx.fillText(timeText, 360, 434);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 46px sans-serif";
  ctx.fillText(`₹${price}`, 56, 526);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "24px sans-serif";
  ctx.fillText("/ guest", 210, 524);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(774, 130, 190, 190);
  ctx.fillStyle = "#0f172a";
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if ((r + c) % 2 === 0 || (r === 0 && c < 3) || (r === 6 && c > 3)) {
        ctx.fillRect(794 + c * 22, 150 + r * 22, 18, 18);
      }
    }
  }
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 20px monospace";
  ctx.fillText("DIGITAL PASS", 792, 372);
  ctx.fillStyle = "#10b981";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("INSTANT ENTRY", 786, 412);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const sideMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.4,
  });
  const frontMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.25,
    metalness: 0.15,
  });

  const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.44, 0.055), [
    sideMat,
    sideMat,
    sideMat,
    sideMat,
    frontMat,
    sideMat,
  ]);
  cardMesh.position.set(0, 0.08, 0);
  cardMesh.rotation.x = -0.1;
  group.add(cardMesh);

  return group;
}

interface RealModel3DViewerProps {
  mode: "gltf" | "bookingPass";
  modelUrl?: string;
  modelAttribution?: string;
  title: string;
  place: string;
  price: number;
  category?: string;
  selectedDate?: string | null;
  selectedTime?: string;
}

/**
 * Renders either:
 * 1) A verified GLB/GLTF 3D model provided for the listing (via GLTFLoader), OR
 * 2) An interactive 3D Digital Booking Pass displaying real reservation details.
 * Never fabricates fictional 3D buildings, interiors, or terrain.
 */
export const RealModel3DViewer = ({
  mode,
  modelUrl = "",
  modelAttribution = "",
  title,
  place,
  price,
  category = "adventure",
  selectedDate = null,
  selectedTime = "",
}: RealModel3DViewerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = useAppSelector((state) => state.theme.theme);
  const [webglReady] = useState(() => isWebGLAvailable());
  const [modelStatus, setModelStatus] = useState<{ url: string; loading: boolean; error: string }>({
    url: "",
    loading: false,
    error: "",
  });
  const [isAutoRotating, setIsAutoRotating] = useState(() => !prefersReducedMotion());

  const loadingModel = mode === "gltf" && Boolean(modelUrl) && modelStatus.url !== modelUrl && !modelStatus.error;
  const loadError = mode === "gltf" && modelStatus.url === modelUrl ? modelStatus.error : "";

  const zoomRef = useRef(mode === "gltf" ? 4.2 : 3.6);
  const autoRotateRef = useRef(isAutoRotating);
  const resetRef = useRef<() => void>(() => {});

  useEffect(() => {
    autoRotateRef.current = isAutoRotating;
  }, [isAutoRotating]);

  const dateText = selectedDate
    ? new Date(selectedDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Flexible Date";
  const timeText = selectedTime || "Open Slot";

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !webglReady) return;

    let disposed = false;
    const isMobile = window.innerWidth < 768;
    const isDark = theme === "dark" || document.documentElement.classList.contains("dark");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.45, zoomRef.current);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, isDark ? 0x0f172a : 0x64748b, 1.3);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);

    const subjectGroup = new THREE.Group();
    scene.add(subjectGroup);

    if (mode === "gltf" && modelUrl) {
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }
          const box = new THREE.Box3().setFromObject(gltf.scene);
          const center = box.getCenter(new THREE.Vector3());
          const sizeVec = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z) || 1;
          const scale = 2.4 / maxDim;
          gltf.scene.scale.setScalar(scale);
          gltf.scene.position.sub(center.multiplyScalar(scale));
          subjectGroup.add(gltf.scene);
          setModelStatus({ url: modelUrl, loading: false, error: "" });
        },
        undefined,
        () => {
          if (!disposed) {
            setModelStatus({
              url: modelUrl,
              loading: false,
              error: "Unable to load the external 3D GLB/GLTF asset.",
            });
          }
        }
      );
    } else {
      subjectGroup.add(
        buildBookingPassMesh({
          title,
          place,
          price,
          dateText,
          timeText,
          category,
          isDark,
        })
      );
    }

    const updateSize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    updateSize();

    let isDragging = false;
    let prev = { x: 0, y: 0 };

    const getPt = (e: MouseEvent | TouchEvent) => {
      if ("touches" in e) {
        const t = e.touches[0] || e.changedTouches[0];
        return t ? { x: t.clientX, y: t.clientY } : null;
      }
      return { x: e.clientX, y: e.clientY };
    };

    const onDown = (e: MouseEvent | TouchEvent) => {
      const pt = getPt(e);
      if (!pt) return;
      isDragging = true;
      prev = pt;
    };
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const pt = getPt(e);
      if (!pt) return;
      subjectGroup.rotation.y += (pt.x - prev.x) * 0.008;
      subjectGroup.rotation.x = THREE.MathUtils.clamp(
        subjectGroup.rotation.x + (pt.y - prev.y) * 0.006,
        -0.7,
        0.7
      );
      prev = pt;
    };
    const onUp = () => {
      isDragging = false;
    };

    container.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    container.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, zoomRef.current, 0.1);
      if (!isDragging && autoRotateRef.current) {
        if (mode === "bookingPass") {
          subjectGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.25;
        } else {
          subjectGroup.rotation.y += 0.006;
        }
      }
      renderer.render(scene, camera);
    };
    animate();

    resetRef.current = () => {
      zoomRef.current = mode === "gltf" ? 4.2 : 3.6;
      subjectGroup.rotation.set(0, 0, 0);
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      ro.disconnect();
      container.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      container.removeEventListener("touchstart", onDown);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      disposeObject3D(scene);
      renderer.dispose();
    };
  }, [mode, modelUrl, title, place, price, dateText, timeText, category, theme, webglReady]);

  if (!webglReady) {
    return (
      <div className="p-6 rounded-2xl bg-gray-100 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500">
        3D preview requires WebGL support in your browser.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gradient-to-b from-slate-50 via-white to-amber-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs border-b border-gray-200/80 dark:border-gray-800 pb-2.5">
        <span className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
          {mode === "gltf" ? (
            <Box className="w-4 h-4 text-amber-500" />
          ) : (
            <Ticket className="w-4 h-4 text-amber-500" />
          )}
          {mode === "gltf" ? "Verified 3D Listing Model" : "Interactive 3D Digital Booking Pass"}
        </span>
        {modelAttribution && mode === "gltf" && (
          <span className="text-[11px] text-gray-500 truncate max-w-[220px]">
            Model: {modelAttribution}
          </span>
        )}
      </div>

      <div className="relative">
        <div
          ref={containerRef}
          className="w-full h-64 sm:h-72 cursor-grab active:cursor-grabbing"
          style={{ touchAction: "none" }}
        />

        {loadingModel && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-slate-950/60 backdrop-blur-sm text-xs font-semibold text-gray-600 dark:text-gray-300">
            Loading verified 3D model...
          </div>
        )}

        {loadError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/90 dark:bg-slate-950/90 text-xs text-red-500 p-4 text-center">
            <AlertCircle className="w-6 h-6" />
            <span>{loadError}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-gray-200/80 dark:border-gray-800 pt-2.5 text-xs">
        <span className="text-[11px] text-gray-500">Drag to rotate pass / model</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => (zoomRef.current = Math.max(2.3, zoomRef.current - 0.45))}
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            title="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => (zoomRef.current = Math.min(6.5, zoomRef.current + 0.45))}
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            title="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsAutoRotating((p) => !p)}
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            title={isAutoRotating ? "Pause rotation" : "Auto rotate"}
          >
            {isAutoRotating ? (
              <Pause className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => resetRef.current()}
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            title="Reset view"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RealModel3DViewer;
