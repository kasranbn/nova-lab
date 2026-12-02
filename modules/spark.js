import { playPulseSound } from '../sound.js';

const sparks = [
  {
    tag: 'چالش سرعت',
    text: 'یک ایده ساده رو در کمتر از ۱۰ دقیقه با ابزارهایی که همین الان دم دستت هست بساز.',
    energy: 'پرانرژی'
  },
  {
    tag: 'زاویه دید تازه',
    text: 'امروز یک کار تکراری رو برعکس یا با یک محدودیت عجیب انجام بده؛ ببین چه ایده‌ای به ذهنت می‌رسه.',
    energy: 'کنجکاو'
  },
  {
    tag: 'کاهش شلوغی',
    text: 'فقط یک کار مهم رو از لیستت انتخاب کن و بقیه رو فعلاً بذار کنار تا ذهنت سبک بشه.',
    energy: 'متمرکز'
  },
  {
    tag: 'اشتراک‌گذاری',
    text: 'یک کشف جالب، یک جمله خوب یا یک لینک باحال رو برای یک نفر که به دردش می‌خوره بفرست.',
    energy: 'ارتباطی'
  },
  {
    tag: 'آزمایش خام',
    text: 'به جای فکر کردن زیاد به کامل بودن، همین الان یک نسخه خام و ساده از ایده‌ات رو تست کن.',
    energy: 'جسورانه'
  }
];

export const sparkModule = {
  id: 'spark',
  icon: '⚡',
  title: 'جرقه ایده و چالش',
  color: 0xf59e0b,
  render(container) {
    let currentSparkText = '';

    container.innerHTML = `
      <h2 class="module-title">⚡ جرقه ایده و چالش</h2>
      <p class="module-desc">وقتی دنبال یک تلنگر کوتاه، یک چالش بامزه یا یک زاویه دید جدید برای همین لحظه‌ای.</p>
      <div class="result-box" id="spark-output">برای دریافت یک جرقه تازه، دکمه زیر رو بزن...</div>
      <div class="action-row">
        <button class="primary-btn" id="gen-spark-btn">جرقه بزن!</button>
        <button class="secondary-btn" id="copy-spark-btn" type="button">کپی چالش</button>
      </div>
    `;

    const out = container.querySelector('#spark-output');
    const copyBtn = container.querySelector('#copy-spark-btn');

    container.querySelector('#gen-spark-btn').onclick = () => {
      const item = sparks[Math.floor(Math.random() * sparks.length)];
      currentSparkText = `[${item.tag}] ${item.text}`;
      playPulseSound();
      out.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <span style="font-size:0.8rem;color:#fbbf24;">${item.tag} • ${item.energy}</span>
          <span>${item.text}</span>
        </div>
      `;
      copyBtn.textContent = 'کپی چالش';
    };

    copyBtn.onclick = async () => {
      if (!currentSparkText) return;
      try {
        await navigator.clipboard.writeText(currentSparkText);
        copyBtn.textContent = 'کپی شد ✓';
      } catch {
        copyBtn.textContent = 'امکان کپی نبود';
      }
    };
  }
};
