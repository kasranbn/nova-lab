import { playPulseSound } from '../sound.js';

const options = [
  'همین الان استارتش رو بزن، حتی کوچیک!',
  'یه قهوه یا چای بریز و ۱۰ دقیقه به خودت استراحت بده.',
  'گزینه جسورانه‌تر رو انتخاب کن.',
  'امروز بیخیال وسواس شو و فقط نسخه اولیه رو بساز.',
  'یه آهنگ پرانرژی بذار و بعد تصمیم بگیر.',
  'یک قدم غیرمنتظره بردار؛ امروز روزِ کشف کردنه.'
];

export const decisionModule = {
  id: 'decision',
  icon: '🎲',
  title: 'جعبه تصمیم و شانس',
  color: 0x7c5cff,
  render(container) {
    let lastResult = '';

    container.innerHTML = `
      <h2 class="module-title">🎲 جعبه تصمیم و شانس</h2>
      <p class="module-desc">بین دوراهی موندی؟ بذار هسته سه‌بعدی نُوا لب برات یه پیشنهاد لحظه‌ای رو کنه.</p>
      <div class="result-box" id="decision-output">روی دکمه زیر کلیک کن تا نتیجه ظاهر بشه...</div>
      <div class="action-row">
        <button class="primary-btn" id="spin-decision-btn">بچرخون!</button>
        <button class="secondary-btn" id="copy-decision-btn" type="button">کپی نتیجه</button>
      </div>
    `;

    const out = container.querySelector('#decision-output');
    const copyBtn = container.querySelector('#copy-decision-btn');

    container.querySelector('#spin-decision-btn').onclick = () => {
      const pick = options[Math.floor(Math.random() * options.length)];
      lastResult = pick;
      playPulseSound();
      out.textContent = `✨ ${pick}`;
      copyBtn.textContent = 'کپی نتیجه';
    };

    copyBtn.onclick = async () => {
      if (!lastResult) return;
      try {
        await navigator.clipboard.writeText(lastResult);
        copyBtn.textContent = 'کپی شد ✓';
      } catch {
        copyBtn.textContent = 'امکان کپی نبود';
      }
    };
  }
};
