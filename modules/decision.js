const options = [
  'همین الان استارتش رو بزن، حتی کوچیک!',
  'یه قهوه یا چای بریز و ۱۰ دقیقه به خودت استراحت بده.',
  'گزینه جسورانه‌تر رو انتخاب کن.',
  'امروز بیخیال وسواس شو و فقط نسخه اولیه رو بساز.',
  'یه آهنگ پرانرژی بذار و بعد تصمیم بگیر.'
];

export const decisionModule = {
  id: 'decision',
  icon: '🎲',
  title: 'جعبه تصمیم و شانس',
  color: 0x7c5cff,
  render(container) {
    container.innerHTML = `
      <h2 class="module-title">🎲 جعبه تصمیم و شانس</h2>
      <p class="module-desc">بین دوراهی موندی؟ بذار هسته سه‌بعدی نُوا لب برات یه پیشنهاد لحظه‌ای رو کنه.</p>
      <div class="result-box" id="decision-output">روی دکمه زیر کلیک کن تا نتیجه ظاهر بشه...</div>
      <button class="primary-btn" id="spin-decision-btn">بچرخون!</button>
    `;

    const out = container.querySelector('#decision-output');
    container.querySelector('#spin-decision-btn').onclick = () => {
      const pick = options[Math.floor(Math.random() * options.length)];
      out.textContent = `✨ ${pick}`;
    };
  }
};
