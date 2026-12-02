import { playClickSound, playPulseSound, playSuccessSound } from '../sound.js';

const palette = ['#7c5cff', '#00e5ff', '#f59e0b', '#ec4899', '#22c55e', '#f97316'];

export const wheelModule = {
  id: 'wheel',
  icon: '🎡',
  title: 'چرخ گردونه انتخاب',
  color: 0x00e5ff,
  render(container) {
    let entries = ['گزینه اول', 'گزینه دوم', 'فیلم یا سریال', 'استراحت کوتاه', 'چالش جدید', 'شانس مجدد'];
    let angle = 0;
    let spinning = false;
    let lastWinnerIndex = -1;

    container.innerHTML = `
      <h2 class="module-title">🎡 چرخ گردونه انتخاب</h2>
      <p class="module-desc">گزینه‌ها رو وارد کن یا بچرخون تا یک انتخاب قطعی و بامزه برات بیرون بیاد.</p>

      <div class="wheel-layout">
        <div class="wheel-stage">
          <div class="wheel-pointer" aria-hidden="true">▼</div>
          <canvas id="wheel-canvas" width="230" height="230"></canvas>
          <button type="button" class="primary-btn" id="spin-wheel-btn">بچرخون!</button>
        </div>

        <div class="wheel-side">
          <div class="wheel-controls-row">
            <button type="button" class="secondary-btn" id="shuffle-wheel-btn">بهم زدن</button>
            <button type="button" class="secondary-btn" id="add-entry-btn">+ مورد جدید</button>
          </div>
          <input
            type="text"
            id="new-entry-input"
            class="wheel-input"
            placeholder="نام گزینه جدید را بنویس..."
            maxlength="32"
          />
          <ul class="wheel-list" id="wheel-list"></ul>
        </div>
      </div>

      <div class="result-box" id="wheel-winner-box">هنوز چرخ نچرخیده است.</div>
    `;

    const canvas = container.querySelector('#wheel-canvas');
    const ctx = canvas.getContext('2d');
    const listEl = container.querySelector('#wheel-list');
    const inputEl = container.querySelector('#new-entry-input');
    const spinBtn = container.querySelector('#spin-wheel-btn');
    const winnerBox = container.querySelector('#wheel-winner-box');

    function drawWheel() {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = 104;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (entries.length === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      const sliceAngle = (Math.PI * 2) / entries.length;
      entries.forEach((label, idx) => {
        const start = angle + idx * sliceAngle;
        const end = start + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = palette[idx % palette.length];
        ctx.fill();
        ctx.strokeStyle = 'rgba(7, 8, 15, 0.65)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + sliceAngle / 2);
        ctx.fillStyle = '#07080f';
        ctx.font = 'bold 12px Vazirmatn, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(label.slice(0, 12), radius - 12, 4);
        ctx.restore();
      });
    }

    function renderList() {
      listEl.innerHTML = '';
      entries.forEach((item, idx) => {
        const li = document.createElement('li');
        li.className = 'wheel-list-item';
        li.innerHTML = `
          <span>${item}</span>
          <button type="button" class="remove-chip-btn" aria-label="حذف ${item}">✕</button>
        `;
        li.querySelector('.remove-chip-btn').onclick = () => {
          playClickSound();
          entries.splice(idx, 1);
          renderList();
          drawWheel();
        };
        listEl.appendChild(li);
      });
    }

    function addEntry() {
      const val = inputEl.value.trim();
      if (!val) return;
      playClickSound();
      entries.push(val);
      inputEl.value = '';
      renderList();
      drawWheel();
    }

    container.querySelector('#add-entry-btn').onclick = addEntry;
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addEntry();
    });

    container.querySelector('#shuffle-wheel-btn').onclick = () => {
      playClickSound();
      for (let i = entries.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [entries[i], entries[j]] = [entries[j], entries[i]];
      }
      renderList();
      drawWheel();
    };

    spinBtn.onclick = () => {
      if (spinning || entries.length === 0) return;
      spinning = true;
      spinBtn.disabled = true;
      playPulseSound();

      const totalRotation = Math.PI * 6 + Math.random() * Math.PI * 4;
      const startAngle = angle;
      const duration = 2200;
      const startTime = performance.now();

      function frame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        angle = startAngle + totalRotation * eased;
        drawWheel();

        if (progress < 1) {
          requestAnimationFrame(frame);
        } else {
          spinning = false;
          spinBtn.disabled = false;
          playSuccessSound();

          // اشاره‌گر در بالای دایره (-Math.PI / 2) قرار دارد
          const slice = (Math.PI * 2) / entries.length;
          const pointerAngle = (Math.PI * 1.5 - (angle % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2);
          lastWinnerIndex = Math.floor(pointerAngle / slice) % entries.length;
          const winner = entries[lastWinnerIndex];

          winnerBox.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
              <span>🎉 برنده انتخاب شد: <strong>${winner}</strong></span>
              <button type="button" class="secondary-btn" id="remove-winner-btn">حذف این گزینه از چرخ</button>
            </div>
          `;

          const remBtn = winnerBox.querySelector('#remove-winner-btn');
          if (remBtn) {
            remBtn.onclick = () => {
              playClickSound();
              entries.splice(lastWinnerIndex, 1);
              renderList();
              drawWheel();
              winnerBox.textContent = 'گزینه حذف شد. دوباره بچرخون!';
            };
          }
        }
      }

      requestAnimationFrame(frame);
    };

    renderList();
    drawWheel();
  }
};
