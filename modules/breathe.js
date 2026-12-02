export const breatheModule = {
  id: 'breathe',
  icon: '🫁',
  title: 'اتاقک مکث و ریتم',
  color: 0x22c55e,
  render(container) {
    container.innerHTML = `
      <h2 class="module-title">🫁 اتاقک مکث و ریتم</h2>
      <p class="module-desc">یک مکث کوتاه ۴ ثانیه‌ای برای تازه کردن ذهن.</p>
      <div class="result-box" id="breathe-status">آماده شروع یک چرخه نفس عمیق؟</div>
      <button class="primary-btn" id="start-breathe-btn">شروع چرخه آرامش</button>
    `;

    const status = container.querySelector('#breathe-status');
    container.querySelector('#start-breathe-btn').onclick = () => {
      status.textContent = '🌿 دم عمیق (۴ ثانیه)...';
      setTimeout(() => { status.textContent = '⏸️ مکث آرام (۳ ثانیه)...'; }, 4000);
      setTimeout(() => { status.textContent = '🌬️ بازدم آهسته (۴ ثانیه)...'; }, 7000);
      setTimeout(() => { status.textContent = '✨ عالی بود! ذهنت الان آماده‌تره.'; }, 11000);
    };
  }
};
