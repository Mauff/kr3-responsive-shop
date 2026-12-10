// Поиск элементов на странице
const productsContainer = document.querySelector('[data-products-container]');
const searchInput = document.querySelector('#catalog-search');
const categoryFilter = document.querySelector('#category-filter');
const sortSelect = document.querySelector('#sort-select');
const catalogCount = document.querySelector('.catalog-count');
const catalogEmpty = document.querySelector('.catalog-empty');

if (!productsContainer) {
  console.warn('Контейнер товаров не найден. Проверьте data-products-container.');
}

// Состояние каталога
const catalogState = {
  query: '',
  category: 'all',
  sort: 'default'
};

// Функции подготовки данных
function searchProducts(products, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery === '') return products;
  return products.filter((product) => product.title.toLowerCase().includes(normalizedQuery));
}

function filterProductsByCategory(products, category) {
  if (category === 'all') return products;
  return products.filter((product) => product.category === category);
}

function sortProducts(products, sortType) {
  const productsCopy = [...products];
  if (sortType === 'price-asc') return productsCopy.sort((a, b) => a.price - b.price);
  if (sortType === 'price-desc') return productsCopy.sort((a, b) => b.price - a.price);
  if (sortType === 'title-asc') return productsCopy.sort((a, b) => a.title.localeCompare(b.title));
  return productsCopy;
}

function getPreparedProducts(products, state) {
  let result = [...products];
  result = searchProducts(result, state.query);
  result = filterProductsByCategory(result, state.category);
  result = sortProducts(result, state.sort);
  return result;
}

function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

// Создание карточки (С КАРТИНКОЙ)
function createProductCard(product) {
  const card = document.createElement('article');
  card.classList.add('product-card');

  // Создаем картинку
  const image = document.createElement('img');
  image.classList.add('product-card__image');
  image.src = product.image;
  image.alt = product.title;
  // Добавляем стили инлайном, чтобы картинки не растягивались
  image.style.width = '100%';
  image.style.height = '200px';
  image.style.objectFit = 'cover';
  image.style.borderRadius = '4px';

  const title = document.createElement('h3');
  title.classList.add('product-card__title');
  title.textContent = product.title;

  const description = document.createElement('p');
  description.classList.add('product-card__description');
  description.textContent = product.description || 'Описание отсутствует';

  const price = document.createElement('p');
  price.classList.add('product-card__price');
  price.textContent = formatPrice(product.price);

  const status = document.createElement('p');
  status.classList.add('product-card__status');
  status.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';

  const button = document.createElement('button');
  button.classList.add('button', 'button--primary', 'product-card__button');
  button.type = 'button';
  button.textContent = 'В корзину';
  button.dataset.action = 'add-to-cart';
  button.dataset.productId = String(product.id);

  if (!product.isAvailable) {
    button.disabled = true;
    button.textContent = 'Недоступно';
  }

  // Добавляем всё в карточку, включая картинку
  card.append(image, title, description, price, status, button);
  
  return card;
}

// Рендер
function renderProducts(productsToRender) {
  productsContainer.textContent = '';

  if (catalogCount) {
    catalogCount.textContent = `Найдено товаров: ${productsToRender.length}`;
  }

  if (catalogEmpty) {
    catalogEmpty.hidden = productsToRender.length > 0;
  }

  productsToRender.forEach((product) => {
    const card = createProductCard(product);
    productsContainer.append(card);
  });
}

function updateCatalog() {
  const preparedProducts = getPreparedProducts(products, catalogState);
  renderProducts(preparedProducts);
}

// Слушатели событий
if (searchInput) {
  searchInput.addEventListener('input', (event) => {
    catalogState.query = event.target.value;
    updateCatalog();
  });
}

if (categoryFilter) {
  categoryFilter.addEventListener('change', (event) => {
    catalogState.category = event.target.value;
    updateCatalog();
  });
}

if (sortSelect) {
  sortSelect.addEventListener('change', (event) => {
    catalogState.sort = event.target.value;
    updateCatalog();
  });
}

if (productsContainer) {
  updateCatalog(); // Первичный вывод при загрузке
}

// Делегирование событий для кнопок "В корзину"
if (productsContainer) {
  productsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="add-to-cart"]');
    if (!button) return;
    
    const productId = Number(button.dataset.productId);
    const selectedProduct = products.find((product) => product.id === productId);
    
    if (selectedProduct) {
      addToCart(selectedProduct); // <--- ВЫЗОВ ФУНКЦИИ ИЗ cart.js
    }
  });
}