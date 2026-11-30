import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Box,
  Cpu,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';

/**
 * Live 3D WebGL Exhibition Mockup Studio (Three.js)
 * Mata Kuliah: Grafika Komputer (F09252045)
 * Mengubah HTML5 2D Canvas Poster menjadi Dynamic CanvasTexture pada 3 objek pameran 3D nyata:
 *  1. Standing Roll-Up Banner Pameran
 *  2. Billboard / Baliho LED Jalan Raya
 *  3. Bingkai Kaca Galeri Berdiri (Museum Frame)
 */

const MOCKUP_TYPES = [
  { id: 'stand', label: 'Stand Pameran' },
  { id: 'billboard', label: 'Billboard LED' },
  { id: 'frame', label: 'Bingkai Galeri' },
];

const STUDIO_LIGHTS = {
  gallery: {
    label: 'Galeri Terang',
    icon: Sun,
    bg: 0xeef2f7,
    floor: 0xdbe3ee,
    ambientInt: 0.95,
    dirColor: 0xffffff,
    dirInt: 1.55,
    spotInt: 0.9,
    emissiveInt: 0.04,
  },
  exhibition: {
    label: 'Sorot Pameran',
    icon: Sparkles,
    bg: 0x161d2e,
    floor: 0x1e293b,
    ambientInt: 0.42,
    dirColor: 0xfff3d6,
    dirInt: 0.9,
    spotInt: 3.2,
    emissiveInt: 0.14,
  },
  night: {
    label: 'Malam Neon',
    icon: Moon,
    bg: 0x070b14,
    floor: 0x0f172a,
    ambientInt: 0.28,
    dirColor: 0x93c5fd,
    dirInt: 0.55,
    spotInt: 2.6,
    emissiveInt: 0.42,
  },
};

const SHADING_MODES = [
  { id: 'standard', label: 'PBR' },
  { id: 'phong', label: 'Phong' },
  { id: 'flat', label: 'Flat' },
  { id: 'wireframe', label: 'Wireframe' },
];

function createWoodOrFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(128, 0, 1, 256);
  ctx.strokeRect(0, 128, 256, 1);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(14, 14);
  return t;
}

function tagOrig(mat) {
  mat.userData.orig = {
    color: mat.color ? mat.color.getHex() : 0xffffff,
    map: mat.map || null,
    roughness: mat.roughness ?? 0.4,
    metalness: mat.metalness ?? 0.2,
    emissiveMap: mat.emissiveMap || null,
    emissive: mat.emissive ? mat.emissive.getHex() : 0x000000,
    emissiveIntensity: mat.emissiveIntensity ?? 0,
    transparent: mat.transparent ?? false,
    opacity: mat.opacity ?? 1,
    isPosterScreen: mat.userData.isPosterScreen || false,
  };
  return mat;
}

function buildMockupGroup(type, aspect, posterTex, emissiveInt) {
  const group = new THREE.Group();

  // Dimensi poster proporsional mengikuti format (IG Feed 3:4, Square 1:1, Story 9:16, Banner 16:9)
  let pw;
  let ph;
  if (aspect >= 1.2) {
    pw = 3.8;
    ph = pw / aspect;
  } else if (aspect >= 0.9) {
    pw = 2.9;
    ph = pw / aspect;
  } else {
    ph = 3.6;
    pw = ph * aspect;
  }

  const aluminumMat = tagOrig(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.84 }));
  const darkMetalMat = tagOrig(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.78 }));
  const goldTrimMat = tagOrig(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.88 }));
  const concreteMat = tagOrig(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88, metalness: 0.05 }));
  const lampGlowMat = tagOrig(new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  }));

  const posterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: posterTex,
    emissive: 0xffffff,
    emissiveMap: posterTex,
    emissiveIntensity: emissiveInt,
    roughness: 0.32,
    metalness: 0.04,
  });
  posterMat.userData.isPosterScreen = true;
  tagOrig(posterMat);

  if (type === 'stand') {
    // 1. STANDING ROLL-UP BANNER PAMERAN
    const baseY = 0.14;
    const baseCassette = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.24, 0.22, 0.42), aluminumMat);
    baseCassette.position.set(0, baseY, 0);
    group.add(baseCassette);

    // Kaki penyeimbang melintang di kiri-kanan
    [-pw * 0.36, pw * 0.36].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.95), darkMetalMat);
      foot.position.set(fx, 0.04, 0.05);
      group.add(foot);
    });

    // Tutup ujung hitam elegan
    [-pw / 2 - 0.13, pw / 2 + 0.13].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.23, 0.44), darkMetalMat);
      cap.position.set(ex, baseY, 0);
      group.add(cap);
    });

    // Tiang penyangga aluminium di belakang
    const poleH = ph + 0.22;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, poleH, 16), aluminumMat);
    pole.position.set(0, baseY + poleH / 2, -0.14);
    group.add(pole);

    // Rel penjepit atas
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.08, 0.09, 0.09), aluminumMat);
    topRail.position.set(0, baseY + 0.18 + ph, 0);
    group.add(topRail);

    // Lembar poster HD (sedikit miring ergonomis -3° ke belakang seperti roll-up nyata)
    const bannerCenterY = baseY + 0.15 + ph / 2;
    const backing = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.02, ph + 0.02, 0.025), darkMetalMat);
    backing.position.set(0, bannerCenterY, -0.02);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph, 16, 20), posterMat);
    screen.position.set(0, bannerCenterY, -0.004);
    group.add(backing, screen);
  } else if (type === 'billboard') {
    // 2. BILLBOARD / BALIHO LED JALAN RAYA
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.32, 24), concreteMat);
    plinth.position.y = 0.16;
    group.add(plinth);

    const poleH = 1.65;
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, poleH, 24), darkMetalMat);
    column.position.y = 0.32 + poleH / 2;
    group.add(column);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 24), goldTrimMat);
    collar.position.y = 0.38;
    group.add(collar);

    const boardCenterY = 0.32 + poleH + ph / 2 - 0.15;
    // Casing boks billboard
    const casing = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.32, ph + 0.32, 0.32), darkMetalMat);
    casing.position.set(0, boardCenterY, -0.06);
    group.add(casing);

    // Bingkai aksen emas tipis sekeliling layar
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.12, ph + 0.12, 0.24), goldTrimMat);
    bezel.position.set(0, boardCenterY, 0.0);
    group.add(bezel);

    // Layar poster LED depan (dan sisi belakang polos/logo)
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph, 20, 20), posterMat);
    screen.position.set(0, boardCenterY, 0.13);
    group.add(screen);

    // 3 Lengan Lampu Sorot LED di bagian bawah billboard
    const lampCount = pw > 3.0 ? 3 : 2;
    for (let i = 0; i < lampCount; i += 1) {
      const lx = ((i / (lampCount - 1)) - 0.5) * (pw * 0.72);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 10), aluminumMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(lx, boardCenterY - ph / 2 - 0.12, 0.35);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.16), darkMetalMat);
      head.position.set(lx, boardCenterY - ph / 2 - 0.08, 0.66);
      head.rotation.x = -0.5;
      const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.08), lampGlowMat);
      bulb.position.set(lx, boardCenterY - ph / 2 - 0.04, 0.63);
      bulb.rotation.x = -1.1;
      group.add(arm, head, bulb);
    }
  } else {
    // 3. BINGKAI KACA GALERI BERDIRI (MUSEUM DISPLAY)
    const pedestalH = 0.68;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.55, pedestalH, 0.85), darkMetalMat);
    ped.position.y = pedestalH / 2;
    const pedTrim = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.60, 0.05, 0.90), goldTrimMat);
    pedTrim.position.y = pedestalH;
    group.add(ped, pedTrim);

    const frameY = pedestalH + 0.12 + ph / 2;
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.24, ph + 0.24, 0.14), goldTrimMat);
    outerFrame.position.set(0, frameY, 0);
    const innerBack = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.08, ph + 0.08, 0.16), darkMetalMat);
    innerBack.position.set(0, frameY, 0);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph, 16, 20), posterMat);
    screen.position.set(0, frameY, 0.085);

    // Lapisan kaca galeri transparan tipis di depan poster (pantulan cahaya realistis!)
    const glassMat = tagOrig(new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: 0.10,
    }));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(pw + 0.06, ph + 0.06), glassMat);
    glass.position.set(0, frameY, 0.105);

    group.add(outerFrame, innerBack, screen, glass);
  }

  group.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  return group;
}

function applyShading(root, mode, emissiveInt) {
  if (!root) return;
  root.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const orig = child.material.userData?.orig;
    if (!orig) return;

    const prev = child.material;
    let next;
    if (mode === 'wireframe') {
      next = new THREE.MeshBasicMaterial({
        color: orig.isPosterScreen ? 0xf59e0b : 0x38bdf8,
        wireframe: true,
      });
    } else if (mode === 'phong') {
      next = new THREE.MeshPhongMaterial({
        color: orig.color,
        map: orig.map,
        emissive: orig.isPosterScreen ? 0xffffff : orig.emissive,
        emissiveMap: orig.emissiveMap,
        emissiveIntensity: orig.isPosterScreen ? emissiveInt : orig.emissiveIntensity,
        shininess: 90,
        specular: new THREE.Color(0x94b8ff),
        transparent: orig.transparent,
        opacity: orig.opacity,
      });
    } else if (mode === 'flat') {
      next = new THREE.MeshStandardMaterial({
        color: orig.color,
        map: orig.map,
        emissive: orig.isPosterScreen ? 0xffffff : orig.emissive,
        emissiveMap: orig.emissiveMap,
        emissiveIntensity: orig.isPosterScreen ? emissiveInt : orig.emissiveIntensity,
        roughness: orig.roughness,
        metalness: orig.metalness,
        flatShading: true,
        transparent: orig.transparent,
        opacity: orig.opacity,
      });
    } else {
      next = new THREE.MeshStandardMaterial({
        color: orig.color,
        map: orig.map,
        emissive: orig.isPosterScreen ? 0xffffff : orig.emissive,
        emissiveMap: orig.emissiveMap,
        emissiveIntensity: orig.isPosterScreen ? emissiveInt : orig.emissiveIntensity,
        roughness: orig.roughness,
        metalness: orig.metalness,
        transparent: orig.transparent,
        opacity: orig.opacity,
      });
    }
    next.userData.orig = orig;
    next.userData.isPosterScreen = orig.isPosterScreen;
    child.material = next;
    prev.dispose();
  });
}

function getStats(root) {
  let vertices = 0;
  let triangles = 0;
  let meshes = 0;
  if (!root) return { vertices, triangles, meshes };
  root.traverse((c) => {
    if (c.isMesh && c.geometry) {
      meshes += 1;
      const p = c.geometry.attributes.position;
      if (p) vertices += p.count;
      if (c.geometry.index) triangles += Math.floor(c.geometry.index.count / 3);
      else if (p) triangles += Math.floor(p.count / 3);
    }
  });
  return { vertices, triangles, meshes };
}

export default function PosterMockup3D({ canvasRef, canvasVersion, format }) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    mockupGroup: null,
    posterTex: null,
    floor: null,
    lights: null,
  });

  const [mockupType, setMockupType] = useState('stand');
  const [lightMode, setLightMode] = useState('exhibition');
  const [shadingMode, setShadingMode] = useState('standard');
  const [autoRotate, setAutoRotate] = useState(true);
  const [stats, setStats] = useState({ fps: 60, vertices: 0, triangles: 0, meshes: 0 });

  const aspect = format?.w && format?.h ? format.w / format.h : 1080 / 1440;

  // Setup WebGL Studio Renderer & Lights
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const w = container.clientWidth || 520;
    const h = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const cfg = STUDIO_LIGHTS.exhibition;
    scene.background = new THREE.Color(cfg.bg);
    scene.fog = new THREE.FogExp2(cfg.bg, 0.045);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    camera.position.set(3.2, 2.5, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.8;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(0, 2.0, 0);

    // Lantai pameran dengan grid ubin halus
    const floorTex = createWoodOrFloorTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      color: cfg.floor,
      map: floorTex,
      roughness: 0.45,
      metalness: 0.18,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Pencahayaan Galeri 3-Titik + SpotLight Sorot Pameran
    const ambientLight = new THREE.AmbientLight(0xffffff, cfg.ambientInt);
    const dirLight = new THREE.DirectionalLight(cfg.dirColor, cfg.dirInt);
    dirLight.position.set(4.5, 8.5, 5.5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 25;
    const d = 6;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;

    const spotLight = new THREE.SpotLight(0xfffbeb, cfg.spotInt, 22, Math.PI / 4, 0.45, 1.2);
    spotLight.position.set(-2.5, 7.2, 4.8);
    spotLight.target.position.set(0, 2.0, 0);
    spotLight.castShadow = true;

    const rimLight = new THREE.PointLight(0x6366f1, 1.2, 16);
    rimLight.position.set(-4, 3.2, -3.5);

    scene.add(ambientLight, dirLight, spotLight, spotLight.target, rimLight);

    // Dynamic CanvasTexture langsung membaca HTML5 <canvas> PosterStudio!
    const srcCanvas = canvasRef?.current;
    let posterTex = null;
    if (srcCanvas) {
      posterTex = new THREE.CanvasTexture(srcCanvas);
      posterTex.colorSpace = THREE.SRGBColorSpace;
      posterTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    }

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      mockupGroup: null,
      posterTex,
      floor,
      lights: { ambientLight, dirLight, spotLight, rimLight },
    };

    let frames = 0;
    let lastT = performance.now();
    let rafId = 0;

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      controls.update();
      renderer.render(scene, camera);
      frames += 1;
      const now = performance.now();
      if (now - lastT >= 600) {
        const fps = Math.round((frames * 1000) / (now - lastT));
        frames = 0;
        lastT = now;
        setStats((p) => (p.fps === fps ? p : { ...p, fps }));
      }
    };
    loop();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 520;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      posterTex?.dispose();
      floorTex.dispose();
      renderer.dispose();
    };
  }, []);

  // Bangun ulang objek mockup saat tipe atau rasio format poster berubah
  useEffect(() => {
    const st = stateRef.current;
    if (!st.scene) return;

    if (!st.posterTex && canvasRef?.current) {
      st.posterTex = new THREE.CanvasTexture(canvasRef.current);
      st.posterTex.colorSpace = THREE.SRGBColorSpace;
      st.posterTex.anisotropy = 8;
    }
    if (st.posterTex) {
      st.posterTex.needsUpdate = true;
    }

    if (st.mockupGroup) {
      st.scene.remove(st.mockupGroup);
    }

    const emissiveInt = STUDIO_LIGHTS[lightMode]?.emissiveInt ?? 0.12;
    const grp = buildMockupGroup(mockupType, aspect, st.posterTex, emissiveInt);
    st.mockupGroup = grp;
    st.scene.add(grp);
    applyShading(grp, shadingMode, emissiveInt);
    setStats((p) => ({ ...p, ...getStats(grp) }));

    // Sesuaikan titik target kamera agar pas di tengah objek
    const targetY = mockupType === 'billboard' ? 3.2 : 2.1;
    st.controls?.target.set(0, targetY, 0);
    st.controls?.update();
  }, [mockupType, aspect]);

  // Sinkronisasi LIVE CanvasTexture setiap kali poster diedit di sisi kiri!
  useEffect(() => {
    const st = stateRef.current;
    if (st.posterTex) {
      st.posterTex.needsUpdate = true;
    }
  }, [canvasVersion]);

  // Update Pencahayaan Studio
  useEffect(() => {
    const st = stateRef.current;
    if (!st.scene || !st.lights) return;
    const cfg = STUDIO_LIGHTS[lightMode] || STUDIO_LIGHTS.exhibition;
    st.scene.background = new THREE.Color(cfg.bg);
    st.scene.fog = new THREE.FogExp2(cfg.bg, 0.045);
    if (st.floor?.material) {
      st.floor.material.color.setHex(cfg.floor);
    }
    st.lights.ambientLight.intensity = cfg.ambientInt;
    st.lights.dirLight.color.setHex(cfg.dirColor);
    st.lights.dirLight.intensity = cfg.dirInt;
    st.lights.spotLight.intensity = cfg.spotInt;
    if (st.mockupGroup) {
      applyShading(st.mockupGroup, shadingMode, cfg.emissiveInt);
    }
  }, [lightMode, shadingMode]);

  useEffect(() => {
    if (stateRef.current.controls) {
      stateRef.current.controls.autoRotate = autoRotate;
      stateRef.current.controls.autoRotateSpeed = 1.25;
    }
  }, [autoRotate]);

  const handleResetCam = () => {
    const st = stateRef.current;
    if (!st.camera || !st.controls) return;
    const targetY = mockupType === 'billboard' ? 3.2 : 2.1;
    st.camera.position.set(3.2, targetY + 0.6, 6.2);
    st.controls.target.set(0, targetY, 0);
    st.controls.update();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Bar Pilih Jenis Mockup 3D */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {MOCKUP_TYPES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMockupType(m.id)}
              className={`admin-btn admin-btn-sm ${mockupType === m.id ? 'admin-btn-primary' : 'admin-btn-ghost'}`}
            >
              <Box className="ic-sm" />
              <span>{m.label}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="admin-btn admin-btn-ghost admin-btn-sm"
            title="Putar otomatis 360°"
          >
            {autoRotate ? <Pause className="ic-sm" /> : <Play className="ic-sm" />}
          </button>
          <button
            type="button"
            onClick={handleResetCam}
            className="admin-btn admin-btn-ghost admin-btn-sm"
            title="Reset Kamera 3D"
          >
            <RotateCcw className="ic-sm" />
          </button>
        </div>
      </div>

      {/* Viewport WebGL 3D */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 450,
          borderRadius: 16,
          overflow: 'hidden',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          background: '#0f172a',
        }}
      >
        <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

        {/* HUD Telemetri WebGL */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            background: 'rgba(15, 23, 42, 0.78)',
            backdropFilter: 'blur(8px)',
            color: '#e2e8f0',
            padding: '7px 11px',
            borderRadius: 10,
            fontSize: 10.5,
            fontFamily: 'ui-monospace, SFMono-Regular, monospace',
            lineHeight: 1.45,
            border: '1px solid rgba(255,255,255,0.1)',
            pointerEvents: 'none',
          }}
        >
          <div style={{ color: '#38bdf8', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Cpu size={12} /> WebGL 2.0 · Dynamic CanvasTexture
          </div>
          <div>
            FPS: <strong style={{ color: '#34d399' }}>{stats.fps}</strong> · V:{stats.vertices} · Tri:{stats.triangles}
          </div>
          <div style={{ color: '#fbbf24' }}>
            Tex: {format?.w || 1080}×{format?.h || 1440} px · Live Sync
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 10,
            left: 10,
            background: 'rgba(15, 23, 42, 0.7)',
            color: '#cbd5e1',
            padding: '4px 10px',
            borderRadius: 999,
            fontSize: 10.5,
            pointerEvents: 'none',
          }}
        >
          Drag: Putar 360° · Scroll: Zoom · Edit teks/filter kiri → 3D ikut berubah live!
        </div>
      </div>

      {/* Kontrol Pencahayaan & Mode Shading WebGL */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 8,
          background: 'rgba(248, 250, 252, 0.85)',
          padding: 10,
          borderRadius: 12,
          border: '1px solid #e2e8f0',
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 5 }}>
            Pencahayaan Studio (Lighting)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {Object.entries(STUDIO_LIGHTS).map(([key, cfg]) => {
              const Icon = cfg.icon;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLightMode(key)}
                  className={`admin-btn admin-btn-sm ${lightMode === key ? 'admin-btn-primary' : 'admin-btn-ghost'}`}
                  style={{ fontSize: 11, padding: '4px 8px' }}
                >
                  <Icon size={12} />
                  <span>{cfg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Layers size={12} /> Model Shading & Poligon
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {SHADING_MODES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setShadingMode(s.id)}
                className={`admin-btn admin-btn-sm ${shadingMode === s.id ? 'admin-btn-primary' : 'admin-btn-ghost'}`}
                style={{ fontSize: 11, padding: '4px 9px' }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
