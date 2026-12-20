import * as THREE from "three";

const PARTICLE_COUNT = 90;
const CONNECT_DIST = 2.4;

function makeApple() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 32, 24),
    new THREE.MeshStandardMaterial({
      color: 0xc4332a,
      roughness: 0.38,
      metalness: 0.08,
    })
  );
  body.scale.set(1, 0.92, 1);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.06, 0.38, 10),
    new THREE.MeshStandardMaterial({ color: 0x6b3a1f, roughness: 0.7 })
  );
  stem.scale.set(1.4, 1.35, 1.4);
  stem.position.y = 0.92;
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x2f8a32, roughness: 0.45 })
  );
  leaf.scale.set(1.7, 0.32, 0.8);
  leaf.position.set(0.28, 1.02, 0);
  leaf.rotation.z = -0.5;
  group.add(body, stem, leaf);
  return group;
}

function pipTexture(value) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f4efe4";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#1b2430";
  const spots = {
    1: [[128, 128]],
    2: [
      [78, 78],
      [178, 178],
    ],
    3: [
      [78, 78],
      [128, 128],
      [178, 178],
    ],
    4: [
      [78, 78],
      [178, 78],
      [78, 178],
      [178, 178],
    ],
    5: [
      [78, 78],
      [178, 78],
      [128, 128],
      [78, 178],
      [178, 178],
    ],
    6: [
      [78, 70],
      [178, 70],
      [78, 128],
      [178, 128],
      [78, 186],
      [178, 186],
    ],
  };
  (spots[value] || []).forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeDie() {
  const materials = [1, 6, 2, 5, 3, 4].map(
    (n) =>
      new THREE.MeshBasicMaterial({
        map: pipTexture(n),
      })
  );
  const die = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 1.35), materials);
  die.castShadow = false;
  return die;
}

function makeCloud() {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
  });
  [
    [0, 0, 0, 0.7],
    [0.7, 0.1, 0.1, 0.55],
    [-0.65, 0.05, -0.05, 0.5],
    [0.15, 0.35, 0, 0.45],
  ].forEach(([x, y, z, s]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), mat);
    puff.position.set(x, y, z);
    group.add(puff);
  });
  return group;
}

export function createPortfolioScene(canvas, overlayCanvas) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const overlayRenderer = overlayCanvas
    ? new THREE.WebGLRenderer({
        canvas: overlayCanvas,
        antialias: true,
        alpha: true,
      })
    : null;
  if (overlayRenderer) {
    overlayRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    overlayRenderer.outputColorSpace = THREE.SRGBColorSpace;
    overlayRenderer.setClearColor(0x000000, 0);
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
  camera.position.set(0, 0.2, 8.5);

  const hemi = new THREE.HemisphereLight(0xdcefff, 0x8aa36a, 1.05);
  const sun = new THREE.DirectionalLight(0xfff1c9, 1.35);
  sun.position.set(4, 6, 3);
  scene.add(hemi, sun);

  const skyColor = new THREE.Color("#7eb6e4");
  const duskColor = new THREE.Color("#d9895b");
  const nightColor = new THREE.Color("#10192b");
  scene.background = skyColor.clone();
  scene.fog = new THREE.Fog(skyColor.clone(), 10, 26);

  const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xffe08a })
  );
  sunMesh.position.set(4.2, 2.6, -6);
  scene.add(sunMesh);

  const clouds = [makeCloud(), makeCloud(), makeCloud()];
  clouds[0].position.set(-3.4, 1.8, -4);
  clouds[1].position.set(2.6, 2.2, -5);
  clouds[2].position.set(0.4, 1.2, -3.5);
  clouds.forEach((cloud) => scene.add(cloud));

  const apple = makeApple();
  apple.position.set(2.8, 4.5, 0.8);
  apple.scale.setScalar(1.05);
  apple.visible = false;
  scene.add(apple);

  const die = makeDie();
  die.position.set(2.6, 0.15, 0.9);
  die.visible = false;
  scene.add(die);

  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  const particleVel = [];
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 14;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    particleVel.push({
      x: (Math.random() - 0.5) * 0.004,
      y: (Math.random() - 0.5) * 0.004,
      z: (Math.random() - 0.5) * 0.003,
    });
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.07,
      transparent: true,
      opacity: 0.85,
    })
  );
  scene.add(particles);

  const maxLines = PARTICLE_COUNT * 8;
  const linePositions = new Float32Array(maxLines * 6);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({
      color: 0xf7f1e4,
      transparent: true,
      opacity: 0.28,
    })
  );
  scene.add(lines);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const pointer = new THREE.Vector2();

  function onPointer(event) {
    const x = "touches" in event ? event.touches[0].clientX : event.clientX;
    const y = "touches" in event ? event.touches[0].clientY : event.clientY;
    mouse.tx = (x / window.innerWidth) * 2 - 1;
    mouse.ty = -(y / window.innerHeight) * 2 + 1;
    pointer.set(mouse.tx, mouse.ty);
  }

  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("touchmove", onPointer, { passive: true });

  function sideX() {
    return camera.aspect > 1.05 ? 3.35 : 0;
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  window.addEventListener("resize", () => {
    syncMobileChrome();
    resize();
  });
  syncMobileChrome();
  resize();

  function scrollRoot() {
    const root = document.getElementById("scroll-root");
    if (window.innerWidth < 980 && root) return root;
    return null;
  }

  function scrollProgress() {
    const root = scrollRoot();
    if (root) {
      const max = Math.max(1, root.scrollHeight - root.clientHeight);
      return Math.min(1, Math.max(0, root.scrollTop / max));
    }
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  function syncMobileChrome() {
    const header = document.querySelector(".site-header");
    if (header) {
      document.documentElement.style.setProperty("--header-h-px", `${header.offsetHeight}px`);
    }
  }

  function mixSky(t) {
    const color = skyColor.clone();
    if (t < 0.45) {
      color.lerp(duskColor, t / 0.45);
    } else {
      color.copy(duskColor).lerp(nightColor, (t - 0.45) / 0.55);
    }
    scene.background.copy(color);
    scene.fog.color.copy(color);
    const day = 1 - t;
    sun.intensity = 0.45 + day * 0.95;
    hemi.intensity = 0.55 + day * 0.5;
    sunMesh.material.color.set(t > 0.55 ? 0xdde7ff : 0xffe08a);
    sunMesh.position.y = 2.6 - t * 3.4;
    clouds.forEach((cloud, index) => {
      cloud.visible = t < 0.62;
      cloud.children.forEach((puff) => {
        puff.material.opacity = Math.max(0, 0.88 - t * 1.1);
      });
      if (!reduceMotion) cloud.position.x += 0.0015 * (index + 1);
    });
  }

  function updateApple(t, time) {
    const start = 0.18;
    const end = 0.58;
    const local = Math.min(1, Math.max(0, (t - start) / (end - start)));
    apple.visible = t > 0.08 && t < 0.5;
    if (!apple.visible) return;
    const fall = reduceMotion ? 0.55 : local;
    const startY = camera.aspect > 1.05 ? 1.85 : 1.72;
    apple.position.y = startY - fall * (camera.aspect > 1.05 ? 2.15 : 0.28);
    apple.scale.setScalar(camera.aspect > 1.05 ? 1.25 : 0.7);
    apple.position.x = sideX() + mouse.x * 0.28;
    apple.rotation.z = reduceMotion ? -0.2 : -0.2 + fall * 1.4;
    apple.rotation.y = reduceMotion ? 0.3 : time * 0.4 + mouse.x * 0.4;
  }

  function updateDie(t, time) {
    die.visible = t > 0.5;
    if (!die.visible) return;
    const appear = Math.min(1, (t - 0.48) / 0.18);
    die.position.x = sideX() + mouse.x * 0.28;
    die.position.y = (camera.aspect > 1.05 ? 0.2 : 1.58) + mouse.y * 0.2;
    die.scale.setScalar((camera.aspect > 1.05 ? 1.15 : 0.7) * (0.55 + appear * 0.55));
    if (reduceMotion) {
      die.rotation.set(0.5, 0.7, 0.15);
    } else {
      die.rotation.x = time * 0.7 + mouse.y * 0.5;
      die.rotation.y = time * 0.95 + mouse.x * 0.6;
      die.rotation.z = time * 0.25;
    }
  }

  function updateParticles() {
    const pos = particleGeo.attributes.position.array;
    if (!reduceMotion) {
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        pos[i * 3] += particleVel[i].x + mouse.x * 0.002;
        pos[i * 3 + 1] += particleVel[i].y + mouse.y * 0.002;
        pos[i * 3 + 2] += particleVel[i].z;
        if (pos[i * 3] > 7) pos[i * 3] = -7;
        if (pos[i * 3] < -7) pos[i * 3] = 7;
        if (pos[i * 3 + 1] > 5) pos[i * 3 + 1] = -5;
        if (pos[i * 3 + 1] < -5) pos[i * 3 + 1] = 5;
      }
    }
    particleGeo.attributes.position.needsUpdate = true;

    let lineCount = 0;
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      for (let j = i + 1; j < PARTICLE_COUNT; j += 1) {
        const dx = pos[i * 3] - pos[j * 3];
        const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const dist = Math.hypot(dx, dy, dz);
        if (dist < CONNECT_DIST && lineCount < maxLines) {
          const o = lineCount * 6;
          linePositions[o] = pos[i * 3];
          linePositions[o + 1] = pos[i * 3 + 1];
          linePositions[o + 2] = pos[i * 3 + 2];
          linePositions[o + 3] = pos[j * 3];
          linePositions[o + 4] = pos[j * 3 + 1];
          linePositions[o + 5] = pos[j * 3 + 2];
          lineCount += 1;
        }
      }
    }
    lineGeo.setDrawRange(0, lineCount * 2);
    lineGeo.attributes.position.needsUpdate = true;
  }

  const clock = new THREE.Clock();
  let running = true;

  function frame() {
    if (!running) return;
    const time = clock.getElapsedTime();
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    const t = scrollProgress();
    mixSky(t);
    updateApple(t, time);
    updateDie(t, time);
    updateParticles();
    camera.position.x += (mouse.x * 0.55 - camera.position.x) * 0.05;
    camera.position.y += (0.2 + mouse.y * 0.28 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
    const mobile = window.innerWidth < 980 && overlayRenderer;
    if (mobile) {
      const appleWas = apple.visible;
      const dieWas = die.visible;
      apple.visible = false;
      die.visible = false;
      renderer.render(scene, camera);
      apple.visible = appleWas;
      die.visible = dieWas;

      const stage = document.querySelector(".mobile-stage");
      const rect = stage.getBoundingClientRect();
      overlayRenderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
      camera.setViewOffset(
        window.innerWidth,
        window.innerHeight,
        rect.left,
        rect.top,
        Math.max(1, rect.width),
        Math.max(1, rect.height)
      );
      const background = scene.background;
      const fog = scene.fog;
      scene.background = null;
      scene.fog = null;
      sunMesh.visible = false;
      particles.visible = false;
      lines.visible = false;
      clouds.forEach((cloud) => {
        cloud.visible = false;
      });
      overlayRenderer.render(scene, camera);
      scene.background = background;
      scene.fog = fog;
      sunMesh.visible = true;
      particles.visible = true;
      lines.visible = true;
      camera.clearViewOffset();
    } else {
      renderer.render(scene, camera);
    }
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  if (reduceMotion) {
    const redraw = () => frame();
    window.addEventListener("scroll", redraw, { passive: true });
    document.getElementById("scroll-root")?.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("pointermove", redraw, { passive: true });
    frame();
  } else {
    frame();
  }

  return {
    destroy() {
      running = false;
    },
    getDebugState() {
      return {
        scroll: scrollProgress(),
        appleVisible: apple.visible,
        appleY: apple.position.y,
        dieVisible: die.visible,
        dieRotationY: die.rotation.y,
        sky: `#${scene.background.getHexString()}`,
      };
    },
  };
}
