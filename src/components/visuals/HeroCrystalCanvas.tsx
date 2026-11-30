import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EmetumMark } from '../brand/EmetumLogo';

export interface HeroCrystalPalette {
  graphite?: string;
  primary?: string;
  light?: string;
  border?: string;
  deep?: string;
  ridge?: string;
}

interface HeroCrystalCanvasProps {
  className?: string;
  palette?: HeroCrystalPalette;
}

/**
 * Converts 2D EMETUM Concept 3 polygon coordinates (0..100 SVG space)
 * into a centered 3D THREE.Shape in world units.
 */
function buildCrystalShape(points: Array<[number, number]>, scale = 0.044): THREE.Shape {
  const shape = new THREE.Shape();
  points.forEach(([px, py], index) => {
    const x = (px - 50) * scale;
    const y = (50 - py) * scale;
    if (index === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  });
  shape.closePath();
  return shape;
}

/**
 * Creates a soft procedural radial contact shadow texture once on mount.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    gradient.addColorStop(0, 'rgba(25, 122, 89, 0.24)');
    gradient.addColorStop(0.5, 'rgba(32, 38, 35, 0.12)');
    gradient.addColorStop(1, 'rgba(32, 38, 35, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Interactive WebGL Three.js sculpture of EMETUM Concept 3 ("Огранённый кристалл E").
 * Built procedurally from beveled multi-plane geometry + optical emerald PBR glass,
 * with automatic fallback to razor-sharp pure SVG EmetumMark if WebGL is unavailable.
 */
export const HeroCrystalCanvas: React.FC<HeroCrystalCanvasProps> = ({
  className = '',
  palette,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const materialsRef = useRef<{
    graphiteMat: THREE.MeshPhysicalMaterial;
    emeraldGlassMat: THREE.MeshPhysicalMaterial;
    emeraldCoreMat: THREE.MeshStandardMaterial;
    rimLight: THREE.DirectionalLight;
    ringMat: THREE.MeshBasicMaterial;
    edgeLineMat: THREE.LineBasicMaterial;
  } | null>(null);

  useEffect(() => {
    const mats = materialsRef.current;
    if (!mats) return;
    mats.graphiteMat.color.set(palette?.graphite || '#202623');
    mats.emeraldGlassMat.color.set(palette?.primary || '#197A59');
    mats.emeraldGlassMat.attenuationColor.set(palette?.border || '#136045');
    mats.emeraldCoreMat.color.set(palette?.deep || '#183B2E');
    mats.rimLight.color.set(palette?.light || '#54CFA3');
    mats.ringMat.color.set(palette?.border || '#136045');
    mats.edgeLineMat.color.set(palette?.ridge || '#E2F2EC');
  }, [palette]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      setWebglUnavailable(true);
      return;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererString = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software/i.test(rendererString);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const maxDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(maxDpr);
    renderer.setSize(container.clientWidth || 560, container.clientHeight || 560, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const getResponsiveCameraZ = (aspectRatio: number) =>
      aspectRatio < 1 ? 7.6 / Math.max(aspectRatio, 0.72) : 7.6;

    camera.position.set(0.35, 0.22, getResponsiveCameraZ(width / height));
    camera.lookAt(0, 0, 0);

    // Environment reflections so PBR metals and optical glass gleam instead of looking flat
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Precision Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xf3f4f1, 0x136045, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4.5, 6.0, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x54cfa3, 1.6);
    rimLight.position.set(-5.0, 1.5, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe2f2ec, 0.85);
    fillLight.position.set(-2.5, -3.5, 4.0);
    scene.add(fillLight);

    // Composite Crystal Architecture Rig (Concept 3: Огранённый кристалл E)
    const crystalPivot = new THREE.Group();
    scene.add(crystalPivot);

    const topGeo = new THREE.ExtrudeGeometry(
      buildCrystalShape([
        [34, 12],
        [86, 8],
        [66, 28],
        [34, 37],
      ]),
      {
        depth: 0.54,
        bevelEnabled: true,
        bevelThickness: 0.11,
        bevelSize: 0.06,
        bevelSegments: 2,
      }
    );
    topGeo.translate(0, 0, -0.27);

    const midGeo = new THREE.ExtrudeGeometry(
      buildCrystalShape([
        [16, 52],
        [68, 32],
        [82, 36],
        [55, 60],
        [16, 78],
      ]),
      {
        depth: 0.78,
        bevelEnabled: true,
        bevelThickness: 0.14,
        bevelSize: 0.08,
        bevelSegments: 3,
      }
    );
    midGeo.translate(0, 0, -0.39);

    const midCoreGeo = new THREE.ExtrudeGeometry(
      buildCrystalShape(
        [
          [24, 52],
          [64, 37],
          [73, 40],
          [51, 58],
          [24, 70],
        ],
        0.044
      ),
      {
        depth: 0.32,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.03,
        bevelSegments: 1,
      }
    );
    midCoreGeo.translate(0, 0, -0.16);

    const bottomGeo = new THREE.ExtrudeGeometry(
      buildCrystalShape([
        [16, 80],
        [74, 63],
        [60, 86],
        [16, 88],
      ]),
      {
        depth: 0.56,
        bevelEnabled: true,
        bevelThickness: 0.11,
        bevelSize: 0.06,
        bevelSegments: 2,
      }
    );
    bottomGeo.translate(0, 0, -0.28);

    const graphiteMat = new THREE.MeshPhysicalMaterial({
      color: 0x202623,
      metalness: 0.42,
      roughness: 0.32,
      clearcoat: 0.38,
      clearcoatRoughness: 0.22,
    });

    const emeraldGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x197a59,
      metalness: 0.06,
      roughness: 0.08,
      ior: 1.54,
      reflectivity: 0.94,
      thickness: 1.55,
      attenuationColor: new THREE.Color(0x136045),
      attenuationDistance: 1.5,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: isSoftwareGl,
      opacity: isSoftwareGl ? 0.9 : 1,
    });

    const emeraldCoreMat = new THREE.MeshStandardMaterial({
      color: 0x183b2e,
      metalness: 0.28,
      roughness: 0.26,
    });

    const edgeLineMat = new THREE.LineBasicMaterial({
      color: 0xe2f2ec,
      transparent: true,
      opacity: 0.52,
    });

    const graphiteEdgeMat = new THREE.LineBasicMaterial({
      color: 0x4b544f,
      transparent: true,
      opacity: 0.36,
    });

    const topMesh = new THREE.Mesh(topGeo, graphiteMat);
    topMesh.position.z = 0.08;
    const topEdges = new THREE.LineSegments(new THREE.EdgesGeometry(topGeo, 22), graphiteEdgeMat);
    topMesh.add(topEdges);

    const midMesh = new THREE.Mesh(midGeo, emeraldGlassMat);
    midMesh.position.z = 0.22;
    const midEdges = new THREE.LineSegments(new THREE.EdgesGeometry(midGeo, 20), edgeLineMat);
    midMesh.add(midEdges);

    const midCoreMesh = new THREE.Mesh(midCoreGeo, emeraldCoreMat);
    midCoreMesh.position.z = 0.14;

    const bottomMesh = new THREE.Mesh(bottomGeo, graphiteMat);
    bottomMesh.position.z = -0.08;
    const bottomEdges = new THREE.LineSegments(new THREE.EdgesGeometry(bottomGeo, 22), graphiteEdgeMat);
    bottomMesh.add(bottomEdges);

    crystalPivot.add(topMesh, midCoreMesh, midMesh, bottomMesh);

    // Subtle Precision Datum Ring anchoring spatial engineering context
    const ringGeo = new THREE.RingGeometry(2.38, 2.395, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x136045,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
    });
    const datumRing = new THREE.Mesh(ringGeo, ringMat);
    datumRing.rotation.set(Math.PI * 0.36, -Math.PI * 0.14, 0.25);
    datumRing.position.set(0.05, -0.08, -0.45);
    crystalPivot.add(datumRing);

    materialsRef.current = {
      graphiteMat,
      emeraldGlassMat,
      emeraldCoreMat,
      rimLight,
      ringMat,
      edgeLineMat,
    };

    if (palette) {
      graphiteMat.color.set(palette.graphite || '#202623');
      emeraldGlassMat.color.set(palette.primary || '#197A59');
      emeraldGlassMat.attenuationColor.set(palette.border || '#136045');
      emeraldCoreMat.color.set(palette.deep || '#183B2E');
      rimLight.color.set(palette.light || '#54CFA3');
      ringMat.color.set(palette.border || '#136045');
      edgeLineMat.color.set(palette.ridge || '#E2F2EC');
    }

    // Soft radial contact shadow beneath the hovering crystal
    const shadowTexture = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0.05, -2.28, 0);
    scene.add(shadowPlane);

    // Initial sculptural resting pose
    crystalPivot.rotation.set(0.08, -0.24, 0);

    // Pointer tracking state (zero per-frame heap allocations)
    let targetRotX = 0.08;
    let targetRotY = -0.24;
    let currentRotX = 0.08;
    let currentRotY = -0.24;
    let pointerActive = false;

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      pointerActive = true;
      targetRotY = -0.22 + nx * 0.38;
      targetRotX = 0.08 + ny * 0.22;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      targetRotY = -0.24;
      targetRotX = 0.08;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    // ResizeObserver for clean aspect-ratio scaling
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.floor(entry.contentRect.width);
      const h = Math.floor(entry.contentRect.height);
      if (w < 8 || h < 8) return;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.position.z = getResponsiveCameraZ(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    // WebGL context resilience
    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      contextLost = false;
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      if (disposed || contextLost) return;

      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += delta;

      if (!prefersReducedMotion) {
        const idleSway = pointerActive ? 0 : Math.sin(elapsed * 0.55) * 0.12;
        const desiredY = targetRotY + idleSway;
        const desiredX = targetRotX + (pointerActive ? 0 : Math.cos(elapsed * 0.42) * 0.04);

        currentRotX = THREE.MathUtils.damp(currentRotX, desiredX, 4.5, delta);
        currentRotY = THREE.MathUtils.damp(currentRotY, desiredY, 4.5, delta);

        crystalPivot.rotation.x = currentRotX;
        crystalPivot.rotation.y = currentRotY;
        crystalPivot.position.y = Math.sin(elapsed * 1.1) * 0.085;

        // Subtle shadow scale breathing with elevation
        const shadowScale = 1 - crystalPivot.position.y * 0.18;
        shadowPlane.scale.set(shadowScale, shadowScale, 1);
      }

      renderer.render(scene, camera);

      if (!prefersReducedMotion && !disposed) {
        if (isSoftwareGl) {
          setTimeout(() => {
            if (!disposed) {
              rafId = requestAnimationFrame(renderFrame);
            }
          }, 80);
        } else {
          rafId = requestAnimationFrame(renderFrame);
        }
      }
    };

    // Initial render
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      materialsRef.current = null;
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);

      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      // Dispose all GPU resources cleanly
      topGeo.dispose();
      midGeo.dispose();
      midCoreGeo.dispose();
      bottomGeo.dispose();
      ringGeo.dispose();
      shadowGeo.dispose();

      topEdges.geometry.dispose();
      midEdges.geometry.dispose();
      bottomEdges.geometry.dispose();

      graphiteMat.dispose();
      emeraldGlassMat.dispose();
      emeraldCoreMat.dispose();
      edgeLineMat.dispose();
      graphiteEdgeMat.dispose();
      ringMat.dispose();
      shadowMat.dispose();
      shadowTexture.dispose();
      envTarget.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className={`flex items-center justify-center w-full h-full ${className}`}>
        <EmetumMark size={220} colors={palette} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full ${className}`}
      aria-label="Интерактивный 3D-кристалл EMETUM"
      role="img"
    />
  );
};
