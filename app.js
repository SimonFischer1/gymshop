// app.js — Shop frontend with Stripe Checkout integration
const PRODUCTS_URL = 'products.json'
let products = []
let cart = {}

function fmt(price){return price.toFixed(2) + '€'}

async function load(){
  const res = await fetch(PRODUCTS_URL)
  products = await res.json()
  renderFilters()
  renderProducts(products)
  renderSponsors()
  loadCart()
  updateCartCount()
}

function renderProducts(list){
  const container = document.querySelector('.grid')
  container.innerHTML = ''
  list.forEach(p => {
    const el = document.createElement('article')
    el.className = 'card'
    el.tabIndex = 0
    el.innerHTML = `
      <img src="${p.image}" alt="${p.name}" />
      <h4>${p.name}</h4>
      <p>${p.category}</p>
      <div class="price">${fmt(p.price)}</div>
    `
    el.addEventListener('click', ()=> openModal(p.id))
    el.addEventListener('keydown', e => { if(e.key==='Enter') openModal(p.id) })
    container.appendChild(el)
  })
}

function renderSponsors(){
  const el = document.getElementById('sponsors')
  el.innerHTML = ''
  const sponsors = products.filter(p=>p.sponsor)
  sponsors.forEach(s => {
    const box = document.createElement('div')
    box.className = 'sponsor'
    box.innerHTML = `<img src="${s.image}" alt="${s.name}" /><div><strong>${s.name}</strong><div class="price">${fmt(s.price)}</div></div>`
    box.addEventListener('click', ()=> openModal(s.id))
    el.appendChild(box)
  })
}

function renderFilters(){
  const sel = document.getElementById('category-filter')
  const cats = Array.from(new Set(products.map(p=>p.category)))
  cats.forEach(c=>{
    const o = document.createElement('option')
    o.value = c; o.textContent = c; sel.appendChild(o)
  })
  document.getElementById('search').addEventListener('input', applyFilters)
  sel.addEventListener('change', applyFilters)
}

function applyFilters(){
  const q = document.getElementById('search').value.toLowerCase()
  const cat = document.getElementById('category-filter').value
  const filtered = products.filter(p=>{
    return (cat==='all' || p.category===cat) && (p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
  })
  renderProducts(filtered)
}

function openModal(id){
  const p = products.find(x=>x.id===id)
  if(!p) return
  document.getElementById('modal-img').src = p.image
  document.getElementById('modal-title').textContent = p.name
  document.getElementById('modal-desc').textContent = p.description
  document.getElementById('modal-price').textContent = fmt(p.price)
  const specs = document.getElementById('specs-list')
  specs.innerHTML = ''
  p.specs.forEach(s=>{
    const d = document.createElement('div')
    d.innerHTML = `<strong>${s.title}</strong><p>${s.content}</p>`
    specs.appendChild(d)
  })
  document.getElementById('modal-qty').value = 1
  const modal = document.getElementById('product-modal')
  modal.setAttribute('aria-hidden','false')
  document.body.style.overflow = 'hidden'
  document.getElementById('add-to-cart').onclick = ()=>{ addToCart(p.id, Number(document.getElementById('modal-qty').value)); closeModal() }
}
function closeModal(){
  const modal = document.getElementById('product-modal')
  modal.setAttribute('aria-hidden','true')
  document.body.style.overflow = ''
}

function addToCart(id, qty=1){
  cart[id] = (cart[id]||0) + qty
  saveCart()
  updateCartCount()
}

function saveCart(){ localStorage.setItem('gymshop_cart', JSON.stringify(cart)) }
function loadCart(){ cart = JSON.parse(localStorage.getItem('gymshop_cart')||'{}') }

function updateCartCount(){
  const count = Object.values(cart).reduce((a,b)=>a+b,0)
  const el = document.getElementById('cart-count')
  if(el) el.textContent = count
}

function openCart(){
  renderCart()
  document.getElementById('cart-drawer').setAttribute('aria-hidden','false')
}
function closeCart(){ document.getElementById('cart-drawer').setAttribute('aria-hidden','true') }

function renderCart(){
  const list = document.getElementById('cart-items')
  list.innerHTML = ''
  let total = 0
  for(const [id, qty] of Object.entries(cart)){
    const p = products.find(x=>x.id===id)
    if(!p) continue
    const li = document.createElement('li')
    li.innerHTML = `<img src="${p.image}" alt="" width="48"/><div style="flex:1"><strong>${p.name}</strong><div>${qty} × ${fmt(p.price)}</div></div><div><button data-id="${id}" class="minus">-</button><button data-id="${id}" class="plus">+</button><button data-id="${id}" class="remove">✕</button></div>`
    list.appendChild(li)
    total += p.price * qty
  }
  document.getElementById('cart-total').textContent = fmt(total)
  list.querySelectorAll('.minus').forEach(b=>b.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id
    cart[id] = Math.max(0, cart[id]-1)
    if(cart[id]===0) delete cart[id]
    saveCart(); renderCart(); updateCartCount()
  }))
  list.querySelectorAll('.plus').forEach(b=>b.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id
    cart[id] = (cart[id]||0)+1
    saveCart(); renderCart(); updateCartCount()
  }))
  list.querySelectorAll('.remove').forEach(b=>b.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id
    delete cart[id]
    saveCart(); renderCart(); updateCartCount()
  }))
}

// Stripe checkout flow: call serverless endpoint to create a Checkout Session
async function checkoutWithStripe(){
  if(Object.keys(cart).length===0){ alert('Dein Warenkorb ist leer'); return }
  const items = Object.entries(cart).map(([id, qty])=>({id, qty}))
  try{
    const res = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({items, successUrl: window.location.origin + '/success.html', cancelUrl: window.location.origin})
    })
    if(!res.ok){
      const txt = await res.text()
      throw new Error(txt || 'Fehler beim Erstellen der Session')
    }
    const data = await res.json()
    if(data.url){
      // Redirect to Stripe Checkout
      window.location = data.url
    } else {
      throw new Error('Keine Checkout‑URL erhalten')
    }
  }catch(err){
    console.error(err)
    alert('Checkout fehlgeschlagen: ' + (err.message||err))
  }
}

// Events
window.addEventListener('load', load)
document.querySelectorAll('.close').forEach(b=>b.addEventListener('click', closeModal))
document.getElementById('product-modal').addEventListener('click', e=>{ if(e.target===e.currentTarget) closeModal() })
const cartBtn = document.getElementById('cart-btn')
if(cartBtn) cartBtn.addEventListener('click', openCart)
const closeCartBtn = document.getElementById('close-cart')
if(closeCartBtn) closeCartBtn.addEventListener('click', closeCart)
const checkoutBtn = document.getElementById('checkout')
if(checkoutBtn) checkoutBtn.addEventListener('click', checkoutWithStripe)
