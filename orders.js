const emailInput=document.getElementById('email-input')
const searchBtn=document.getElementById('search-btn')
const ordersContainer=document.getElementById('orders-container')
const errorMessage=document.getElementById('error-message')

let productsCache=[]

function fmt(v){return 'Rp '+Number(v||0).toLocaleString('id-ID')}

function formatDate(dateStr){
  const d=new Date(dateStr)
  const months=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
  const day=d.getDate()
  const month=months[d.getMonth()]
  const year=d.getFullYear()
  const hours=String(d.getHours()).padStart(2,'0')
  const minutes=String(d.getMinutes()).padStart(2,'0')
  return `${day} ${month} ${year} pukul ${hours}:${minutes}`
}

function getStatusBadge(status){
  const statusMap={
    pending:{text:'Menunggu Konfirmasi',class:'pending'},
    confirmed:{text:'Dikonfirmasi',class:'confirmed'},
    cancelled:{text:'Dibatalkan',class:'cancelled'}
  }
  const s=statusMap[status]||statusMap.pending
  return `<span class="status-badge ${s.class}">${s.text}</span>`
}

function getProductImage(productName){
  const product=productsCache.find(p=>p.name===productName)
  if(product&&product.img){
    return `<img src="${product.img}" alt="${productName}" />`
  }
  return `<div class="placeholder">☕</div>`
}

async function loadProducts(){
  try{
    const res=await fetch('/api/products')
    if(res.ok){
      const data=await res.json()
      productsCache=data.map(p=>({name:p.name,img:p.img||''}))
    }
  }catch(e){
    console.error('Failed to load products:',e)
  }
}

function renderOrder(order){
  const itemsHTML=order.items.map(item=>{
    const itemTotal=item.price*item.qty
    return `
      <div class="order-item">
        <div class="item-img">
          ${getProductImage(item.name)}
        </div>
        <div class="item-info">
          <div class="item-name">${item.name}</div>
          <div class="item-details">${item.qty} × ${fmt(item.price)}</div>
        </div>
        <div class="item-price">${fmt(itemTotal)}</div>
      </div>
    `
  }).join('')

  const notesHTML=order.notes?`
    <div class="order-notes">
      <strong>Catatan:</strong>
      <p>${order.notes}</p>
    </div>
  `:''

  return `
    <div class="order-card">
      <div class="order-header">
        <div class="order-code">${order.code}</div>
        ${getStatusBadge(order.status)}
      </div>
      <div class="order-meta">
        📅 ${formatDate(order.createdAt)}<br/>
        ${order.orderType?`📍 ${order.orderType}<br/>`:''}
        💳 ${order.payment||'-'}
      </div>
      <div class="order-items">
        ${itemsHTML}
      </div>
      ${notesHTML}
      <div class="order-total">
        <span>Total Pembayaran</span>
        <span>${fmt(order.total)}</span>
      </div>
    </div>
  `
}

function showError(msg){
  errorMessage.textContent=msg
  errorMessage.classList.remove('hidden')
  setTimeout(()=>{
    errorMessage.classList.add('hidden')
  },5000)
}

function showEmpty(){
  ordersContainer.innerHTML=`
    <div class="empty-state">
      <div class="icon">📦</div>
      <p>Tidak ada pesanan ditemukan untuk email ini</p>
    </div>
  `
}

async function searchOrders(){
  const email=emailInput.value.trim().toLowerCase()
  if(!email){
    showError('Silakan masukkan email Anda')
    return
  }

  if(!email.includes('@')){
    showError('Format email tidak valid')
    return
  }

  try{
    searchBtn.disabled=true
    searchBtn.textContent='Mencari...'
    ordersContainer.innerHTML='<div class="empty-state"><div class="icon">⏳</div><p>Memuat pesanan...</p></div>'

    const res=await fetch(`/api/orders/by-email?email=${encodeURIComponent(email)}`)
    if(!res.ok){
      throw new Error('Gagal memuat pesanan')
    }

    const orders=await res.json()
    
    if(orders.length===0){
      showEmpty()
    }else{
      ordersContainer.innerHTML=orders.map(renderOrder).join('')
    }
  }catch(e){
    showError('Terjadi kesalahan saat memuat pesanan. Silakan coba lagi.')
    ordersContainer.innerHTML='<div class="empty-state"><div class="icon">❌</div><p>Gagal memuat pesanan</p></div>'
  }finally{
    searchBtn.disabled=false
    searchBtn.textContent='Cari Pesanan'
  }
}

searchBtn.addEventListener('click',searchOrders)
emailInput.addEventListener('keypress',(e)=>{
  if(e.key==='Enter'){
    searchOrders()
  }
})

loadProducts()




