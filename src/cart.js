export class Cart {
  constructor(items = []) {
    this.items = new Map(items.map((item) => [item.id, { ...item }]));
  }

  add(item) {
    const current = this.items.get(item.id);
    this.items.set(item.id, {
      ...item,
      quantity: current ? current.quantity + 1 : 1,
    });
  }

  remove(id) {
    const current = this.items.get(id);
    if (!current) return;

    if (current.quantity === 1) {
      this.items.delete(id);
    } else {
      this.items.set(id, { ...current, quantity: current.quantity - 1 });
    }
  }

  clear() {
    this.items.clear();
  }

  get entries() {
    return [...this.items.values()];
  }

  get count() {
    return this.entries.reduce((sum, item) => sum + item.quantity, 0);
  }

  get subtotal() {
    return this.entries.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
  }
}
