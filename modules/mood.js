const moods = [
  { title: 'فرکانس تمرکز عمیق', tip: 'نور کم، ذهن شفاف و حرکت پیوسته روی یک هدف.' },
  { title: 'موج خلاقیت آزاد', tip: 'الان بهترین زمان برای ایده‌پردازی بدون قضاوته.' },
  { title: 'آرامش کهکشانی', tip: 'سرعت دنیا رو بیار پایین و فقط از لحظه لذت ببر.' },
  { title: 'انرژی ساختن', tip: 'دست به کار شو؛ حتی یک قدم کوچک هم معجزه می‌کنه.' }
];

export const moodModule = {
  id: 'mood',
  icon: '🌌',
  title: 'کارت لحظه‌ای مود',
  color: 0x00e5ff,
  render(container) {
    container.innerHTML = `
      <h2 class="module-title">🌌 کارت لحظه‌ای حال‌و‌هوا</h2>
      <p class="module-desc">وضعیت انرژی همین لحظه‌ات رو دریافت کن.</p>
      <div class="result-box" id="mood-output">آماده کشف مود الان؟</div>
      <button class="primary-btn" id="get-mood-btn">دریافت کارت مود</button>
    `;

    const out = container.querySelector('#mood-output');
    container.querySelector('#get-mood-btn').onclick = () => {
      const m = moods[Math.floor(Math.random() * moods.length)];
      out.innerHTML = `<div><strong>${m.title}</strong><br><small style="color:#9aa3c7">${m.tip}</small></div>`;
    };
  }
};
