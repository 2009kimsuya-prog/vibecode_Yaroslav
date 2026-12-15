import { calculateTotal, validateCheckout } from './checkout.js';

export function initCartPanel({ cart, menuItems, onOrderComplete }) {
  const drawer = document.querySelector('#cart-drawer');
  const backdrop = document.querySelector('#drawer-backdrop');
  const itemsContainer = document.querySelector('#cart-items');
  const summaryContainer = document.querySelector('#cart-summary');
  const countElement = document.querySelector('#cart-count');
  let deliveryMode = 'delivery';
  let promoCode = '';

  function open() {
    drawer.classList.add('is-open');
    backdrop.classList.add('is-visible');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    document.querySelector('#close-cart').focus();
  }

  function close() {
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-visible');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function renderItems() {
    countElement.textContent = cart.count;

    if (cart.entries.length === 0) {
      itemsContainer.innerHTML = `
        <div class="empty-cart">
          <span class="empty-cart-icon" aria-hidden="true">🍽️</span>
          <h3>Корзина ждёт вкусного</h3>
          <p>Добавьте блюдо из меню — и начнём готовить.</p>
          <button type="button" class="button button-dark" id="empty-cart-menu">
            Выбрать блюдо
          </button>
        </div>
      `;
      summaryContainer.innerHTML = '';
      document.querySelector('#empty-cart-menu').addEventListener('click', () => {
        close();
        document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    itemsContainer.innerHTML = cart.entries
      .map(
        (item) => `
          <article class="cart-item">
            <span class="cart-item-art" style="--item-color: ${item.accent}" aria-hidden="true">${item.emoji}</span>
            <div class="cart-item-copy">
              <h3>${item.name}</h3>
              <span>${item.price.toLocaleString('ru-RU')} ₸</span>
            </div>
            <div class="quantity-control" aria-label="Количество ${item.name}">
              <button type="button" data-remove="${item.id}" aria-label="Уменьшить количество">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-add="${item.id}" aria-label="Увеличить количество">+</button>
            </div>
          </article>
        `,
      )
      .join('');

    itemsContainer.querySelectorAll('[data-remove]').forEach((button) => {
      button.addEventListener('click', () => {
        cart.remove(Number(button.dataset.remove));
        render();
      });
    });

    itemsContainer.querySelectorAll('[data-add]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = menuItems.find(
          (menuItem) => menuItem.id === Number(button.dataset.add),
        );
        cart.add(item);
        render();
      });
    });
  }

  function renderSummary() {
    if (cart.entries.length === 0) return;

    const totals = calculateTotal(cart.subtotal, deliveryMode, promoCode);
    summaryContainer.innerHTML = `
      <div class="delivery-switch" aria-label="Способ получения">
        <button type="button" class="${deliveryMode === 'delivery' ? 'is-active' : ''}" data-mode="delivery">Доставка</button>
        <button type="button" class="${deliveryMode === 'pickup' ? 'is-active' : ''}" data-mode="pickup">Самовывоз</button>
      </div>

      <form class="checkout-form" id="checkout-form" novalidate>
        <div class="form-row">
          <label>
            Имя
            <input name="name" autocomplete="name" placeholder="Как к вам обращаться?" />
            <span class="field-error" data-error="name"></span>
          </label>
          <label>
            Телефон
            <input name="phone" inputmode="tel" autocomplete="tel" placeholder="+7 999 000-00-00" />
            <span class="field-error" data-error="phone"></span>
          </label>
        </div>
        <label class="${deliveryMode === 'pickup' ? 'is-hidden' : ''}">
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
          <div><span>Сумма заказа</span><strong>${cart.subtotal.toLocaleString('ru-RU')} ₸</strong></div>
          <div><span>Доставка</span><strong>${totals.delivery ? `${totals.delivery.toLocaleString('ru-RU')} ₸` : 'Бесплатно'}</strong></div>
          ${totals.discount ? `<div class="discount-line"><span>Скидка SLAVNA</span><strong>−${totals.discount.toLocaleString('ru-RU')} ₸</strong></div>` : ''}
          <div class="grand-total"><span>К оплате</span><strong>${totals.total.toLocaleString('ru-RU')} ₸</strong></div>
        </div>
        <button class="checkout-button" type="submit">
          Оформить заказ <span aria-hidden="true">→</span>
        </button>
      </form>
    `;

    summaryContainer.querySelectorAll('[data-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        deliveryMode = button.dataset.mode;
        render();
      });
    });

    document.querySelector('#apply-promo').addEventListener('click', () => {
      const input = summaryContainer.querySelector('[name="promo"]');
      const normalizedCode = input.value.trim().toUpperCase();

      if (normalizedCode === 'SLAVNA') {
        promoCode = normalizedCode;
        render();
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
        event.currentTarget.querySelector(`[data-error="${field}"]`).textContent =
          message;
        event.currentTarget.elements[field].classList.add('is-invalid');
      });

      if (Object.keys(errors).length > 0) return;

      const orderNumber = `SP-${Math.floor(1000 + Math.random() * 9000)}`;
      cart.clear();
      promoCode = '';
      render();
      close();
      onOrderComplete(orderNumber);
    });
  }

  function render() {
    renderItems();
    renderSummary();
  }

  document.querySelector('#close-cart').addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });

  render();

  return { open, close, render };
}
