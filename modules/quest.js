import { playSuccessSound } from '../sound.js';

const missions = [
  { code: 'NV-101', title: 'پاکسازی میز یا صفحه کار', detail: '۳ دقیقه وقت بذار و فقط چیزهایی که همین الان لازم داری رو نگه دار.' },
  { code: 'NV-204', title: 'شکار یک ایده غیرمنتظره', detail: 'یک ویدیو، مقاله یا صفحه جدید باز کن و یک نکته جالبش رو یادداشت کن.' },
  { code: 'NV-309', title: 'مکث بدون اسکرین', detail: '۵ دقیقه گوشی و مانیتور رو کنار بذار و نفس عمیق بکش.' },
  { code: 'NV-412', title: 'ارسال جرقه به یک دوست', detail: 'لینک نُوا لب یا یک پیشنهاد خوب رو برای کسی که حوصله‌اش سر رفته بفرست.' },
  { code: 'NV-518', title: 'قدم ۵ دقیقه‌ای روی یک کار عقب‌افتاده', detail: 'بدون وسواس روی کامل بودن، فقط ۵ دقیقه شروعش کن.' }
];

export const questModule = {
  id: 'quest',
  icon: '🛰️',
  title: 'کد مأموریت لحظه',
  color: 0xec4899,
  render(container) {
    let lastQuestText = '';

    container.innerHTML = `
      <h2 class="module-title">🛰️ کد مأموریت لحظه</h2>
      <p class="module-desc">یک مأموریت کوتاه و فانتزی دریافت کن تا از یکنواختی لحظه خارج بشی.</p>
      <div class="result-box" id="quest-output">هنوز مأموریتی صادر نشده است.</div>
      <div class="action-row">
        <button class="primary-btn" id="issue-quest-btn">صدور مأموریت</button>
        <button class="secondary-btn" id="copy-quest-btn" type="button">کپی مأموریت</button>
      </div>
    `;

    const out = container.querySelector('#quest-output');
    const copyBtn = container.querySelector('#copy-quest-btn');

    container.querySelector('#issue-quest-btn').onclick = () => {
      const q = missions[Math.floor(Math.random() * missions.length)];
      const randNum = Math.floor(10 + Math.random() * 89);
      const fullCode = `${q.code}-${randNum}`;
      lastQuestText = `مأموریت [${fullCode}] — ${q.title}: ${q.detail}`;
      playSuccessSound();
      out.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:6px;">
          <span style="font-size:0.78rem;color:#f472b6;">کد مأموریت: ${fullCode}</span>
          <strong>${q.title}</strong>
          <small style="color:#9aa3c7;line-height:1.6;">${q.detail}</small>
        </div>
      `;
      copyBtn.textContent = 'کپی مأموریت';
    };

    copyBtn.onclick = async () => {
      if (!lastQuestText) return;
      try {
        await navigator.clipboard.writeText(lastQuestText);
        copyBtn.textContent = 'کپی شد ✓';
      } catch {
        copyBtn.textContent = 'امکان کپی نبود';
      }
    };
  }
};
