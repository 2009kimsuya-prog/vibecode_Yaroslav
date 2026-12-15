import { categories, menuItems } from './data.js';

export function renderMenu(container, activeCategory, onAdd, onCategoryChange) {
  container.innerHTML = `
    <div class="category-tabs" role="tablist" aria-label="Категории меню">
      ${categories
        .map(
          (category) => `
            <button
              class="category-tab ${activeCategory === category.id ? 'is-active' : ''}"
              data-category="${category.id}"
              role="tab"
              aria-selected="${activeCategory === category.id}"
              aria-controls="menu-grid"
            >
              ${category.label}
            </button>
          `,
        )
        .join('')}
    </div>
    <div class="menu-grid" id="menu-grid">
      ${menuItems
        .filter(
          (item) =>
            activeCategory === 'all' || item.category === activeCategory,
        )
        .map(
          (item) => `
            <article class="menu-card">
              ${item.badge ? `<span class="card-badge">${item.badge}</span>` : ''}
              <div class="dish-art" style="--dish-accent: ${item.accent}">
                <span class="dish-emoji" aria-hidden="true">${item.emoji}</span>
                <span class="dish-shadow" aria-hidden="true"></span>
              </div>
              <div class="card-content">
                <div class="card-title-row">
                  <h3>${item.name}</h3>
                  <span>${item.weight ?? '—'}</span>
                </div>
                <p>${item.description}</p>
                <div class="card-footer">
                  <strong>${item.price.toLocaleString('ru-RU')} ₸</strong>
                  <button class="add-button" data-add="${item.id}" aria-label="Добавить ${item.name} в корзину">
                    <span aria-hidden="true">+</span>
                  </button>
                </div>
              </div>
            </article>
          `,
        )
        .join('')}
    </div>
  `;

  container.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
    onCategoryChange(button.dataset.category);
    renderMenu(container, button.dataset.category, onAdd, onCategoryChange);
    });
  });

  container.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = menuItems.find(
        (menuItem) => menuItem.id === Number(button.dataset.add),
      );
      onAdd(item);
    });
  });
}
