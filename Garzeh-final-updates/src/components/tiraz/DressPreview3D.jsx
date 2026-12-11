import { useEffect, useRef, useState } from "react";
import { normalizeDesign } from "@/lib/tiraz/design";
import { viewForAngle } from "@/lib/tiraz/rotation";
import { DressPreview } from "./DressPreview";
import {
  FABRIC_PROPS,
  buildDressBodyData,
  buildShawlData,
  buildSleeveData,
  createDressTextures,
  createShawlCanvas,
  getMeasurementScale,
  getOrnament3DPoints,
  getSilhouetteProfile,
  getSleeveConfig,
  sampleDressSurface,
} from "@/lib/tiraz/dress3d";

function buildBufferGeo(THREE, data) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(data.uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
  geo.computeVertexNormals();
  return geo;
}

function disposeObject(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.map) m.map.dispose();
        if (m.bumpMap) m.bumpMap.dispose();
        m.dispose();
      }
    }
  });
}

function populateDressGroup(THREE, group, rawDesign) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    disposeObject(child);
  }

  const design = normalizeDesign(rawDesign);
  const mScale = getMeasurementScale(design.measurements);
  const fabricProps = FABRIC_PROPS[design.fabric] || FABRIC_PROPS.Linen;

  // 1. Studio pedestal & dressmaker stand
  const brassMat = new THREE.MeshStandardMaterial({
    color: "#c8a355",
    metalness: 0.82,
    roughness: 0.28,
  });
  const baseGeo = new THREE.CylinderGeometry(0.24, 0.27, 0.028, 36);
  const baseMesh = new THREE.Mesh(baseGeo, brassMat);
  baseMesh.position.y = 0.014;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  const poleGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.92, 16);
  const poleMesh = new THREE.Mesh(poleGeo, brassMat);
  poleMesh.position.y = 0.47;
  group.add(poleMesh);

  // Subtle floor shadow halo
  const shadowGeo = new THREE.CircleGeometry(0.54, 48);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: "#3f1c24",
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.002;
  group.add(shadowDisc);

  // 2. Inner dressmaker mannequin form (visible at necklines & under sheer fabrics)
  const formMat = new THREE.MeshStandardMaterial({
    color: "#dfd4c3",
    roughness: 0.82,
    metalness: 0.04,
  });
  const neckGeo = new THREE.CylinderGeometry(0.052, 0.068, 0.14, 24);
  const neckMesh = new THREE.Mesh(neckGeo, formMat);
  neckMesh.position.y = 1.535;
  group.add(neckMesh);

  // Upper chest/collarbone support form tucked slightly inside bodice
  const innerFormGeo = new THREE.SphereGeometry(0.16, 28, 20);
  innerFormGeo.scale(1.06 * mScale.shoulder, 1.38, 0.62 * mScale.bust);
  const innerFormMesh = new THREE.Mesh(innerFormGeo, formMat);
  innerFormMesh.position.y = 1.33;
  group.add(innerFormMesh);

  if (design.hasShawl) {
    const headGeo = new THREE.SphereGeometry(0.105, 24, 20);
    headGeo.scale(0.86, 1.15, 0.96);
    const headMesh = new THREE.Mesh(headGeo, formMat);
    headMesh.position.y = 1.71;
    group.add(headMesh);
  } else {
    const finialGeo = new THREE.SphereGeometry(0.032, 20, 16);
    const finialMesh = new THREE.Mesh(finialGeo, brassMat);
    finialMesh.position.y = 1.615;
    group.add(finialMesh);
  }

  // 3. Dress body mesh with procedural Tatreez color & bump textures
  const bodyTexSet = createDressTextures(design, "body");
  const bodyColorTex = new THREE.CanvasTexture(bodyTexSet.colorCanvas);
  bodyColorTex.colorSpace = THREE.SRGBColorSpace;
  bodyColorTex.anisotropy = 4;

  const bodyBumpTex = new THREE.CanvasTexture(bodyTexSet.bumpCanvas);
  bodyBumpTex.anisotropy = 4;

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    map: bodyColorTex,
    bumpMap: bodyBumpTex,
    bumpScale: design.fabric === "Velvet" ? 0.008 : 0.006,
    roughness: fabricProps.roughness,
    metalness: fabricProps.metalness,
    sheen: fabricProps.sheen,
    sheenRoughness: fabricProps.sheenRoughness,
    sheenColor: new THREE.Color("#ffffff"),
    clearcoat: fabricProps.clearcoat,
    transparent: fabricProps.opacity < 1,
    opacity: fabricProps.opacity,
    side: THREE.DoubleSide,
  });

  const bodyData = buildDressBodyData(design);
  const bodyGeo = buildBufferGeo(THREE, bodyData);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 4. Princess golden waist sash
  if (design.silhouette === "Princess") {
    const { rx, rz } = getSilhouetteProfile(design, 0.54, mScale);
    const frontPt = sampleDressSurface(design, 0.54, Math.PI / 2);
    const sashGeo = new THREE.TorusGeometry(1, 0.015, 12, 48);
    sashGeo.rotateX(Math.PI / 2);
    sashGeo.scale(rx + 0.006, 1, rz + 0.008);
    const sashMesh = new THREE.Mesh(sashGeo, brassMat);
    sashMesh.position.y = frontPt.y;
    group.add(sashMesh);
  }

  // 5. Sleeves
  const sleeveConfigs = getSleeveConfig(design);
  if (sleeveConfigs.length > 0) {
    const sleeveTexSet = createDressTextures(design, "sleeve");
    const sleeveColorTex = new THREE.CanvasTexture(sleeveTexSet.colorCanvas);
    sleeveColorTex.colorSpace = THREE.SRGBColorSpace;
    sleeveColorTex.anisotropy = 4;
    const sleeveBumpTex = new THREE.CanvasTexture(sleeveTexSet.bumpCanvas);

    const sleeveMat = bodyMat.clone();
    sleeveMat.map = sleeveColorTex;
    sleeveMat.bumpMap = sleeveBumpTex;

    for (const cfg of sleeveConfigs) {
      const sData = buildSleeveData(cfg);
      const sGeo = buildBufferGeo(THREE, sData);
      const sMesh = new THREE.Mesh(sGeo, sleeveMat);
      sMesh.castShadow = true;
      sMesh.receiveShadow = true;
      group.add(sMesh);
    }
  }

  // 6. Optional draped shawl + Tatreez edge or fringe
  const shawlData = buildShawlData(design);
  if (shawlData) {
    const shawlCanvas = createShawlCanvas(design);
    const shawlTex = new THREE.CanvasTexture(shawlCanvas);
    shawlTex.colorSpace = THREE.SRGBColorSpace;
    const shawlFabricProps = FABRIC_PROPS[design.shawlFabric] || FABRIC_PROPS.Chiffon;

    const shawlMat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      map: shawlTex,
      roughness: shawlFabricProps.roughness,
      metalness: shawlFabricProps.metalness,
      sheen: shawlFabricProps.sheen,
      sheenRoughness: shawlFabricProps.sheenRoughness,
      clearcoat: shawlFabricProps.clearcoat,
      transparent: shawlFabricProps.opacity < 1,
      opacity: design.shawlFabric === "Chiffon" ? 0.78 : shawlFabricProps.opacity,
      side: THREE.DoubleSide,
    });

    const shawlGeo = buildBufferGeo(THREE, shawlData);
    const shawlMesh = new THREE.Mesh(shawlGeo, shawlMat);
    shawlMesh.castShadow = true;
    group.add(shawlMesh);
    if (shawlData.coinPositions.length > 0) {
      const shawlCoinGeo = new THREE.CylinderGeometry(
        0.015, 0.015, 0.003, 24
      );
    
      shawlCoinGeo.rotateX(Math.PI / 2);
    
      const shawlCoinMat = new THREE.MeshStandardMaterial({
        color: "#e5b94e",
        metalness: 0.65,
        roughness: 0.28,
      });
    
      for (const cp of shawlData.coinPositions) {
        const coin = new THREE.Mesh(shawlCoinGeo, shawlCoinMat);
    
        coin.position.set(
          cp.x + Math.cos(cp.angle) * 0.005,
          cp.y - 0.015,
          cp.z + Math.sin(cp.angle) * 0.005
        );
    
        coin.rotation.y = Math.PI / 2 - cp.angle;
        group.add(coin);
      }
    }

    if (shawlData.fringePositions.length > 0) {
      const tasselGeo = new THREE.CylinderGeometry(0.0025, 0.0018, 0.05, 6);
      for (const fp of shawlData.fringePositions) {
        const tassel = new THREE.Mesh(tasselGeo, brassMat);
        tassel.position.set(fp.x, fp.y - 0.025, fp.z);
        group.add(tassel);
      }
    }
  }

  // 7. 3D Gold coins (lirat) & beads
  const ornamentPts = getOrnament3DPoints(design);
  if (ornamentPts.length > 0) {
    const coinGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.003, 18);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: "#ddb94c",
      metalness: 0.92,
      roughness: 0.2,
    });
    const beadGeo = new THREE.SphereGeometry(0.007, 12, 10);
    const beadMat = new THREE.MeshPhysicalMaterial({
      color: "#7a1f32",
      roughness: 0.16,
      clearcoat: 0.9,
      metalness: 0.1,
    });

    for (const pt of ornamentPts) {
      if (design.goldCoins) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.position.set(pt.x, pt.y, pt.z);
        coin.rotation.y = pt.rotY;
        group.add(coin);
      }
      if (design.beads) {
        const bead = new THREE.Mesh(beadGeo, beadMat);
        bead.position.set(
          pt.x + (design.goldCoins ? 0.016 : 0),
          pt.y + (design.goldCoins ? -0.008 : 0),
          pt.z + 0.004,
        );
        group.add(bead);
      }
    }
  }
}

export function DressPreview3D({
  design,
  angle = 0,
  onAngleChange,
  autoRotate = false,
  resetKey = 0,
  t = (en) => en,
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const latestDesignRef = useRef(design);
  const angleChangeRef = useRef(onAngleChange);
  const autoRotateRef = useRef(autoRotate);
  const externalAngleRef = useRef(angle);
  const isUpdatingCameraRef = useRef(false);
  const lastEmitRef = useRef(0);
  const [webglError, setWebglError] = useState(false);

  latestDesignRef.current = design;
  angleChangeRef.current = onAngleChange;
  autoRotateRef.current = autoRotate;
  externalAngleRef.current = angle;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    let cancelled = false;
    let rafId = 0;
    let resizeObserver = null;

    async function init() {
      let THREE;
      let OrbitControls;
      try {
        THREE = await import("three");
        ({ OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js"));
      } catch {
        if (!cancelled) setWebglError(true);
        return;
      }

      if (cancelled || !containerRef.current) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true,
        });
      } catch {
        setWebglError(true);
        return;
      }

      const width = container.clientWidth || 360;
      const height = container.clientHeight || 440;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;

      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 20);
      const target = new THREE.Vector3(0, 0.96, 0);
      const radius = 2.65;
      const initRad = ((externalAngleRef.current || 0) * Math.PI) / 180;
      camera.position.set(Math.sin(initRad) * radius, 1.12, Math.cos(initRad) * radius);
      camera.lookAt(target);

      // Atelier studio 3-point lighting
      const hemi = new THREE.HemisphereLight("#fff9f0", "#bfa797", 1.15);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight("#fffaf2", 1.75);
      keyLight.position.set(2.2, 3.4, 2.8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight("#f5e9dd", 0.8);
      fillLight.position.set(-2.6, 1.9, 1.6);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight("#ffe7c7", 0.95);
      rimLight.position.set(0.2, 2.3, -2.8);
      scene.add(rimLight);

      const dressGroup = new THREE.Group();
      scene.add(dressGroup);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(target);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 1.25;
      controls.maxDistance = 3.7;
      controls.minPolarAngle = 0.55;
      controls.maxPolarAngle = 2.05;
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.6;
      controls.update();

      controls.addEventListener("change", () => {
        if (isUpdatingCameraRef.current) return;
        const now = performance.now();
        if (now - lastEmitRef.current < 50) return;
        const dx = camera.position.x - controls.target.x;
        const dz = camera.position.z - controls.target.z;
        const deg = (((Math.atan2(dx, dz) * 180) / Math.PI) % 360 + 360) % 360;
        const diff = Math.abs(((deg - externalAngleRef.current + 540) % 360) - 180);
        if (diff < 2) return;
        lastEmitRef.current = now;
        externalAngleRef.current = deg;
        angleChangeRef.current?.(deg);
      });

      populateDressGroup(THREE, dressGroup, latestDesignRef.current);

      sceneRef.current = { THREE, renderer, scene, camera, controls, dressGroup };

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry) return;
          const w = Math.max(200, Math.round(entry.contentRect.width));
          const h = Math.max(260, Math.round(entry.contentRect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        resizeObserver.observe(container);
      }

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        controls.autoRotate = autoRotateRef.current;
        controls.update();
        renderer.render(scene, camera);
      };
      animate();
    }

    init();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (sceneRef.current) {
        const { renderer, controls, dressGroup } = sceneRef.current;
        controls.dispose();
        disposeObject(dressGroup);
        renderer.dispose();
        sceneRef.current = null;
      }
    };
  }, []);

  // Rebuild 3D dress meshes & textures whenever design changes
  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;
    populateDressGroup(state.THREE, state.dressGroup, design);
  }, [design]);

  // Sync camera azimuth when angle prop changes from slider / view buttons
  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;
    const { camera, controls } = state;
    const dx = camera.position.x - controls.target.x;
    const dy = camera.position.y - controls.target.y;
    const dz = camera.position.z - controls.target.z;
    const currentDeg = (((Math.atan2(dx, dz) * 180) / Math.PI) % 360 + 360) % 360;
    const diff = Math.abs(((angle - currentDeg + 540) % 360) - 180);
    if (diff < 1) return;

    const horizRadius = Math.hypot(dx, dz) || 2.55;
    const rad = (angle * Math.PI) / 180;
    isUpdatingCameraRef.current = true;
    camera.position.set(
      controls.target.x + Math.sin(rad) * horizRadius,
      controls.target.y + dy,
      controls.target.z + Math.cos(rad) * horizRadius,
    );
    controls.update();
    isUpdatingCameraRef.current = false;
  }, [angle]);

  // Reset camera elevation & zoom when resetKey increments
  useEffect(() => {
    if (!resetKey) return;
    const state = sceneRef.current;
    if (!state) return;
    const { camera, controls } = state;
    isUpdatingCameraRef.current = true;
    camera.position.set(0, 1.12, 2.65);
    controls.target.set(0, 0.96, 0);
    controls.update();
    isUpdatingCameraRef.current = false;
  }, [resetKey]);

  if (webglError) {
    return (
      <div className="turntable-fallback">
        <DressPreview design={design} view={viewForAngle(angle)} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="dress-3d-canvas"
      role="img"
      aria-label={t(
        `Interactive 3D preview of ${design.color} ${design.fabric} ${design.silhouette}`,
        `معاينة ثلاثية الأبعاد لفستان ${design.silhouette} باللون ${design.color}`,
      )}
      title={t("Drag to rotate 360°, scroll to zoom", "اسحبي للتدوير ٣٦٠°، مرري للتقريب")}
    />
  );
}
