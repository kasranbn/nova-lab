import { playPulseSound } from '../sound.js';

const moods = [
  {
    title: 'فرکانس تمرکز عمیق',
    tip: 'نور کم، ذهن شفاف و حرکت پیوسته روی یک هدف.',
    vibe: 'Deep Focus'
  },
  {
    title: 'موج خلاقیت آزاد',
    tip: 'الان بهترین زمان برای ایده‌پردازی بدون قضاوته.',
    vibe: 'Creative Flow'
  },
  {
    title: 'آرامش کهکشانی',
    tip: 'سرعت دنیا رو بیار پایین و فقط از لحظه لذت ببر.',
    vibe: 'Cosmic Calm'
  },
  {
    title: 'انرژی ساختن',
    tip: 'دست به کار شو؛ حتی یک قدم کوچک هم معجزه می‌کنه.',
    vibe: 'Builder Mode'
  }
];

export const moodModule = {
  id: 'mood',
  icon: '🌌',
  title: 'کارت لحظه‌ای مود',
  color: 0x00e5ff,
  render(container) {
    let lastMoodText = '';

    container.innerHTML = `
      <h2 class="module-title">🌌 کارت لحظه‌ای حال‌و‌هوا</h2>
      <p class="module-desc">وضعیت انرژی همین لحظه‌ات رو دریافت کن و صحنه سه‌بعدی رو باهاش هماهنگ کن.</p>
      <div class="result-box" id="mood-output">آماده کشف مود الان؟</div>
      <div class="action-row">
        <button class="primary-btn" id="get-mood-btn">دریافت کارت مود</button>
        <button class="secondary-btn" id="copy-mood-btn" type="button">کپی کارت</button>
      </div>
    `;

    const out = container.querySelector('#mood-output');
    const copyBtn = container.querySelector('#copy-mood-btn');

    container.querySelector('#get-mood-btn').onclick = () => {
      const m = moods[Math.floor(Math.random() * moods.length)];
      lastMoodText = `${m.title} — ${m.tip}`;
      playPulseSound();
      out.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:6px;">
          <span style="font-size:0.78rem;color:#00e5ff;letter-spacing:0.5px;">${m.vibe}</span>
          <strong>${m.title}</strong>
          <small style="color:#9aa3c7;line-height:1.6;">${m.tip}</small>
        </div>
      `;
      copyBtn.textContent = 'کپی کارت';
    };

    copyBtn.onclick = async () => {
      if (!lastMoodText) return;
      try {
        await navigator.clipboard.writeText(lastMoodText);
        copyBtn.textContent = 'کپی شد ✓';
      } catch {
        copyBtn.textContent = 'امکان کپی نبود';
      }
    };
  }
};
