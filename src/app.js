import './styles.css';
import { Cart } from './cart.js';
import { initCartPanel } from './cart-panel.js';
import { menuItems } from './data.js';
import { renderMenu } from './menu.js';
import { initTasteMatch } from './taste-match.js';

const app = document.querySelector('#app');

app.innerHTML = `
  <div class="page-shell">
    <header class="site-header">
      <a class="brand" href="#top" aria-label="Славная пища — на главную">
        <span class="brand-mark">Я</span>
        <span class="brand-name">
          <strong>Славная пища</strong>
          <small>от Ярослава</small>
        </span>
      </a>

      <nav class="desktop-nav" aria-label="Главная навигация">
        <a href="#menu">Меню</a>
        <a href="#taste-match">Вкусометр</a>
        <a href="#story">О нас</a>
      </nav>

      <button class="cart-trigger" id="cart-trigger" aria-label="Открыть корзину">
        <span class="cart-icon" aria-hidden="true">↗</span>
        <span>Корзина</span>
        <span class="cart-count" id="cart-count">0</span>
      </button>
    </header>

    <main id="top">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="kicker"><span></span> Доставка по городу · 30–45 минут</p>
          <h1 id="hero-title">Готовим вкусно.<br /><em>Подаём с душой.</em></h1>
          <p class="hero-description">
            Настоящая уличная еда без скучных рецептов. Жарим, собираем и
            доставляем прямо к твоему столу.
          </p>
          <div class="hero-actions">
            <a class="button button-primary" href="#menu">
              Смотреть меню <span aria-hidden="true">↓</span>
            </a>
            <button class="button button-ghost" id="hero-match-button">
              Не знаю что заказать <span aria-hidden="true">✦</span>
            </button>
          </div>
          <div class="hero-proof" aria-label="Преимущества">
            <div><strong>4.9</strong><span>рейтинг гостей</span></div>
            <div><strong>12 мин</strong><span>средняя готовка</span></div>
            <div><strong>0%</strong><span>замороженных котлет</span></div>
          </div>
        </div>

        <div class="hero-stage" aria-label="Фирменный бургер Ярослава">
          <div class="stage-ring stage-ring-one"></div>
          <div class="stage-ring stage-ring-two"></div>
          <div class="hero-label hero-label-top">
            <span>01</span>
            Фирменный бургер
          </div>
          <div class="hero-food" aria-hidden="true">
            <span class="hero-food-shadow"></span>
            <span class="hero-food-emoji">🍔</span>
          </div>
          <div class="hero-label hero-label-bottom">
            <span>2490 ₸</span>
            Сочный · Хрустящий · Твой
          </div>
          <span class="hero-sticker" aria-hidden="true">Сделано<br />с любовью</span>
        </div>
      </section>

      <section class="marquee" aria-label="Преимущества">
        <div class="marquee-track">
          <span>Свежие продукты</span><i>✦</i>
          <span>Фирменные соусы</span><i>✦</i>
          <span>Быстрая доставка</span><i>✦</i>
          <span>Свежие продукты</span><i>✦</i>
          <span>Фирменные соусы</span><i>✦</i>
          <span>Быстрая доставка</span><i>✦</i>
        </div>
      </section>

      <section class="menu-section section" id="menu" aria-labelledby="menu-title">
        <div class="section-heading">
          <div>
            <p class="kicker kicker-dark"><span></span> Что сегодня вкусно</p>
            <h2 id="menu-title">Выбери свой вкус</h2>
          </div>
          <p class="section-intro">
            Небольшое меню, в котором нет случайных блюд. Каждое — наш любимый
            рецепт.
          </p>
        </div>
        <div id="menu-content"></div>
      </section>

      <section class="taste-section section" id="taste-match" aria-labelledby="taste-title">
        <div class="taste-copy">
          <p class="kicker"><span></span> Индивидуальная фишка</p>
          <h2 id="taste-title">Вкусометр<br /><em>Ярослава</em></h2>
          <p>
            Ответь на три коротких вопроса — и мы подберём блюдо под твоё
            настроение. Без долгого выбора и сомнений.
          </p>
          <div class="taste-stat">
            <strong>3</strong>
            <span>вопроса<br />до идеального заказа</span>
          </div>
        </div>
        <div class="taste-card" id="taste-match-content"></div>
      </section>

      <section class="story-section section" id="story" aria-labelledby="story-title">
        <div class="story-number" aria-hidden="true">Я</div>
        <div class="story-copy">
          <p class="kicker kicker-dark"><span></span> Наш подход</p>
          <h2 id="story-title">Еда как в гостях,<br />только быстрее.</h2>
        </div>
        <div class="story-text">
          <p>
            Мы начали с одного бургера и желания готовить честно. Сегодня ничего
            не изменилось: свежие продукты, понятные рецепты и внимание к каждой
            детали.
          </p>
          <a href="#menu">Заказать любимое <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="footer-brand">
        <span class="brand-mark">Я</span>
        <div><strong>Славная пища</strong><small>от Ярослава</small></div>
      </div>
      <p>Сделано с аппетитом в 2026 году.</p>
      <a href="#top">Наверх ↑</a>
    </footer>
  </div>

  <div class="drawer-backdrop" id="drawer-backdrop"></div>
  <aside class="cart-drawer" id="cart-drawer" aria-hidden="true" aria-label="Корзина">
    <div class="drawer-header">
      <div>
        <p class="kicker kicker-dark"><span></span> Твой заказ</p>
        <h2>Корзина</h2>
      </div>
      <button class="icon-button" id="close-cart" aria-label="Закрыть корзину">×</button>
    </div>
    <div id="cart-items"></div>
    <div id="cart-summary"></div>
  </aside>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

const cart = new Cart();
let activeCategory = 'all';
let toastTimeout;

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

function addToCart(item) {
  cart.add(item);
  cartPanel.render();
  showToast(`${item.name} добавлен в корзину`);
}

const cartPanel = initCartPanel({
  cart,
  menuItems,
  onOrderComplete: (orderNumber) => {
    showToast(`Заказ ${orderNumber} принят! Скоро свяжемся с вами.`);
  },
});

renderMenu(
  document.querySelector('#menu-content'),
  activeCategory,
  addToCart,
  (category) => {
    activeCategory = category;
  },
);

initTasteMatch({
  container: document.querySelector('#taste-match-content'),
  menuItems,
  onAdd: addToCart,
});

document.querySelector('#hero-match-button').addEventListener('click', () => {
  document.querySelector('#taste-match').scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('#cart-trigger').addEventListener('click', cartPanel.open);
