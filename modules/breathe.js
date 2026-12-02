import { playPulseSound, playSuccessSound } from '../sound.js';

export const breatheModule = {
  id: 'breathe',
  icon: '🫁',
  title: 'اتاقک مکث و ریتم',
  color: 0x22c55e,
  render(container) {
    container.innerHTML = `
      <h2 class="module-title">🫁 اتاقک مکث و ریتم</h2>
      <p class="module-desc">یک مکث کوتاه برای تازه کردن ذهن و تنظیم ریتم نفس‌ها.</p>
      <div class="breath-orb" id="breath-orb" aria-hidden="true"></div>
      <div class="result-box" id="breathe-status">آماده شروع یک چرخه نفس عمیق؟</div>
      <button class="primary-btn" id="start-breathe-btn">شروع چرخه آرامش</button>
    `;

    const status = container.querySelector('#breathe-status');
    const orb = container.querySelector('#breath-orb');
    const btn = container.querySelector('#start-breathe-btn');

    btn.onclick = () => {
      btn.disabled = true;
      orb.className = 'breath-orb inhale';
      playPulseSound();
      status.textContent = '🌿 دم عمیق (۴ ثانیه)...';

      setTimeout(() => {
        status.textContent = '⏸️ مکث آرام (۳ ثانیه)...';
      }, 4000);

      setTimeout(() => {
        orb.className = 'breath-orb exhale';
        status.textContent = '🌬️ بازدم آهسته (۴ ثانیه)...';
      }, 7000);

      setTimeout(() => {
        orb.className = 'breath-orb';
        playSuccessSound();
        status.textContent = '✨ عالی بود! ذهنت الان آماده‌تره.';
        btn.disabled = false;
      }, 11000);
    };
  }
};
