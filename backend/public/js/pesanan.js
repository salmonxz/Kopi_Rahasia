async function fetchOrders(){
  const r=await fetch('/api/orders')
  if(!r.ok) return []
  const data=await r.json()
  return Array.isArray(data)?data:[]
}
async function fetchProductsMap(){
  try{
    const r=await fetch('/api/products')
    if(!r.ok) throw new Error('bad')
    const data=await r.json()
    const m=new Map()
    data.forEach(p=>{
      const name=String(p.name||'').trim()
      const img=p.img||(`https://picsum.photos/seed/${encodeURIComponent(name.toLowerCase())}/800/500`)
      m.set(name.toLowerCase(),img)
    })
    return m
  }catch{
    return new Map()
  }
}
function fmt(n){return 'Rp '+(n||0).toLocaleString('id-ID')}
function getImg(map,name){const key=String(name||'').toLowerCase();return map.get(key)||(`https://picsum.photos/seed/${encodeURIComponent(key)}/800/500`)}
function render(list,prodMap){
  const email=(document.getElementById('search-email').value||'').trim().toLowerCase()
  const box=document.getElementById('orders-list')
  const empty=document.getElementById('empty')
  box.innerHTML=''
  if(!email){
    empty.textContent='Masukkan email untuk melihat pesanan'
    empty.classList.remove('hidden')
    return
  }
  let f=list.filter(x=>String(x.email||'').toLowerCase().includes(email))
  empty.classList.toggle('hidden',f.length>0)
  f.forEach(o=>{
    const d=new Date(o.createdAt||Date.now())
    const el=document.createElement('div')
    el.className='section-block'
    const itemsHTML=(o.items||[]).map(i=>{
      const img=getImg(prodMap,i.name)
      return `<div class="order-item"><div class="order-item-img"><img src="${img}" alt="${i.name}"/></div><div class="order-item-body"><h4>${i.name}</h4><div class="muted">${fmt(i.price)} × ${i.qty}</div><div class="price">${fmt(i.price*i.qty)}</div></div></div>`
    }).join('')
    el.innerHTML=
      `<div class="row2">`
      +`<div><div class="muted">Nomor</div><div class="code">${o.code||'-'}</div></div>`
      +`<div class="right"><div class="badge ${o.status||'pending'}">${(o.status||'pending').toUpperCase()}</div><div class="muted">${d.toLocaleString('id-ID')}</div></div>`
      +`</div>`
      +`<div class="order-items">${itemsHTML}</div>`
      +`<div class="sum-footer">`
      +`<div class="row"><span>Subtotal</span><strong>${fmt(o.subtotal)}</strong></div>`
      +`<div class="row"><span>Biaya layanan</span><strong>${fmt(o.fee)}</strong></div>`
      +`<div class="row total"><span>Total</span><strong>${fmt(o.total)}</strong></div>`
      +`</div>`
      +`<div class="order-extra">`
      +`<div class="row"><span>Jenis Pesanan</span><strong>${(o.orderType||'').toString().toUpperCase()}</strong></div>`
      +`<div class="row"><span>Metode Pembayaran</span><strong>${o.payment?o.payment.toString():''}${o.bank?` • ${o.bank}`:''}</strong></div>`
      +`${o.account?`<div class=\"row\"><span>Nomor</span><strong>${o.account}</strong></div>`:''}`
      +`${o.notes?`<div class=\"row\"><span>Catatan</span><strong>${o.notes}</strong></div>`:''}`
      +`</div>`
    box.appendChild(el)
  })
}
let cache=[]
let prodMap=new Map()
let confirmed=false
async function load(){
  const email=(document.getElementById('search-email').value||'').trim()
  if(!email||!confirmed){render([],prodMap);return}
  if(prodMap.size===0){prodMap=await fetchProductsMap()}
  cache=await fetchOrders()
  render(cache,prodMap)
}
const emailInput=document.getElementById('search-email')
const confirmBtn=document.getElementById('confirm')
emailInput.addEventListener('input',()=>{
  const v=(emailInput.value||'').trim()
  const ok=v.includes('@')&&v.includes('.')
  confirmBtn.disabled=!ok
  confirmed=false
  render([],prodMap)
})
confirmBtn.addEventListener('click',()=>{confirmed=true;load()})
// filter by email only
render([],new Map())
