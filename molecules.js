/* Faint atoms and bonds drifting behind the homepage.
   Atoms are dots; any two closer than BOND px are joined by a line that fades with distance,
   so little molecules form and break apart as they drift. Colours come from the page's own
   --accent and --muted, so it follows light and dark mode. Still when reduced motion is on. */
(() => {
  'use strict';
  const canvas = document.getElementById('molecules');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');

  const BOND = 120;        // px: atoms closer than this are bonded
  const DENSITY = 26000;   // one atom per this many square px of screen
  const SPEED = 0.18;      // px per frame at most
  let W = 0, H = 0, atoms = [], colors = {}, running = false;

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    colors.accent = s.getPropertyValue('--accent').trim() || '#1F6F8B';
    colors.muted = s.getPropertyValue('--muted').trim() || '#5C6473';
    colors.alpha = dark.matches ? 0.42 : 0.30;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(18, Math.min(90, Math.round(W * H / DENSITY)));
    while (atoms.length < n) atoms.push(newAtom());
    atoms.length = n;
  }

  function newAtom() {
    const a = Math.random() * Math.PI * 2, v = SPEED * (0.3 + Math.random() * 0.7);
    return {
      x: Math.random() * W, y: Math.random() * H,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: 1.6 + Math.random() * 2.2,                 // a few heavier atoms, many light ones
      heavy: Math.random() < 0.25,
    };
  }

  function step() {
    for (const p of atoms) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1;
    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i];
      for (let j = i + 1; j < atoms.length; j++) {
        const b = atoms[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 > BOND * BOND) continue;
        ctx.globalAlpha = colors.alpha * (1 - Math.sqrt(d2) / BOND);
        ctx.strokeStyle = colors.muted;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    for (const p of atoms) {
      ctx.globalAlpha = colors.alpha * (p.heavy ? 1.6 : 1.1);
      ctx.fillStyle = p.heavy ? colors.accent : colors.muted;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.heavy ? p.r + 1 : p.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function loop() {
    if (!running) return;
    step(); draw();
    requestAnimationFrame(loop);
  }

  function play() {
    const should = !reduce.matches && !document.hidden;
    if (should && !running) { running = true; requestAnimationFrame(loop); }
    if (!should) { running = false; draw(); }
  }

  readColors(); resize(); draw(); play();
  window.addEventListener('resize', () => { resize(); if (!running) draw(); });
  document.addEventListener('visibilitychange', play);
  reduce.addEventListener('change', play);
  dark.addEventListener('change', () => { readColors(); if (!running) draw(); });
})();
