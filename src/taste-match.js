const questions = [
  {
    key: 'mood',
    eyebrow: 'Вопрос 1 из 3',
    title: 'Какое у тебя настроение?',
    options: [
      { value: 'comfort', label: 'Хочу уют', icon: '☁️' },
      { value: 'bold', label: 'Жду драйва', icon: '⚡' },
      { value: 'fresh', label: 'Лёгкий день', icon: '🌿' },
    ],
  },
  {
    key: 'hunger',
    eyebrow: 'Вопрос 2 из 3',
    title: 'Насколько сильный аппетит?',
    options: [
      { value: 'light', label: 'Легко перекусить', icon: '◡' },
      { value: 'normal', label: 'По-нормальному', icon: '●' },
      { value: 'huge', label: 'Очень голоден', icon: '●●●' },
    ],
  },
  {
    key: 'taste',
    eyebrow: 'Вопрос 3 из 3',
    title: 'Что выбираешь по вкусу?',
    options: [
      { value: 'classic', label: 'Классика', icon: '★' },
      { value: 'spicy', label: 'Острое', icon: '♨' },
      { value: 'sweet', label: 'Сладкое', icon: '♡' },
    ],
  },
];

const recommendations = {
  'bold-huge-spicy': 6,
  'bold-huge-classic': 2,
  'comfort-normal-classic': 1,
  'comfort-light-sweet': 7,
  'fresh-light-sweet': 8,
  'fresh-normal-classic': 4,
  'fresh-huge-classic': 3,
};

export function getRecommendation(answers) {
  const exactKey = `${answers.mood}-${answers.hunger}-${answers.taste}`;
  if (recommendations[exactKey]) return recommendations[exactKey];

  if (answers.taste === 'spicy') return 6;
  if (answers.taste === 'sweet') return answers.hunger === 'light' ? 7 : 8;
  if (answers.hunger === 'huge') return 2;
  if (answers.mood === 'fresh') return 4;
  return 1;
}

export function initTasteMatch({ container, menuItems, onAdd }) {
  let step = 0;
  const answers = {};

  function render() {
    const question = questions[step];
    const progress = ((step + 1) / questions.length) * 100;

    container.innerHTML = `
      <div class="taste-progress">
        <span style="width: ${progress}%"></span>
      </div>
      <p class="taste-eyebrow">${question.eyebrow}</p>
      <h3>${question.title}</h3>
      <div class="taste-options">
        ${question.options
          .map(
            (option) => `
              <button type="button" data-answer="${option.value}">
                <span aria-hidden="true">${option.icon}</span>
                ${option.label}
              </button>
            `,
          )
          .join('')}
      </div>
      ${step > 0 ? '<button type="button" class="taste-back" id="taste-back">← Назад</button>' : ''}
    `;

    container.querySelectorAll('[data-answer]').forEach((button) => {
      button.addEventListener('click', () => {
        answers[question.key] = button.dataset.answer;
        if (step < questions.length - 1) {
          step += 1;
          render();
        } else {
          renderResult();
        }
      });
    });

    document.querySelector('#taste-back')?.addEventListener('click', () => {
      step -= 1;
      render();
    });
  }

  function renderResult() {
    const item = menuItems.find(
      (menuItem) => menuItem.id === getRecommendation(answers),
    );

    container.innerHTML = `
      <div class="taste-result">
        <p class="taste-eyebrow">Идеальный выбор для тебя</p>
        <div class="taste-result-art" style="--item-color: ${item.accent}">
          <span aria-hidden="true">${item.emoji}</span>
        </div>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="taste-result-footer">
          <strong>${item.price.toLocaleString('ru-RU')} ₸</strong>
          <button type="button" class="button button-primary" id="taste-add">
            Добавить в корзину <span aria-hidden="true">+</span>
          </button>
        </div>
        <button type="button" class="taste-reset" id="taste-reset">Пройти ещё раз</button>
      </div>
    `;

    document.querySelector('#taste-add').addEventListener('click', () => onAdd(item));
    document.querySelector('#taste-reset').addEventListener('click', () => {
      step = 0;
      Object.keys(answers).forEach((key) => delete answers[key]);
      render();
    });
  }

  render();
}
