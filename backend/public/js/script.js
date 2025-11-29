const searchInput=document.getElementById('search');
let cards=[]
const grid=document.getElementById('menu-grid')
const homeSearch=document.getElementById('menu-search')
const pills=Array.from(document.querySelectorAll('.pill'))
function normalize(s){return s.toLowerCase().replace(/\s+/g,' ').trim()}
function applyFilter(){const q=normalize((homeSearch&&homeSearch.value)|| (searchInput&&searchInput.value)||'');cards.forEach(c=>{const name=normalize(c.dataset.name||'');const cat=normalize(c.dataset.category||'');const show=!q||name.includes(q)||cat.includes(q);c.style.display=show?'block':'none'})}
searchInput&&searchInput.addEventListener('input',applyFilter)
homeSearch&&homeSearch.addEventListener('input',()=>{renderHome(filterCat(currentCat,homeSearch.value))})
document.querySelectorAll('[data-filter]').forEach(btn=>{btn.addEventListener('click',e=>{const val=btn.getAttribute('data-filter');searchInput.value=val==='nonkopi'?'':val;applyFilter()})})
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length>1){const el=document.querySelector(id);if(el){e.preventDefault();window.scrollTo({top:el.offsetTop-70,behavior:'smooth'})}}})})

async function loadProducts(){try{const res=await fetch('/api/products');if(!res.ok)throw new Error('bad');const data=await res.json();return data.map(p=>({name:p.name,price:p.price,category:p.category||'kopi',desc:p.desc||'',img:p.img||''}))}catch{return [
  {name:'Americano',price:20000,category:'kopi',desc:'Espresso dengan air panas, rasa yang lebih ringan',img:'https://picsum.photos/seed/americano/800/500'},
  {name:'Caffe Latte',price:28000,category:'kopi',desc:'Espresso dengan susu steam yang creamy',img:'https://picsum.photos/seed/latte/800/500'},
  {name:'Cappuccino',price:25000,category:'kopi',desc:'Espresso dengan susu steam dan foam lembut',img:'https://picsum.photos/seed/cappuccino/800/500'},
  {name:'Es Teh Lemon',price:18000,category:'nonkopi',desc:'Minuman segar dengan lemon',img:'https://picsum.photos/seed/lemontea/800/500'},
  {name:'Croissant',price:18000,category:'makanan',desc:'Pastry buttery khas Prancis',img:'https://picsum.photos/seed/croissant/800/500'},
  {name:'Donat Gula',price:15000,category:'makanan',desc:'Donat lembut berbalut gula',img:'https://picsum.photos/seed/donut/800/500'}
]}}
function fmt(v){return 'Rp '+Number(v||0).toLocaleString('id-ID')}
function cardHTML(p){return `<div class="menu-card" data-category="${p.category}" data-name="${p.name}"><div class="img">${p.img?`<img src="${p.img}" alt="${p.name}"/>`:''}</div><span class="chip ${p.category==='makanan'?'alt':''}">${p.category==='nonkopi'?'Non-Kopi':p.category==='makanan'?'Makanan':'Kopi'}</span><h4>${p.name}</h4><p>${p.desc}</p><div class="price">${fmt(p.price)}</div><button class="add-btn">Tambah ke Keranjang</button></div>`}
function addToCart(item){try{const raw=localStorage.getItem('cartItems')||'[]';const items=JSON.parse(raw);const idx=items.findIndex(i=>i.name===item.name);if(idx>-1){items[idx].qty+=1}else{items.push({name:item.name,price:item.price,qty:1})}localStorage.setItem('cartItems',JSON.stringify(items))}catch{}
}
function renderHome(list){if(!grid)return;grid.innerHTML=list.map(cardHTML).join('');cards=Array.from(document.querySelectorAll('#menu-grid .menu-card'));grid.querySelectorAll('.add-btn').forEach((btn,i)=>{btn.addEventListener('click',()=>addToCart(list[i]))});applyFilter();const btn=document.getElementById('menu-lengkap');if(btn){btn.textContent=`Lihat Menu Lengkap (${list.length} items)`}}
let allProducts=[]
let currentCat='all'
function filterCat(cat,q){return allProducts.filter(p=>{const okCat=cat==='all'||p.category===cat;const okQ=!q||normalize(p.name).includes(normalize(q))||normalize(p.desc).includes(normalize(q));return okCat&&okQ})}
(async()=>{try{allProducts=await loadProducts();renderHome(filterCat('all',''));pills.forEach(p=>p.addEventListener('click',()=>{currentCat=p.getAttribute('data-cat');pills.forEach(x=>x.classList.toggle('active',x===p));renderHome(filterCat(currentCat,(homeSearch&&homeSearch.value)||''))}))}catch{}})()