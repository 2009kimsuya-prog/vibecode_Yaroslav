import test from 'node:test';
import assert from 'node:assert/strict';

import { Cart } from '../src/cart.js';
import { calculateTotal, validateCheckout } from '../src/checkout.js';

test('cart adds, increments and removes items', () => {
  const cart = new Cart();
  const burger = { id: 1, name: 'Бургер', price: 2490 };

  cart.add(burger);
  cart.add(burger);

  assert.equal(cart.count, 2);
  assert.equal(cart.subtotal, 4980);

  cart.remove(1);
  assert.equal(cart.count, 1);

  cart.remove(1);
  assert.equal(cart.entries.length, 0);
});

test('checkout applies delivery and promo discount', () => {
  const result = calculateTotal(5000, 'delivery', 'SLAVNA');

  assert.deepEqual(result, {
    delivery: 750,
    discount: 500,
    total: 5250,
  });
});

test('checkout validates required fields and phone', () => {
  const errors = validateCheckout({
    name: '',
    phone: '123',
    address: '',
    deliveryMode: 'delivery',
  });

  assert.deepEqual(Object.keys(errors).sort(), ['address', 'name', 'phone']);
});

test('pickup does not require an address', () => {
  const errors = validateCheckout({
    name: 'Анна',
    phone: '+7 999 000-00-00',
    address: '',
    deliveryMode: 'pickup',
  });

  assert.deepEqual(errors, {});
});
