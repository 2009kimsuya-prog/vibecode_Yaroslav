export function calculateTotal(subtotal, deliveryMode, promoCode) {
  const delivery = deliveryMode === 'delivery' && subtotal < 1500 ? 250 : 0;
  const discount = promoCode === 'SLAVNA' ? Math.round(subtotal * 0.1) : 0;

  return {
    delivery,
    discount,
    total: Math.max(0, subtotal + delivery - discount),
  };
}

export function validateCheckout({ name, phone, address, deliveryMode }) {
  const errors = {};
  const normalizedPhone = phone.replace(/\D/g, '');

  if (name.trim().length < 2) {
    errors.name = 'Введите имя не короче 2 символов';
  }

  if (normalizedPhone.length !== 11) {
    errors.phone = 'Введите телефон в формате +7 999 000-00-00';
  }

  if (deliveryMode === 'delivery' && address.trim().length < 8) {
    errors.address = 'Укажите полный адрес доставки';
  }

  return errors;
}
