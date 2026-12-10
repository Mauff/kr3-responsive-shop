// Получаем корзину из localStorage (при каждом запуске скрипта)
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Функция для сохранения корзины (чтобы не дублировать код)
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

// Функция для добавления товара
function addToCart(product) {
  // Проверяем, есть ли уже такой товар
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  
  saveCart();
  
  // Вывод сообщения (безопасно)
  const messageElement = document.querySelector('.js-message');
  if (messageElement) {
    messageElement.textContent = `Товар "${product.title}" добавлен в корзину!`;
  } else {
    console.log(`Товар "${product.title}" добавлен в корзину!`);
  }
}

// Обновление счетчика в шапке
function updateCartCount() {
  const counters = document.querySelectorAll('.cart-count');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  counters.forEach(counter => {
    counter.textContent = totalItems;
  });
}

// Функция для отрисовки корзины на странице cart.html
function renderCartPage() {
  const container = document.getElementById('cart-items-container');
  const totalElement = document.getElementById('cart-total-price');
  
  // Если мы не на странице корзины, ничего не делаем
  if (!container) return;

  // Очищаем контейнер безопасно
  container.textContent = '';

  // Если корзина пуста
  if (cart.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = 'Ваша корзина пока пуста.';
    container.append(emptyMessage);
    if (totalElement) totalElement.textContent = '0';
    return;
  }

  // Выводим каждый товар
  cart.forEach((item) => {
    const card = document.createElement('article');
    card.classList.add('product-card');

    const title = document.createElement('h3');
    title.textContent = item.title;

    const price = document.createElement('p');
    price.textContent = `Цена: ${item.price.toLocaleString('ru-RU')} руб.`;

    const quantity = document.createElement('p');
    quantity.textContent = `Количество: ${item.quantity}`;

    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Удалить';
    removeBtn.className = 'button button--secondary';
    
    // Важно: удаляем по ID, а не по индексу, чтобы не было багов
    removeBtn.addEventListener('click', () => {
      cart = cart.filter(cartItem => cartItem.id !== item.id);
      saveCart();
      renderCartPage(); // Перерисовываем
    });

    card.append(title, price, quantity, removeBtn);
    container.append(card);
  });

  // Считаем итоговую сумму через reduce
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (totalElement) {
    totalElement.textContent = total.toLocaleString('ru-RU');
  }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderCartPage();
});