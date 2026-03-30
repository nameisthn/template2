
/* ── Build timeline rows ── */
(function buildTimeline() {
  const tbody = document.getElementById('timeline');
  let hour = 6, minute = 0;

  while (!(hour === 24 && minute === 0)) {
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    const ampm        = hour < 12 ? 'AM' : 'PM';
    const timeString  = `${displayHour}:${minute === 0 ? '00' : minute} ${ampm}`;

    const row = document.createElement('tr');
    if (minute === 0) row.classList.add('on-hour');

    row.innerHTML = `
      <td class="time">${timeString}</td>
      <td class="event-cell"></td>
    `;
    tbody.appendChild(row);

    minute += 30;
    if (minute === 60) { minute = 0; hour++; }
    if (hour === 24 && minute === 0) break;
  }
})();


/* ── Photo upload ── */
(function setupPhotoUpload() {
  const input = document.getElementById('photo-input');
  const wrap  = document.getElementById('couple-photo-wrap');

  if (!input || !wrap) return;

  input.addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      // Replace the dashed placeholder with the real image
      wrap.innerHTML = `<img src="${e.target.result}" alt="Couple photo" />`;
    };
    reader.readAsDataURL(file);
  });
})();


/* ── Floating sparkle hearts canvas ── */
(function setupSparkles() {
  const canvas = document.getElementById('sparkle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const GLYPHS = ['♥', '✦', '✧', '❀', '✿', '·'];
  const particles = [];

  function randomBetween(a, b) { return a + Math.random() * (b - a); }

  class Particle {
    constructor(initial = false) { this.reset(initial); }

    reset(initial = false) {
      this.x          = randomBetween(0, canvas.width);
      this.y          = initial ? randomBetween(0, canvas.height) : canvas.height + 20;
      this.size       = randomBetween(8, 22);
      this.speed      = randomBetween(0.3, 1.1);
      this.drift      = randomBetween(-0.4, 0.4);
      this.alpha      = randomBetween(0.08, 0.38);
      this.glyph      = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      this.sway       = randomBetween(0.003, 0.010);
      this.swayOffset = randomBetween(0, Math.PI * 2);
      this.age        = 0;

      const hue = Math.random() < 0.7
        ? randomBetween(330, 355)   // pink / rose
        : randomBetween(40, 50);    // gold
      const sat = randomBetween(60, 90);
      const lig = randomBetween(60, 80);
      this.color = `hsl(${hue},${sat}%,${lig}%)`;
    }

    update() {
      this.age++;
      this.y -= this.speed;
      this.x += this.drift + Math.sin(this.age * this.sway + this.swayOffset) * 0.6;
      if (this.y < -30) this.reset();
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      ctx.font        = `${this.size}px serif`;
      ctx.textAlign   = 'center';
      ctx.fillText(this.glyph, this.x, this.y);
      ctx.restore();
    }
  }

  // Spawn ambient particles
  for (let i = 0; i < 90; i++) particles.push(new Particle(true));

  // Click burst — works on both canvas and document
  document.addEventListener('click', function (e) {
    for (let i = 0; i < 14; i++) {
      const p = new Particle();
      p.x     = e.clientX + randomBetween(-30, 30);
      p.y     = e.clientY + randomBetween(-20, 20);
      p.speed = randomBetween(1.5, 3.5);
      p.alpha = randomBetween(0.5, 0.85);
      p.size  = randomBetween(14, 28);
      particles.push(p);
    }
    // Keep pool from growing unbounded
    while (particles.length > 220) particles.shift();
  });

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) { p.update(); p.draw(); }
    requestAnimationFrame(loop);
  }
  loop();
})();