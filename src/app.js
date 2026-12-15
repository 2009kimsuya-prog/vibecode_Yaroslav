import './styles.css';
import { Cart } from './cart.js';
import { calculateTotal, validateCheckout } from './checkout.js';
import { menuItems } from './data.js';
import { renderMenu } from './menu.js';

const cart = new Cart();
let activeCategory = 'all';
let deliveryMode = 'delivery';
let promoCode = '';

const app = document.querySelector('#app');

app.innerHTML = `
  <header class="site-header">
    <a class="brand" href="#top" aria-label="Славная пища — на главную">
      <span class="brand-mark">Я</span>
      <span>
        <strong>Славная пища</strong>
        <small>от Ярослава</small>
      </span>
    </a>
    <nav aria-label="Главная навигация">
      <a href="#menu">Меню</a>
      <a href="#about">О нас</a>
      <button class="cart-trigger" id="cart-trigger" aria-label="Открыть корзину">
        Корзина <span id="cart-count">0</span>
      </button>
    </nav>
  </header>

  <main id="top">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">Доставка за 30–45 минут</span>
        <h1>Еда, от которой<br /><em>становится славно.</em></h1>
        <p>Сочные бургеры, хрустящие закуски и домашние напитки. Готовим после заказа — быстро и с душой.</p>
        <a class="primary-button" href="#menu">Выбрать блюдо <span>→</span></a>
        <div class="hero-benefits">
          <span>✓ Свежие продукты</span>
          <span>✓ Бесплатно от 1 500 ₽</span>
        </div>
      </div>
      <div class="hero-visual" aria-hidden="true">
        <div class="hero-glow"></div>
        <div class="hero-burger">🍔</div>
        <span class="floating-note note-one">Свежо!</span>
        <span class="floating-note note-two">🔥 Хит</span>
      </div>
    </section>

    <section class="menu-section" id="menu">
      <div class="section-heading">
        <div>
          <span class="eyebrow">Выберите своё</span>
          <h2>Меню на сегодня</h2>
        </div>
        <p>Простые продукты, яркий вкус и никаких лишних слов.</p>
      </div>
      <div id="menu-content"></div>
    </section>

    <section class="about-section" id="about">
      <div class="about-number">01</div>
      <div>
        <span class="eyebrow">Наша история</span>
        <h2>Готовим как для себя</h2>
      </div>
      <p>Ярослав начинал с маленькой кухни и одного рецепта бургера. Сегодня команда готовит так же — с вниманием к каждой детали.</p>
    </section>
  </main>

  <footer>
    <div class="brand footer-brand">
      <span class="brand-mark">Я</span>
      <span><strong>Славная пища</strong><small>от Ярослава</small></span>
    </div>
    <p>© 2026 Славная пища. Сделано с аппетитом.</p>
  </footer>

  <div class="drawer-backdrop" id="drawer-backdrop"></div>
  <aside class="cart-drawer" id="cart-drawer" aria-hidden="true" aria-label="Корзина">
    <div class="drawer-header">
      <div>
        <span class="eyebrow">Ваш заказ</span>
        <h2>Корзина</h2>
      </div>
      <button class="icon-button" id="close-cart" aria-label="Закрыть корзину">×</button>
    </div>
    <div class="cart-items" id="cart-items"></div>
    <div class="cart-summary" id="cart-summary"></div>
  </aside>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

const menuContent = document.querySelector('#menu-content');
const cartDrawer = document.querySelector('#cart-drawer');
const drawerBackdrop = document.querySelector('#drawer-backdrop');
const cartItems = document.querySelector('#cart-items');
const cartSummary = document.querySelector('#cart-summary');
const toast = document.querySelector('#toast');
let toastTimeout;

function openCart() {
  cartDrawer.classList.add('is-open');
  drawerBackdrop.classList.add('is-visible');
  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeCart() {
  cartDrawer.classList.remove('is-open');
  drawerBackdrop.classList.remove('is-visible');
  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function renderCart() {
  document.querySelector('#cart-count').textContent = cart.count;

  if (cart.entries.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span aria-hidden="true">🍽️</span>
        <h3>Пока пусто</h3>
        <p>Добавьте что-нибудь вкусное из меню.</p>
      </div>
    `;
    cartSummary.innerHTML = '';
    return;
  }

  cartItems.innerHTML = cart.entries
    .map(
      (item) => `
        <div class="cart-item">
          <span class="cart-item-emoji" aria-hidden="true">${item.emoji}</span>
          <div class="cart-item-info">
            <strong>${item.name}</strong>
            <span>${item.price} ₽</span>
          </div>
          <div class="quantity-control">
            <button data-remove="${item.id}" aria-label="Уменьшить количество">−</button>
            <span>${item.quantity}</span>
            <button data-add-cart="${item.id}" aria-label="Увеличить количество">+</button>
          </div>
        </div>
      `,
    )
    .join('');

  const totals = calculateTotal(cart.subtotal, deliveryMode, promoCode);
  cartSummary.innerHTML = `
    <div class="delivery-switch" aria-label="Способ получения">
      <button class="${deliveryMode === 'delivery' ? 'is-active' : ''}" data-mode="delivery">Доставка</button>
      <button class="${deliveryMode === 'pickup' ? 'is-active' : ''}" data-mode="pickup">Самовывоз</button>
    </div>
    <form class="checkout-form" id="checkout-form" novalidate>
      <label>
        Имя
        <input name="name" autocomplete="name" placeholder="Например, Анна" />
        <span class="field-error" data-error="name"></span>
      </label>
      <label>
        Телефон
        <input name="phone" inputmode="tel" autocomplete="tel" placeholder="+7 999 000-00-00" />
        <span class="field-error" data-error="phone"></span>
      </label>
      <label class="${deliveryMode === 'pickup' ? 'is-hidden' : ''}" id="address-field">
        Адрес доставки
        <input name="address" autocomplete="street-address" placeholder="Улица, дом, квартира" />
        <span class="field-error" data-error="address"></span>
      </label>
      <div class="promo-row">
        <input name="promo" value="${promoCode}" placeholder="Промокод" aria-label="Промокод" />
        <button type="button" id="apply-promo">Применить</button>
      </div>
      <p class="promo-message" id="promo-message"></p>
      <div class="total-lines">
        <div><span>Сумма</span><strong>${cart.subtotal} ₽</strong></div>
        <div><span>Доставка</span><strong>${totals.delivery ? `${totals.delivery} ₽` : 'Бесплатно'}</strong></div>
        ${totals.discount ? `<div class="discount-line"><span>Скидка SLAVNA</span><strong>−${totals.discount} ₽</strong></div>` : ''}
        <div class="grand-total"><span>Итого</span><strong>${totals.total} ₽</strong></div>
      </div>
      <button class="checkout-button" type="submit">Оформить заказ</button>
    </form>
  `;

  cartItems.querySelectorAll('[data-remove]').forEach((button) => {
    button.addEventListener('click', () => {
      cart.remove(Number(button.dataset.remove));
      renderCart();
    });
  });

  cartItems.querySelectorAll('[data-add-cart]').forEach((button) => {
    const item = menuItems.find(
      (menuItem) => menuItem.id === Number(button.dataset.addCart),
    );
    button.addEventListener('click', () => {
      cart.add(item);
      renderCart();
    });
  });

  cartSummary.querySelectorAll('[data-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      deliveryMode = button.dataset.mode;
      renderCart();
    });
  });

  document.querySelector('#apply-promo').addEventListener('click', () => {
    const input = cartSummary.querySelector('[name="promo"]');
    const normalizedCode = input.value.trim().toUpperCase();

    if (normalizedCode === 'SLAVNA') {
      promoCode = normalizedCode;
      renderCart();
      const message = document.querySelector('#promo-message');
      message.textContent = 'Промокод применён: скидка 10%';
      message.className = 'promo-message is-success';
    } else {
      promoCode = '';
      const message = document.querySelector('#promo-message');
      message.textContent = 'Промокод не найден';
      message.className = 'promo-message is-error';
    }
  });

  document.querySelector('#checkout-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = {
      name: String(form.get('name') ?? ''),
      phone: String(form.get('phone') ?? ''),
      address: String(form.get('address') ?? ''),
      deliveryMode,
    };
    const errors = validateCheckout(values);

    event.currentTarget.querySelectorAll('.field-error').forEach((element) => {
      element.textContent = '';
    });
    event.currentTarget.querySelectorAll('input').forEach((input) => {
      input.classList.remove('is-invalid');
    });

    Object.entries(errors).forEach(([field, message]) => {
      const error = event.currentTarget.querySelector(`[data-error="${field}"]`);
      const input = event.currentTarget.elements[field];
      error.textContent = message;
      input.classList.add('is-invalid');
    });

    if (Object.keys(errors).length > 0) return;

    const orderNumber = `SP-${Math.floor(1000 + Math.random() * 9000)}`;
    cart.clear();
    promoCode = '';
    renderCart();
    closeCart();
    showToast(`Заказ ${orderNumber} принят! Скоро свяжемся с вами.`);
  });
}

function addToCart(item) {
  cart.add(item);
  renderCart();
  showToast(`${item.name} добавлен в корзину`);
}

renderMenu(menuContent, activeCategory, addToCart);
renderCart();

document.querySelector('#cart-trigger').addEventListener('click', openCart);
document.querySelector('#close-cart').addEventListener('click', closeCart);
drawerBackdrop.addEventListener('click', closeCart);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeCart();
});
