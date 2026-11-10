import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useAppSelector } from '../../hooks/useRootState';

interface Hero3DSceneProps {
  className?: string;
}

export const Hero3DScene = ({ className = '' }: Hero3DSceneProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const theme = useAppSelector((state) => state.theme.theme);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const width = container.clientWidth;
    const height = container.clientHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 18);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const isDark = theme === 'dark' || document.documentElement.classList.contains('dark');

    // Color definitions
    const primaryColor = isDark ? 0xf59e0b : 0xd97706; // Amber
    const secondaryColor = isDark ? 0x38bdf8 : 0x0284c7; // Sky blue
    const tertiaryColor = isDark ? 0xa855f7 : 0x7c3aed; // Purple
    const particleColor = isDark ? 0xfde047 : 0xb45309;

    // Main Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // 1. Core Sphere (Inner subtle glow sphere)
    const sphereGeo = new THREE.SphereGeometry(4.8, 32, 32);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: primaryColor,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.15 : 0.08,
    });
    const coreSphere = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(coreSphere);

    // 2. Latitude / Longitude Rings (Geodesic Wireframe)
    const icosaGeo = new THREE.IcosahedronGeometry(5.2, 2);
    const icosaMat = new THREE.MeshBasicMaterial({
      color: secondaryColor,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.22 : 0.12,
    });
    const wireframeGlobe = new THREE.Mesh(icosaGeo, icosaMat);
    globeGroup.add(wireframeGlobe);

    // 3. Globe Points (Continental dot matrix simulation)
    const pointsCount = 1200;
    const pointPositions = new Float32Array(pointsCount * 3);
    const pointSizes = new Float32Array(pointsCount);

    for (let i = 0; i < pointsCount; i++) {
      const radius = 5.25;
      const phi = Math.acos(-1 + (2 * i) / pointsCount);
      const theta = Math.sqrt(pointsCount * Math.PI) * phi;

      pointPositions[i * 3] = radius * Math.cos(theta) * Math.sin(phi);
      pointPositions[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
      pointPositions[i * 3 + 2] = radius * Math.cos(phi);

      pointSizes[i] = Math.random() * 2 + 1;
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));

    const pointsMat = new THREE.PointsMaterial({
      color: particleColor,
      size: 0.1,
      transparent: true,
      opacity: isDark ? 0.75 : 0.5,
      blending: THREE.AdditiveBlending,
    });
    const globePoints = new THREE.Points(pointsGeo, pointsMat);
    globeGroup.add(globePoints);

    // 4. Orbital Travel Rings
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const createOrbitRing = (radius: number, tiltX: number, tiltY: number, color: number) => {
      const ringGeo = new THREE.RingGeometry(radius - 0.03, radius + 0.03, 90);
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isDark ? 0.4 : 0.2,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = tiltX;
      ringMesh.rotation.y = tiltY;
      return ringMesh;
    };

    const ring1 = createOrbitRing(6.8, Math.PI / 3, Math.PI / 6, primaryColor);
    const ring2 = createOrbitRing(7.8, -Math.PI / 4, Math.PI / 4, secondaryColor);
    const ring3 = createOrbitRing(8.8, Math.PI / 2.2, -Math.PI / 8, tertiaryColor);
    orbitGroup.add(ring1);
    orbitGroup.add(ring2);
    orbitGroup.add(ring3);

    // 5. Pulsing Pins / Experience Hotspots on Globe
    const pinCount = 8;
    const pinGroup = new THREE.Group();
    globeGroup.add(pinGroup);

    const pinMeshes: THREE.Mesh[] = [];
    const pinGeo = new THREE.SphereGeometry(0.18, 16, 16);

    for (let i = 0; i < pinCount; i++) {
      const pinMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? primaryColor : secondaryColor,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);

      const lat = (Math.random() - 0.5) * Math.PI * 0.8;
      const lon = Math.random() * Math.PI * 2;
      const r = 5.25;

      pin.position.set(
        r * Math.cos(lat) * Math.sin(lon),
        r * Math.sin(lat),
        r * Math.cos(lat) * Math.cos(lon)
      );

      pinGroup.add(pin);
      pinMeshes.push(pin);
    }

    // 6. Floating Starfield / Ambient Particles
    const starCount = 350;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 45;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 45;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 40 - 5;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: isDark ? 0xffffff : 0x475569,
      size: 0.12,
      transparent: true,
      opacity: isDark ? 0.6 : 0.3,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Mouse & Touch Tracking with Smooth Inertia
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      targetX = ((x / rect.width) * 2 - 1) * 0.4;
      targetY = (-(y / rect.height) * 2 + 1) * 0.4;

      if (isDragging) {
        const deltaX = clientX - previousMousePosition.x;
        const deltaY = clientY - previousMousePosition.y;

        globeGroup.rotation.y += deltaX * 0.005;
        globeGroup.rotation.x += deltaY * 0.005;

        previousMousePosition = { x: clientX, y: clientY };
      }
    };

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mouseup', onPointerUp);
    container.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse follow (lerp)
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      // Rotate globe continuously if not manually dragging
      if (!isDragging) {
        globeGroup.rotation.y += 0.003;
      }
      globeGroup.rotation.x = THREE.MathUtils.lerp(globeGroup.rotation.x, mouseY * 0.5, 0.05);
      globeGroup.rotation.y += mouseX * 0.01;

      // Orbit rings rotation
      ring1.rotation.z += 0.004;
      ring2.rotation.z -= 0.003;
      ring3.rotation.z += 0.002;

      // Pulse pin markers
      pinMeshes.forEach((pin, i) => {
        const scale = 1 + 0.3 * Math.sin(elapsedTime * 3 + i);
        pin.scale.set(scale, scale, scale);
      });

      // Subtle starfield drift
      starField.rotation.y = elapsedTime * 0.0005;

      renderer.render(scene, camera);
    };

    animate();

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onPointerMove);
      container.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mouseup', onPointerUp);
      container.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      window.removeEventListener('resize', handleResize);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      // Dispose Geometries and Materials
      sphereGeo.dispose();
      sphereMat.dispose();
      icosaGeo.dispose();
      icosaMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      pinGeo.dispose();
      pinMeshes.forEach((p) => (p.material as THREE.Material).dispose());
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full relative cursor-grab active:cursor-grabbing select-none pointer-events-auto ${className}`}
      style={{ touchAction: 'none' }}
    />
  );
};
