function fmt(v){return 'Rp '+Number(v||0).toLocaleString('id-ID')}
const token=localStorage.getItem('adminToken')||''
if(!token){location.href='/admin'}
const list=document.getElementById('orders')
const select=document.getElementById('order-status')

function chip(status){const s=(status||'pending').toLowerCase();return `<span class="status-badge">${s==='pending'?'⏳ Pending':s==='confirmed'?'✅ Confirmed':'❌ Cancelled'}</span>`}
function itemsSummary(items){const n=(items||[]).reduce((a,i)=>a+Number(i.qty||0),0);const total=(items||[]).reduce((a,i)=>a+Number(i.price||0)*Number(i.qty||0),0);return `${n} item • Total ${fmt(total)}`}
function dateText(d){try{const dt=new Date(d);return dt.toLocaleDateString('id-ID',{day:'2-digit',month:'long',year:'numeric'})+' pukul '+dt.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}catch{return ''}}
function niceType(t){const s=(t||'').toLowerCase();return s==='dinein'?'Dine in':s==='takeaway'?'Takeaway':(t||'')}
function payText(p,bank){const s=(p||'').toLowerCase();if(s.includes('transfer')){return 'transfer '+(bank||'')};return p||''}
function cardHTML(o){return `
  <div class="order-card" data-id="${o._id}">
    <div class="order-inner">
      <div class="order-head">${o.code||''} ${chip(o.status)} </div>
      <div class="order-body">
        <div>${o.name||'-'}</div>
        <div>${itemsSummary(o.items||[])}</div>
        <div>${niceType(o.orderType)}</div>
      </div>
      <div class="order-footer">
        <div class="order-meta">📅 ${dateText(o.createdAt)} • 💳 ${payText(o.payment,o.bank)}</div>
        <div class="order-actions">
          <button class="btn" data-act="detail">Detail</button>
          <button class="btn success" data-act="print">Cetak Struk</button>
          <button class="btn warn" data-act="confirm">Konfirmasi</button>
          <button class="btn danger" data-act="cancel">Batalkan</button>
        </div>
      </div>
    </div>
  </div>
`}

function render(listData){list.innerHTML=listData.map(cardHTML).join('')}

async function load(){try{const url=new URL('/api/orders',location.origin);const val=select.value; if(val!=='all'){url.searchParams.set('status',val)}const r=await fetch(url.toString(),{headers:{Authorization:'Bearer '+token}});if(r.status===401){localStorage.removeItem('adminToken');location.href='/admin';return}const data=await r.json();if(Array.isArray(data)&&data.length>0){render(data)}else{list.innerHTML='<div class="info-box">Tidak ada pesanan</div>'}}catch{list.innerHTML='<div class="info-box">Tidak ada pesanan</div>'}}

const modal=document.getElementById('order-modal')
const omClose=document.getElementById('om-close')
const omCancel=document.getElementById('om-cancel')
const omConfirm=document.getElementById('om-confirm')
function openModal(){modal.classList.remove('hidden')}
function closeModal(){modal.classList.add('hidden')}

select.addEventListener('change',load)
list.addEventListener('click',async(e)=>{
  const t=e.target
  const card=t.closest('.order-card'); if(!card) return
  const id=card.getAttribute('data-id')
  if(t.getAttribute('data-act')==='detail'){
    const code=card.querySelector('.order-head').textContent.trim().split(' ')[0]
    const statusLabel=card.querySelector('.status-badge').outerHTML
    const name=card.querySelector('.order-body div:nth-child(1)').textContent
    const sum=card.querySelector('.order-body div:nth-child(2)').textContent
    const type=card.querySelector('.order-body div:nth-child(3)').textContent
    const meta=card.querySelector('.order-meta').textContent
    const created=meta.match(/\d{2} .* \d{4} pukul \d{2}:\d{2}/)?.[0]||''
    const pay=meta.split('•')[1]?.trim()||''
    document.getElementById('om-code').textContent=code
    document.getElementById('om-status').innerHTML=statusLabel
    document.getElementById('om-date').textContent=created
    document.getElementById('om-method').textContent=pay
    document.getElementById('om-total').textContent=sum.split('Total ')[1]||sum
    document.getElementById('om-name').textContent=name
    document.getElementById('om-email').textContent='' 
    document.getElementById('om-phone').textContent=''
    document.getElementById('om-type').textContent=type
    const idVal=card.getAttribute('data-id')
    omConfirm.setAttribute('data-id',idVal)
    const r=await fetch('/api/orders',{headers:{Authorization:'Bearer '+token}});if(r.status===401){localStorage.removeItem('adminToken');location.href='/admin';return}
    const all=await r.json();const o=all.find(x=>String(x._id)===String(idVal))||{}
    const items=o.items||[]
    const box=document.getElementById('om-items')
    box.innerHTML=items.map(i=>`<div class="item-row"><div><div class="item-name">${i.name}</div><div class="item-sub">${i.qty} × ${fmt(i.price)}</div></div><div>${fmt(i.price)}</div></div>`).join('')
    document.getElementById('om-notes').textContent=(o.notes||'').trim()?o.notes:'-' 
    openModal()
  }else if(t.getAttribute('data-act')==='print'){
    const idVal=card.getAttribute('data-id')
    const r=await fetch('/api/orders',{headers:{Authorization:'Bearer '+token}});if(r.status===401){localStorage.removeItem('adminToken');location.href='/admin';return}
    const all=await r.json();const order=all.find(x=>String(x._id)===String(idVal))||{}
    const code=order.code||''
    const name=order.name||'-'
    const status=(order.status||'pending')
    const when=dateText(order.createdAt)
    const items=order.items||[]
    const total=(order.total!=null?order.total:items.reduce((a,i)=>a+Number(i.price||0)*Number(i.qty||0),0))
    const lines=items.map(i=>`<div class="line"><div>${i.qty}x ${i.name}</div><div>${fmt(i.price)}</div></div>`).join('')
    const w=window.open('','_blank')
    const html=`<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Struk Pesanan - ${code}</title><style>body{font-family:Poppins,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#333;margin:36px}h1{margin:0 0 6px 0;text-align:center}h2{margin:8px 0;text-align:center;font-weight:500} .label{color:#555} .row{display:flex;justify-content:space-between;margin:6px 0} .line{display:flex;justify-content:space-between;margin:4px 0} .hr{border-top:1px solid #000;margin:10px 0} .total{font-weight:700} .center{text-align:center;margin-top:24px}</style></head><body><div style="text-align:center"><h1>KOPI RAHASIA</h1><h2>Struk Pesanan</h2></div><div class="row"><div class="label">No. Pesanan:</div><div>${code}</div></div><div class="row"><div class="label">Tanggal:</div><div>${when}</div></div><div class="row"><div class="label">Pelanggan:</div><div>${name}</div></div><div class="row"><div class="label">Status:</div><div>${status.charAt(0).toUpperCase()+status.slice(1)}</div></div><div style="margin-top:14px" class="label">Detail Pesanan:</div><div>${lines}</div><div class="hr"></div><div class="row total"><div>Total:</div><div>${fmt(total)}</div></div><div class="center">Terima kasih telah berbelanja!<br/>Kopi Rahasia - Coffee Shop</div></body></html>`
    w.document.write(html);w.document.close();w.focus();w.print()
  }else if(t.getAttribute('data-act')==='confirm'){
    await updateStatus(id,'confirmed')
  }else if(t.getAttribute('data-act')==='cancel'){
    const ok=confirm('Batalkan pesanan ini?'); if(!ok) return
    await updateStatus(id,'cancelled')
  }
})
omClose.addEventListener('click',closeModal)
omCancel.addEventListener('click',closeModal)
omConfirm.addEventListener('click',async()=>{const id=omConfirm.getAttribute('data-id');if(id){await updateStatus(id,'confirmed');closeModal()}})

async function updateStatus(id,status){try{const r=await fetch('/api/orders/'+id+'/status',{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({status})});if(r.status===401){localStorage.removeItem('adminToken');location.href='/admin';return}const j=await r.json();if(j&&j.ok){await load()}else{alert('Gagal update status')}}catch{alert('Gagal update status')}}

load()
