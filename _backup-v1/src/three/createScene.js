import * as THREE from 'three';
import { createLettersTexture } from './letters.js';
import { createProjectTexture } from './projectTexture.js';
import { cardFragment, cardVertex, skyFragment, skyVertex, swarmFragment, swarmVertex } from './shaders.js';

// Where upcoming project pictures wait before they fly to the front.
const OFFSETS = [[0, 0], [-7.5, 2.6], [3.5, -3.4], [-6, -2.8], [4.5, 3.2]];

/**
 * Starts the WebGL scene and returns a function that stops it and frees memory.
 * getProgress() must return the scroll position counted in sections.
 */
export function createScene({ canvas, name, projects, getProgress }) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.innerWidth < 760;
  const count = projects.length;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.6 : 1.5));
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders already output screen colours

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 90);
  const flatCamera = new THREE.Camera();
  const backdrop = new THREE.Scene();
  const scene = new THREE.Scene();

  const letters = createLettersTexture(name);
  const u = {
    uT: { value: 0 }, // time
    uS: { value: 0 }, // scene: 0 home, 1 about, 2 work, 3 contact
    uW: { value: 0 }, // travel through the work tunnel
    uM: { value: new THREE.Vector2() }, // pointer, -1 to 1
    uA: { value: 1 }, // aspect ratio
    uH: { value: 1 }, // height in device pixels
    uTex: { value: letters },
    uWide: { value: 1 }, // 1 desktop, 0 phone
  };

  // Background
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: skyVertex, fragmentShader: skyFragment })
  );
  sky.frustumCulled = false;
  backdrop.add(sky);

  // Particles
  const amount = small ? 24000 : 52000;
  const seeds = new Float32Array(amount * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  const swarmGeometry = new THREE.BufferGeometry();
  swarmGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(amount * 3), 3));
  swarmGeometry.setAttribute('s', new THREE.BufferAttribute(seeds, 4));
  const swarm = new THREE.Points(
    swarmGeometry,
    new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.AdditiveBlending, vertexShader: swarmVertex, fragmentShader: swarmFragment,
    })
  );
  swarm.frustumCulled = false;
  swarm.renderOrder = 2;
  scene.add(swarm);

  // Project pictures
  const cardGeometry = new THREE.PlaneGeometry(6.4, 4, 24, 12);
  const cards = projects.map((project) => {
    const mesh = new THREE.Mesh(
      cardGeometry,
      new THREE.ShaderMaterial({
        transparent: true, depthTest: false, depthWrite: false,
        uniforms: { t: { value: createProjectTexture(project) }, o: { value: 0 }, b: { value: 0 }, uT: u.uT },
        vertexShader: cardVertex, fragmentShader: cardFragment,
      })
    );
    mesh.renderOrder = 1;
    scene.add(mesh);
    return mesh;
  });

  let wide = true;
  const resize = () => {
    const w = window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wide = w >= 760;
    u.uA.value = w / h;
    u.uWide.value = wide ? 1 : 0;
    u.uH.value = h * renderer.getPixelRatio();
  };
  const pointer = { x: 0, y: 0 };
  const onPointer = (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = 1 - (e.clientY / window.innerHeight) * 2;
  };
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointer, { passive: true });

  const placeCards = (visibility, current) => {
    const scale = wide ? Math.min(1, camera.aspect / 1.75) : Math.min(0.75, camera.aspect * 1.18);
    cards.forEach((mesh, i) => {
      const d = i - current; // 0 = in front, > 0 = still ahead, < 0 = passed
      const ahead = Math.min(Math.max(d, 0), 1.4);
      const [ox, oy] = OFFSETS[i % OFFSETS.length];
      const x = wide ? 2.9 * Math.min(1, camera.aspect / 1.6) : 0;
      mesh.position.set(
        x + ox * ahead * (wide ? 1 : 0.4) + Math.min(d, 0) * 3,
        (wide ? 0.1 : 1.75) + oy * ahead,
        0.6 - d * 8 - (1 - visibility) * 6
      );
      mesh.rotation.y = (wide ? -0.16 : 0) + u.uM.value.x * 0.08;
      mesh.scale.setScalar(scale);
      const { o, b } = mesh.material.uniforms;
      o.value = visibility * (d >= 0 ? Math.exp(-d * 0.75) : Math.max(0, 1 + d * 1.7));
      b.value = Math.min(1, Math.abs(d) * 1.1);
      mesh.visible = o.value > 0.01;
    });
  };

  let progress = getProgress();
  let last = 0;
  let time = 0;
  let raf = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!calm) time += dt;
    const ease = calm ? 1 : 1 - Math.exp(-dt * 5);
    progress += (getProgress() - progress) * ease;
    const m = u.uM.value;
    m.x += (pointer.x - m.x) * ease;
    m.y += (pointer.y - m.y) * ease;

    const workEnd = 1 + count;
    const s = progress < 2 ? progress : progress < workEnd ? 2 : 2 + (progress - workEnd);
    u.uT.value = time + 12;
    u.uS.value = s;
    u.uW.value = Math.max(0, progress - 1);
    camera.position.set(calm ? 0 : m.x * 0.6, calm ? 0 : m.y * 0.35, 10);
    camera.lookAt(0, 0, -4);
    placeCards(Math.max(0, 1 - Math.abs(s - 2) * 1.7), Math.max(0, Math.min(count - 1, progress - 2)));

    renderer.clear();
    renderer.render(backdrop, flatCamera);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointer);
    letters.dispose();
    sky.geometry.dispose();
    sky.material.dispose();
    swarmGeometry.dispose();
    swarm.material.dispose();
    cardGeometry.dispose();
    cards.forEach((c) => {
      c.material.uniforms.t.value.dispose();
      c.material.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
