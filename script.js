const products = [
  { id: 1, name: 'Wireless Earbuds', category: 'electronics', price: 39.99, rating: 4.4, image: 'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?auto=format&fit=crop&w=800&q=80' },
  { id: 2, name: 'Smart Watch', category: 'electronics', price: 79.99, rating: 4.2, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
  { id: 3, name: 'Men\'s Casual Shirt', category: 'fashion', price: 24.5, rating: 4.1, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80' },
  { id: 4, name: 'Women\'s Handbag', category: 'fashion', price: 54.9, rating: 4.5, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80' },
  { id: 5, name: 'Air Fryer', category: 'home', price: 99.0, rating: 4.6, image: 'https://images.unsplash.com/photo-1585515656231-d0f66f43f45f?auto=format&fit=crop&w=800&q=80' },
  { id: 6, name: 'Ceramic Dinner Set', category: 'home', price: 32.0, rating: 4.0, image: 'https://images.unsplash.com/photo-1603199766980-a7f0c5c6f0af?auto=format&fit=crop&w=800&q=80' },
  { id: 7, name: 'Productivity Planner', category: 'books', price: 14.99, rating: 4.3, image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80' },
  { id: 8, name: 'Data Science Handbook', category: 'books', price: 29.99, rating: 4.7, image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80' },
  { id: 9, name: 'Bluetooth Speaker', category: 'electronics', price: 46.25, rating: 4.4, image: 'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=800&q=80' },
  { id: 10, name: 'Bedside Lamp', category: 'home', price: 27.0, rating: 4.2, image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80' },
];

const productGrid = document.getElementById('productGrid');
const resultInfo = document.getElementById('resultInfo');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const cartCount = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');

const cart = new Map();

function currency(value) {
  return `$${value.toFixed(2)}`;
}

function stars(rating) {
  const rounded = Math.round(rating);
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
}

function getFilteredProducts() {
  const term = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  return products.filter((product) => {
    const matchTerm = product.name.toLowerCase().includes(term);
    const matchCategory = category === 'all' || product.category === category;
    return matchTerm && matchCategory;
  });
}

function renderProducts(list) {
  if (list.length === 0) {
    productGrid.innerHTML = '<p>No products found. Try another search.</p>';
    resultInfo.textContent = 'No matching products';
    return;
  }

  resultInfo.textContent = `Showing ${list.length} product${list.length > 1 ? 's' : ''}`;

  productGrid.innerHTML = list
    .map((p) => `
      <article class="product">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <strong>${p.name}</strong>
        <small>${stars(p.rating)} (${p.rating})</small>
        <span class="badge">Deal</span>
        <div class="price">${currency(p.price)}</div>
        <button data-add="${p.id}">Add to Cart</button>
      </article>
    `)
    .join('');
}

function renderCart() {
  const items = Array.from(cart.values());

  if (items.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
    cartCount.textContent = '0';
    cartTotal.textContent = '$0.00';
    return;
  }

  const qty = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);

  cartCount.textContent = String(qty);
  cartTotal.textContent = currency(total);

  cartItems.innerHTML = items
    .map((item) => `
      <div class="cart-item">
        <strong>${item.name}</strong>
        <span>${currency(item.price)} × ${item.qty}</span>
        <button data-remove="${item.id}">Remove</button>
      </div>
    `)
    .join('');
}

function openCart() {
  cartDrawer.classList.add('open');
  overlay.classList.remove('hidden');
  cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  cartDrawer.classList.remove('open');
  overlay.classList.add('hidden');
  cartDrawer.setAttribute('aria-hidden', 'true');
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  renderProducts(getFilteredProducts());
});

categoryFilter.addEventListener('change', () => {
  renderProducts(getFilteredProducts());
});

productGrid.addEventListener('click', (event) => {
  const addBtn = event.target.closest('button[data-add]');
  if (!addBtn) return;

  const id = Number(addBtn.dataset.add);
  const product = products.find((p) => p.id === id);
  if (!product) return;

  const existing = cart.get(id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.set(id, { ...product, qty: 1 });
  }

  renderCart();
  openCart();
});

cartItems.addEventListener('click', (event) => {
  const removeBtn = event.target.closest('button[data-remove]');
  if (!removeBtn) return;

  cart.delete(Number(removeBtn.dataset.remove));
  renderCart();
});

document.getElementById('openCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (cart.size === 0) {
    alert('Your cart is empty.');
    return;
  }

  alert('Order placed successfully!');
  cart.clear();
  renderCart();
  closeCart();
});

renderProducts(products);
renderCart();
