import * as THREE from 'three';

const mount = document.querySelector('#watch3d');
let renderer, scene, camera, watchGroup, animationId;
let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;

function makeWatch() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.2, 8.7);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffe6b5, 0x17120a, 2.0));
  const key = new THREE.DirectionalLight(0xffd58a, 4.2);
  key.position.set(4, 5, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0x8c9bb7, 2.2);
  fill.position.set(-5, 1, 3); scene.add(fill);
  const rim = new THREE.PointLight(0xd79d3e, 32, 12);
  rim.position.set(-3, -2, -3); scene.add(rim);

  watchGroup = new THREE.Group();
  scene.add(watchGroup);

  const gold = new THREE.MeshStandardMaterial({ color: 0xc99b4c, metalness: 0.88, roughness: 0.23 });
  const goldLight = new THREE.MeshStandardMaterial({ color: 0xe7c77e, metalness: 0.92, roughness: 0.18 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x101114, metalness: 0.35, roughness: 0.26 });
  const dial = new THREE.MeshStandardMaterial({ color: 0x090b0d, metalness: 0.28, roughness: 0.22 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.05, roughness: 0.06, transmission: 0.12, transparent: true, opacity: 0.16, clearcoat: 1 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x171513, metalness: 0.12, roughness: 0.48 });

  // Sculpted case and bezel
  const caseMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.43, 1.43, 0.38, 96), gold);
  caseMesh.rotation.x = Math.PI / 2; watchGroup.add(caseMesh);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.105, 16, 100), goldLight);
  watchGroup.add(bezel);
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(1.27, 96), dial);
  dialFace.position.z = 0.205; watchGroup.add(dialFace);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.012, 8, 96), gold);
  innerRing.position.z = 0.22; watchGroup.add(innerRing);

  // Lugs and leather strap segments
  for (const y of [-1, 1]) {
    for (const x of [-1, 1]) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.38, 0.29), gold);
      lug.position.set(x * 0.67, y * 1.43, 0);
      lug.rotation.z = x * y * -0.23; watchGroup.add(lug);
    }
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.45, 0.22), strapMat);
    strap.position.set(0, y * 2.12, -0.015); strap.rotation.z = y * -0.015; watchGroup.add(strap);
    const strapEdge = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.39, 0.025), gold);
    strapEdge.position.set(0, y * 2.12, 0.105); watchGroup.add(strapEdge);
    for (let i = 0; i < 5; i++) {
      const stitch = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 0.018), goldLight);
      stitch.position.set(0, y * (1.65 + i * 0.2), 0.125); watchGroup.add(stitch);
    }
  }

  // Crown and pushers
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.38, 32), goldLight);
  crown.rotation.z = Math.PI / 2; crown.position.set(1.56, 0, 0); watchGroup.add(crown);
  for (let i = 0; i < 9; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.31, 0.025), gold);
    line.position.set(1.57, 0, (i - 4) * 0.035); watchGroup.add(line);
  }

  // Hour markers and minute track
  for (let i = 0; i < 60; i++) {
    const angle = i * Math.PI / 30;
    const major = i % 5 === 0;
    const marker = new THREE.Mesh(new THREE.BoxGeometry(major ? 0.055 : 0.018, major ? 0.19 : 0.07, 0.025), major ? goldLight : gold);
    marker.position.set(Math.sin(angle) * (major ? 1.04 : 1.09), Math.cos(angle) * (major ? 1.04 : 1.09), 0.245);
    marker.rotation.z = -angle; watchGroup.add(marker);
  }

  // Applied Roman-style numerals at cardinal points
  const numeralMat = new THREE.MeshStandardMaterial({ color: 0xe2c17a, metalness: 0.7, roughness: 0.3 });
  const numeralPositions = [[0, .82, 'XII'], [.82, 0, 'III'], [0, -.82, 'VI'], [-.82, 0, 'IX']];
  numeralPositions.forEach(([x,y,label]) => {
    const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 64;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#e4c57e'; ctx.font = '38px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 64, 34);
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.position.set(x, y, 0.27); sprite.scale.set(.35, .18, 1); watchGroup.add(sprite);
  });

  // Central pin and hands
  const handMat = new THREE.MeshStandardMaterial({ color: 0xf1d18a, metalness: 0.85, roughness: 0.2 });
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.57, 0.035), handMat);
  hourHand.position.set(0, 0.27, 0.29); hourHand.rotation.z = -0.55; watchGroup.add(hourHand);
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.82, 0.03), handMat);
  minuteHand.position.set(0, 0.4, 0.32); minuteHand.rotation.z = 1.2; watchGroup.add(minuteHand);
  const secondHand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.96, 0.025), new THREE.MeshStandardMaterial({color:0xb43b28, metalness:.6, roughness:.25}));
  secondHand.position.set(0, 0.46, 0.35); secondHand.rotation.z = 2.2; watchGroup.add(secondHand);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 24), goldLight);
  pin.position.z = 0.37; watchGroup.add(pin);

  const crystal = new THREE.Mesh(new THREE.CircleGeometry(1.31, 96), glass);
  crystal.position.z = 0.31; watchGroup.add(crystal);

  watchGroup.rotation.x = -0.12;
  watchGroup.rotation.y = -0.22;
  watchGroup.scale.setScalar(0.94);
  resize();
  window.addEventListener('resize', resize);
  mount.addEventListener('pointermove', (e) => {
    const r = mount.getBoundingClientRect();
    pointerX = ((e.clientX - r.left) / r.width - 0.5) * 0.8;
    pointerY = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
  });
  mount.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
  animate();
}

function resize() {
  if (!renderer || !mount) return;
  const w = mount.clientWidth || 600, h = mount.clientHeight || 600;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = w < 600 ? 9.6 : 8.7;
  camera.updateProjectionMatrix();
}
function animate() {
  animationId = requestAnimationFrame(animate);
  targetX += (pointerY * 0.55 - targetX) * 0.035;
  targetY += (pointerX * 0.65 - targetY) * 0.035;
  if (watchGroup) {
    watchGroup.rotation.x = -0.12 + targetX;
    watchGroup.rotation.y = -0.22 + targetY + Math.sin(Date.now() * 0.00045) * 0.035;
  }
  renderer.render(scene, camera);
}

try { makeWatch(); } catch (err) {
  console.error('3D scene could not start:', err);
  mount.innerHTML = '<div class="three-fallback">ÉLVAR<br><small>Interactive 3D preview requires WebGL.</small></div>';
}

// Scroll-led reveals and product movement
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-copy .reveal', { y: 34, opacity: 0, duration: 1.1, stagger: 0.14, ease: 'power3.out', delay: 0.2 });
  gsap.from('.hero-stage', { opacity: 0, scale: 0.92, duration: 1.5, ease: 'power2.out', delay: 0.25 });
  gsap.utils.toArray('.product-card').forEach((card, i) => {
    gsap.from(card, { y: 55, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 88%' }, delay: i * 0.08 });
  });
  gsap.from('.craft-image', { x: -50, opacity: 0, duration: 1.1, scrollTrigger: { trigger: '.craft', start: 'top 75%' } });
  gsap.from('.craft-copy > *', { y: 25, opacity: 0, duration: 0.8, stagger: 0.12, scrollTrigger: { trigger: '.craft-copy', start: 'top 75%' } });
  gsap.to('.hero-stage', { yPercent: 13, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  gsap.from('.manifesto h2', { y: 40, opacity: 0, duration: 1, scrollTrigger: { trigger: '.manifesto', start: 'top 75%' } });
}

// Bilingual interface
const langSwitch = document.querySelector('#langSwitch');
let currentLang = 'en';
function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-en]').forEach(el => {
    const value = el.dataset[lang];
    if (value !== undefined) el.innerHTML = value;
  });
  langSwitch.textContent = lang === 'en' ? 'عربي' : 'English';
  document.title = lang === 'en' ? 'ÉLVAR — Time, Refined' : 'ÉLVAR — الوقت بإتقان';
}
langSwitch.addEventListener('click', () => setLanguage(currentLang === 'en' ? 'ar' : 'en'));

document.querySelector('#newsletterForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = document.querySelector('#formMessage');
  msg.textContent = currentLang === 'en' ? 'Thank you. You are on the list.' : 'شكرًا لك. تمت إضافتك للقائمة.';
  e.target.reset();
});

// Simple mobile nav toggle
document.querySelector('#menuToggle').addEventListener('click', () => {
  const nav = document.querySelector('.desktop-nav');
  const open = nav.classList.toggle('mobile-open');
  nav.style.display = open ? 'flex' : '';
});
