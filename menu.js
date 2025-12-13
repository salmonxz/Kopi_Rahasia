const fallbackProducts=[
  {name:'Americano',price:20000,category:'kopi',desc:'Espresso dengan air panas, rasa yang lebih ringan',img:'https://picsum.photos/seed/americano/800/500'},
  {name:'Caffe Latte',price:28000,category:'kopi',desc:'Espresso dengan susu steam yang creamy',img:'https://picsum.photos/seed/latte/800/500'},
  {name:'Cappuccino',price:25000,category:'kopi',desc:'Espresso dengan susu steam dan foam lembut',img:'https://picsum.photos/seed/cappuccino/800/500'},
  {name:'Es Teh Lemon',price:18000,category:'nonkopi',desc:'Minuman segar dengan lemon',img:'https://picsum.photos/seed/lemontea/800/500'},
  {name:'Croissant',price:18000,category:'makanan',desc:'Pastry buttery khas Prancis',img:'https://picsum.photos/seed/croissant/800/500'},
  {name:'Donat Gula',price:15000,category:'makanan',desc:'Donat lembut berbalut gula',img:'https://picsum.photos/seed/donut/800/500'}
]
let products=[]
const grid=document.getElementById('menu-list')
const search=document.getElementById('menu-search')
const pills=Array.from(document.querySelectorAll('.pill'))
const cartCount=document.getElementById('cart-count')
const cartSidebar=document.getElementById('cart-sidebar')
const cartOverlayBg=document.getElementById('cart-overlay-bg')
const cartItemsEl=document.getElementById('cart-items')
const subtotalEl=document.getElementById('subtotal')
const feeEl=document.getElementById('fee')
const grandEl=document.getElementById('grand')
const closeBtn=document.getElementById('cart-close')
const cartLink=document.getElementById('cart-link')
const FEE=2000
function fmt(v){return 'Rp '+v.toLocaleString('id-ID')}
function loadCart(){try{return JSON.parse(localStorage.getItem('cartItems')||'[]')}catch{return []}}
function saveCart(items){localStorage.setItem('cartItems',JSON.stringify(items));updateBadge(items);renderCart()}
function count(items){return items.reduce((s,i)=>s+i.qty,0)}
function updateBadge(items){cartCount.textContent=String(count(items))}
function getProductImage(productName){const product=products.find(p=>p.name===productName);if(product&&product.img){return `<img src="${product.img}" alt="${productName}" />`}return `<div class="placeholder">☕</div>`}
function addToCart(item){let items=loadCart();const idx=items.findIndex(i=>i.name===item.name);if(idx>-1){items[idx].qty+=1}else{items.push({name:item.name,price:item.price,qty:1,img:item.img})}saveCart(items);openCart()}
function changeQty(name,delta){let items=loadCart();const idx=items.findIndex(i=>i.name===name);if(idx>-1){items[idx].qty=Math.max(0,items[idx].qty+delta);if(items[idx].qty===0){items.splice(idx,1)}saveCart(items)}}
function openCart(){cartSidebar.classList.add('active');cartOverlayBg.classList.add('active');document.body.style.overflow='hidden';renderCart()}
function closeCart(){cartSidebar.classList.remove('active');cartOverlayBg.classList.remove('active');document.body.style.overflow=''}
function renderCart(){const items=loadCart();const checkoutBtn=document.getElementById('checkout');if(items.length===0){cartItemsEl.innerHTML=`<div class="cart-empty"><div class="empty-icon">🛒</div><p>Keranjang Anda kosong</p><p class="empty-hint">Tambahkan item dari menu untuk memulai</p></div>`;if(checkoutBtn){checkoutBtn.disabled=true;checkoutBtn.style.opacity='.5';checkoutBtn.style.cursor='not-allowed'}}else{cartItemsEl.innerHTML=items.map(i=>`<div class="cart-item"><div class="cart-item-img">${getProductImage(i.name)}</div><div class="cart-item-info"><div class="cart-item-name">${i.name}</div><div class="cart-item-price">${fmt(i.price)}</div><div class="cart-item-controls"><button class="cart-qty-btn" data-name="${i.name}" data-act="dec">−</button><span class="cart-qty-num">${i.qty}</span><button class="cart-qty-btn" data-name="${i.name}" data-act="inc">+</button></div></div><div class="cart-item-total">${fmt(i.price*i.qty)}</div></div>`).join('');if(checkoutBtn){checkoutBtn.disabled=false;checkoutBtn.style.opacity='1';checkoutBtn.style.cursor='pointer'}}const sub=items.reduce((s,i)=>s+i.price*i.qty,0);subtotalEl.textContent=fmt(sub);feeEl.textContent=fmt(items.length?FEE:0);grandEl.textContent=fmt(sub+(items.length?FEE:0))}
function cardHTML(p){return `<div class="menu-card" data-cat="${p.category}" data-name="${p.name}"><div class="img"><img src="${p.img}" alt="${p.name}"/></div><span class="chip ${p.category==='makanan'?'alt':''}">${p.category==='nonkopi'?'Non-Kopi':p.category==='makanan'?'Makanan':'Kopi'}</span><h4>${p.name}</h4><p>${p.desc}</p><div class="price">${fmt(p.price)}</div><button class="add-btn">Tambah ke Keranjang</button></div>`}
function render(list){grid.innerHTML=list.map(cardHTML).join('');grid.querySelectorAll('.add-btn').forEach((btn,i)=>{btn.addEventListener('click',()=>addToCart(list[i]))})}
function normalize(s){return s.toLowerCase().trim()}
function filter(cat,query){return products.filter(p=>{const okCat=cat==='all'||p.category===cat;const okQ=!query||normalize(p.name).includes(normalize(query))||normalize(p.desc).includes(normalize(query));return okCat&&okQ})}
function setActive(cat){pills.forEach(p=>{p.classList.toggle('active',p.getAttribute('data-cat')===cat)})}
async function loadProducts(){try{const res=await fetch('/api/products');if(!res.ok)throw new Error('bad');const data=await res.json();return data.map(p=>({name:p.name,price:p.price,category:p.category||'kopi',desc:p.desc||'',img:p.img||''}))}catch{return fallbackProducts}}
async function init(){updateBadge(loadCart());products=await loadProducts();let cat='all';const params=new URLSearchParams(location.search);const qCat=params.get('category');if(qCat){cat=qCat}setActive(cat);render(filter(cat,''));pills.forEach(p=>p.addEventListener('click',()=>{cat=p.getAttribute('data-cat');setActive(cat);render(filter(cat,search.value))}));search.addEventListener('input',()=>{render(filter(cat,search.value))});cartLink.addEventListener('click',(e)=>{e.preventDefault();openCart()});closeBtn.addEventListener('click',closeCart);cartOverlayBg.addEventListener('click',closeCart);cartItemsEl.addEventListener('click',(e)=>{const t=e.target;if(t.classList.contains('cart-qty-btn')){const name=t.getAttribute('data-name');const act=t.getAttribute('data-act');if(act==='inc'){changeQty(name,+1)}else if(act==='dec'){changeQty(name,-1)}}});const go=document.getElementById('checkout');if(go){go.addEventListener('click',()=>{if(loadCart().length>0){location.href='/checkout'}})}renderCart();document.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&cartSidebar.classList.contains('active')){closeCart()}})}
init()
