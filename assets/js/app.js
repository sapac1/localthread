
(function(){
  const currency = new Intl.NumberFormat(undefined, {style:'currency', currency:'USD'});

  function getCart(){
    try { return JSON.parse(localStorage.getItem('lt_cart')||'[]'); } catch(e){ return []; }
  }
  function saveCart(cart){ localStorage.setItem('lt_cart', JSON.stringify(cart)); updateCartCount(); }
  function updateCartCount(){
    const count = getCart().reduce((a,i)=>a+i.qty,0);
    document.querySelectorAll('[data-cart-count]').forEach(el=> el.textContent = count);
  }
  function addToCart(productId, size, color){
    const p = (window.PRODUCTS||[]).find(x=>x.id===productId); if(!p) return;
    const cart = getCart();
    const key = productId+'|'+(size||'')+'|'+(color||'');
    const found = cart.find(i=> i.key===key);
    if(found){ found.qty += 1; }
    else { cart.push({ key, id: productId, name: p.name, price: p.price, image: p.image, size, color, qty: 1 }); }
    saveCart(cart);
    alert('Added to cart: '+p.name);
  }
  function renderProducts(container){
    if(!container || !window.PRODUCTS) return;
    const q = new URLSearchParams(location.search);
    const cat = q.get('category');
    const search = (q.get('q')||'').toLowerCase();
    const list = window.PRODUCTS.filter(p=> (!cat || p.category===cat) && (!search || p.name.toLowerCase().includes(search)));
    container.innerHTML = list.map(p=> `
      <article class="card">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <div class="card-body">
          <h3>${p.name}</h3>
          <p class="price">${currency.format(p.price)}</p>
          <div class="options">
            <select data-size>
              ${p.sizes.map(s=>`<option value="${s}">${s}</option>`).join('')}
            </select>
            <select data-color>
              ${p.colors.map(c=>`<option value="${c}">${c}</option>`).join('')}
            </select>
          </div>
          <button class="btn" data-add data-id="${p.id}">Add to Cart</button>
        </div>
      </article>
    `).join('');
    container.querySelectorAll('[data-add]').forEach(btn=>{
      btn.addEventListener('click', e=>{
        const card = e.target.closest('.card');
        const size = card.querySelector('[data-size]').value;
        const color = card.querySelector('[data-color]').value;
        addToCart(btn.dataset.id, size, color);
      });
    });
  }
  function renderCart(container){
    if(!container) return;
    const cart = getCart();
    if(cart.length===0){ container.innerHTML = '<p>Your cart is empty.</p>'; updateCartCount(); return; }
    let subtotal = 0;
    container.innerHTML = cart.map((i, idx)=>{
      const line = i.price * i.qty; subtotal += line; 
      return `
      <div class="cart-row">
        <img src="${i.image}" alt="${i.name}">
        <div class="cart-info">
          <h4>${i.name}</h4>
          <p>Size: ${i.size||'-'} • Color: ${i.color||'-'}</p>
          <p class="price">${currency.format(i.price)}</p>
        </div>
        <div class="cart-actions">
          <input type="number" min="1" value="${i.qty}" data-qty data-index="${idx}">
          <button class="link" data-remove data-index="${idx}">Remove</button>
        </div>
        <div class="cart-line">${currency.format(line)}</div>
      </div>`;
    }).join('') + `
      <div class="cart-summary">
        <div><span>Subtotal</span><span>${currency.format(subtotal)}</span></div>
        <div><span>Tax (8%)</span><span>${currency.format(subtotal*0.08)}</span></div>
        <div class="total"><span>Total</span><span>${currency.format(subtotal*1.08)}</span></div>
        <a class="btn" href="checkout.html">Proceed to Checkout</a>
      </div>`;
    container.querySelectorAll('[data-qty]').forEach(inp=>{
      inp.addEventListener('change', e=>{
        const cart = getCart();
        const i = parseInt(inp.dataset.index,10);
        cart[i].qty = Math.max(1, parseInt(inp.value||'1',10));
        saveCart(cart); renderCart(container);
      });
    });
    container.querySelectorAll('[data-remove]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const cart = getCart();
        cart.splice(parseInt(btn.dataset.index,10),1);
        saveCart(cart); renderCart(container);
      });
    });
  }
  function renderCheckout(container){
    if(!container) return;
    const cart = getCart();
    if(cart.length===0){ container.innerHTML = '<p>Your cart is empty.</p>'; return; }
    let subtotal = cart.reduce((a,i)=> a + i.price*i.qty, 0);
    container.innerHTML = `
      <h2>Order Summary</h2>
      <ul class="summary-list">
        ${cart.map(i=>`<li>${i.qty}× ${i.name} — ${currency.format(i.price*i.qty)}</li>`).join('')}
      </ul>
      <div class="cart-summary">
        <div><span>Subtotal</span><span>${currency.format(subtotal)}</span></div>
        <div><span>Tax (8%)</span><span>${currency.format(subtotal*0.08)}</span></div>
        <div class="total"><span>Total</span><span>${currency.format(subtotal*1.08)}</span></div>
      </div>
      <form id="checkout-form">
        <div class="grid">
          <label>Full Name<input required name="name"></label>
          <label>Email<input required type="email" name="email"></label>
          <label>Phone<input name="phone"></label>
          <label>Address<input required name="address"></label>
          <label>City<input required name="city"></label>
          <label>Postal Code<input required name="zip"></label>
        </div>
        <button class="btn" type="submit">Place Order</button>
      </form>`;
    container.querySelector('#checkout-form').addEventListener('submit', (e)=>{
      e.preventDefault();
      alert('Thank you! Your order has been placed.');
      localStorage.removeItem('lt_cart');
      location.href='thank-you.html';
    });
  }

  function initHeader(){
    updateCartCount();
    const yearEl = document.querySelector('[data-year]');
    if(yearEl) yearEl.textContent = new Date().getFullYear();
    const active = document.body.getAttribute('data-page');
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.dataset.page===active) a.classList.add('active');
    });
    const menuBtn = document.querySelector('[data-menu]');
    if(menuBtn){
      menuBtn.addEventListener('click', ()=>{
        document.querySelector('header').classList.toggle('open');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    initHeader();
    renderProducts(document.querySelector('[data-products]'));
    renderCart(document.querySelector('[data-cart]'));
    renderCheckout(document.querySelector('[data-checkout]'));
    const searchForm = document.querySelector('[data-search]');
    if(searchForm){
      searchForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const q = searchForm.querySelector('input').value.trim();
        const url = new URL(location.origin + location.pathname.replace(/[^\/]*$/, 'shop.html'));
        if(q) url.searchParams.set('q', q);
        location.href = url.toString();
      });
    }
  });
})();
