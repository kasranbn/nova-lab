import { playClickSound, playPulseSound, playSuccessSound } from '../sound.js';

const unitTypes = [
  { id: 'orb', name: 'گوی نئونی', symbol: '✦', color: '#00e5ff', speed: 1.7, power: 14 },
  { id: 'titan', name: 'تایتان بنفش', symbol: '◈', color: '#a78bfa', speed: 1.2, power: 22 },
  { id: 'spark', name: 'جرقه طلایی', symbol: '⚡', color: '#fbbf24', speed: 2.3, power: 11 }
];

export const arenaModule = {
  id: 'arena',
  icon: '⚔️',
  title: 'آرنای ترسیم و نبرد',
  color: 0xff4d6d,
  render(container) {
    container.innerHTML = `
      <h2 class="module-title">⚔️ آرنای ترسیم و نبرد</h2>
      <p class="module-desc">با موس یا انگشت روی بوم خط بکش تا مانع/مسیر بسازی و واحدها رو رها کن تا با هم درگیر بشن!</p>

      <div class="arena-toolbar">
        <div class="arena-unit-picker" id="arena-unit-picker"></div>
        <div class="arena-stats">
          <span>واحدها: <strong id="arena-count">0</strong></span>
          <span>برخوردها: <strong id="arena-clashes">0</strong></span>
        </div>
      </div>

      <canvas id="arena-canvas" class="arena-canvas" width="560" height="270"></canvas>

      <div class="action-row">
        <button class="primary-btn" id="spawn-wave-btn" type="button">رها کردن موج جدید</button>
        <button class="secondary-btn" id="clear-arena-btn" type="button">پاک کردن بوم</button>
      </div>
    `;

    const canvas = container.querySelector('#arena-canvas');
    const ctx = canvas.getContext('2d');
    const pickerEl = container.querySelector('#arena-unit-picker');
    const countEl = container.querySelector('#arena-count');
    const clashesEl = container.querySelector('#arena-clashes');

    let selectedUnit = unitTypes[0];
    let walls = [];
    let currentStroke = null;
    let units = [];
    let particles = [];
    let clashes = 0;
    let isDrawing = false;
    let animId = null;

    unitTypes.forEach((u, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `unit-chip ${idx === 0 ? 'active' : ''}`;
      btn.textContent = `${u.symbol} ${u.name}`;
      btn.onclick = () => {
        playClickSound();
        selectedUnit = u;
        pickerEl.querySelectorAll('.unit-chip').forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
      };
      pickerEl.appendChild(btn);
    });

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    }

    function spawnUnit(x, y, type = selectedUnit) {
      const angle = Math.random() * Math.PI * 2;
      units.push({
        x,
        y,
        vx: Math.cos(angle) * type.speed,
        vy: Math.sin(angle) * type.speed,
        r: 10,
        hp: 60,
        symbol: type.symbol,
        color: type.color,
        power: type.power
      });
      updateStats();
    }

    function spawnWave() {
      playPulseSound();
      for (let i = 0; i < 6; i++) {
        const type = unitTypes[i % unitTypes.length];
        spawnUnit(
          40 + Math.random() * (canvas.width - 80),
          40 + Math.random() * (canvas.height - 80),
          type
        );
      }
    }

    function burst(x, y, color) {
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 0.8 + Math.random() * 2.2;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 24,
          color
        });
      }
    }

    function updateStats() {
      countEl.textContent = String(units.length);
      clashesEl.textContent = String(clashes);
    }

    canvas.addEventListener('pointerdown', (e) => {
      isDrawing = true;
      const pt = getPos(e);
      currentStroke = [pt];
      walls.push(currentStroke);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isDrawing || !currentStroke) return;
      const pt = getPos(e);
      const last = currentStroke[currentStroke.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) > 6) {
        currentStroke.push(pt);
      }
    });

    const stopDrawing = () => {
      if (isDrawing && currentStroke && currentStroke.length === 1) {
        // اگر فقط یک کلیک کوتاه بود، در همان نقطه یک واحد رها کن
        const pt = currentStroke[0];
        walls.pop();
        spawnUnit(pt.x, pt.y, selectedUnit);
        playClickSound();
      }
      isDrawing = false;
      currentStroke = null;
    };

    window.addEventListener('pointerup', stopDrawing);

    container.querySelector('#spawn-wave-btn').onclick = spawnWave;
    container.querySelector('#clear-arena-btn').onclick = () => {
      playClickSound();
      walls = [];
      units = [];
      particles = [];
      clashes = 0;
      updateStats();
    };

    function distToSegment(px, py, x1, y1, x2, y2) {
      const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
      if (l2 === 0) return Math.hypot(px - x1, py - y1);
      let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
      t = Math.max(0, Math.min(1, t));
      return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
    }

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // رسم خطوط کشیده‌شده توسط کاربر
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
      ctx.shadowColor = 'rgba(0, 229, 255, 0.45)';
      ctx.shadowBlur = 10;

      for (const stroke of walls) {
        if (stroke.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (let i = 1; i < stroke.length; i++) {
          ctx.lineTo(stroke[i].x, stroke[i].y);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // حرکت واحدها و برخورد با دیوارها
      for (const u of units) {
        u.x += u.vx;
        u.y += u.vy;

        if (u.x < u.r || u.x > canvas.width - u.r) {
          u.vx *= -1;
          u.x = Math.max(u.r, Math.min(canvas.width - u.r, u.x));
        }
        if (u.y < u.r || u.y > canvas.height - u.r) {
          u.vy *= -1;
          u.y = Math.max(u.r, Math.min(canvas.height - u.r, u.y));
        }

        for (const stroke of walls) {
          for (let i = 0; i < stroke.length - 1; i++) {
            const d = distToSegment(u.x, u.y, stroke[i].x, stroke[i].y, stroke[i + 1].x, stroke[i + 1].y);
            if (d < u.r + 4) {
              u.vx *= -1.03;
              u.vy *= -1.03;
              const speed = Math.hypot(u.vx, u.vy);
              if (speed > 3.2) {
                u.vx = (u.vx / speed) * 3.2;
                u.vy = (u.vy / speed) * 3.2;
              }
              u.x += u.vx * 1.5;
              u.y += u.vy * 1.5;
              break;
            }
          }
        }
      }

      // برخورد بین واحدها و نبرد کوتاه
      for (let i = 0; i < units.length; i++) {
        for (let j = i + 1; j < units.length; j++) {
          const a = units[i];
          const b = units[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < a.r + b.r) {
            const nx = dx / dist;
            const ny = dy / dist;
            const tempVx = a.vx;
            const tempVy = a.vy;
            a.vx = b.vx;
            a.vy = b.vy;
            b.vx = tempVx;
            b.vy = tempVy;

            a.x -= nx * 2;
            a.y -= ny * 2;
            b.x += nx * 2;
            b.y += ny * 2;

            if (a.color !== b.color) {
              a.hp -= b.power;
              b.hp -= a.power;
              clashes += 1;
              burst((a.x + b.x) / 2, (a.y + b.y) / 2, '#ff4d6d');
              playClickSound();
            }
          }
        }
      }

      const prevLen = units.length;
      units = units.filter((u) => u.hp > 0);
      if (units.length !== prevLen) {
        updateStats();
        if (units.length <= 1 && prevLen > 1) {
          playSuccessSound();
        }
      }

      // رسم واحدها
      for (const u of units) {
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.r, 0, Math.PI * 2);
        ctx.fillStyle = u.color;
        ctx.fill();

        ctx.fillStyle = '#07080f';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(u.symbol, u.x, u.y + 0.5);
      }

      // رسم ذرات برخورد
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 24);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        ctx.globalAlpha = 1;
        if (p.life <= 0) particles.splice(i, 1);
      }

      animId = requestAnimationFrame(step);
    }

    spawnWave();
    step();

    // پاکسازی در صورت تغییر ماژول
    const observer = new MutationObserver(() => {
      if (!container.contains(canvas)) {
        cancelAnimationFrame(animId);
        window.removeEventListener('pointerup', stopDrawing);
        observer.disconnect();
      }
    });
    observer.observe(container.parentElement || document.body, { childList: true, subtree: true });
  }
};
