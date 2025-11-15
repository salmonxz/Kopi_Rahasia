function fmt(v){return 'Rp '+Number(v||0).toLocaleString('id-ID')}
const token=localStorage.getItem('adminToken')||''
if(!token){location.href='admin.html'}
const grid=document.getElementById('prod-grid')
const search=document.getElementById('prod-search')
const select=document.getElementById('prod-cat')
const modal=document.getElementById('prod-modal')
const mName=document.getElementById('pm-name')
const mDesc=document.getElementById('pm-desc')
const mPrice=document.getElementById('pm-price')
const mStock=document.getElementById('pm-stock')
const mCat=document.getElementById('pm-cat')
const mImg=document.getElementById('pm-img')
const mFile=document.getElementById('pm-file')
let products=[]
let editingId=null
function cardHTML(p){const img=p.img||'';const bg=img?`style="background-image:url('${img}')"`:'';return `<article class="prod-card" data-id="${p._id||''}"><div class="prod-img" ${bg}></div><div class="prod-body"><h4>${p.name}</h4><p class="desc">${p.desc||''}</p><div class="price">${fmt(p.price)}</div><div class="card-actions"><a class="btn edit-btn" href="#">Edit</a><a class="btn outline del-btn" href="#">Hapus</a><div class="stock">Stok: <strong>${p.stock!=null?p.stock:100}</strong></div></div></div></article>`}
function render(list){grid.innerHTML=list.map(cardHTML).join('')}
function filter(cat,q){q=(q||'').toLowerCase();return products.filter(p=>{
  const okCat=cat==='all'||(p.category||'').toLowerCase()===cat
  const okQ=(p.name||'').toLowerCase().includes(q)||(p.desc||'').toLowerCase().includes(q)
  return okCat&&okQ
})}
async function load(){try{const r=await fetch('/api/products');const data=await r.json();products=data;render(filter(select.value,search.value))}catch{}}
search.addEventListener('input',()=>render(filter(select.value,search.value)))
select.addEventListener('change',()=>render(filter(select.value,search.value)))
function openModal(){modal.classList.remove('hidden')}
function closeModal(){modal.classList.add('hidden')}
document.getElementById('prod-add').addEventListener('click',(e)=>{e.preventDefault();editingId=null;mName.value='';mDesc.value='';mPrice.value='';mStock.value='';mCat.value='';mImg.value='';mFile.value='';openModal()})
document.getElementById('pm-close').addEventListener('click',closeModal)
document.getElementById('pm-cancel').addEventListener('click',closeModal)
document.getElementById('pm-save').addEventListener('click',async()=>{const name=mName.value.trim();const price=Number(mPrice.value||'0');const stock=Number(mStock.value||'0');let category=(mCat.value||'').trim()||'kopi';category=category.toLowerCase();const desc=mDesc.value.trim();let img=mImg.value.trim();if(mFile.files&&mFile.files[0]){try{img=await uploadImage(mFile.files[0])}catch{alert('Gagal upload gambar');return}}if(!name||price<=0){alert('Nama dan harga wajib diisi');return}try{if(editingId){const r=await fetch('/api/products/'+editingId,{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({name,price,category,desc,img,stock})});if(r.status===401){localStorage.removeItem('adminToken');location.href='admin.html';return}const j=await r.json();if(!(j&&j.ok)){alert('Gagal menyimpan perubahan');return}}else{const r=await fetch('/api/products',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({name,price,category,desc,img,stock})});if(r.status===401){localStorage.removeItem('adminToken');location.href='admin.html';return}const j=await r.json();if(!(j&&j.ok)){alert('Gagal menambah produk');return}}await load();editingId=null;mName.value='';mDesc.value='';mPrice.value='';mStock.value='';mCat.value='';mImg.value='';mFile.value='';closeModal()}catch{alert('Gagal menyimpan')}})
grid.addEventListener('click',(e)=>{const t=e.target;if(t.classList.contains('edit-btn')){e.preventDefault();const card=t.closest('.prod-card');const id=card.getAttribute('data-id');const p=products.find(x=>String(x._id)===String(id));if(!p)return;editingId=id;mName.value=p.name||'';mDesc.value=p.desc||'';mPrice.value=p.price||0;mStock.value=p.stock||0;mCat.value=(p.category||'');mImg.value=p.img||'';openModal()}else if(t.classList.contains('del-btn')){e.preventDefault();const card=t.closest('.prod-card');const id=card.getAttribute('data-id');if(!id)return;const ok=confirm('Hapus produk ini?');if(!ok)return;fetch('/api/products/'+id,{method:'DELETE',headers:{Authorization:'Bearer '+token}}).then(r=>{if(r.status===401){localStorage.removeItem('adminToken');location.href='admin.html';return Promise.reject()}return r.json()}).then(async j=>{if(j&&j.ok){await load()}else{alert('Gagal menghapus')}}).catch(()=>{})}})
load()
async function uploadImage(file){const fd=new FormData();fd.append('file',file);const r=await fetch('/api/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:fd});if(r.status===401){localStorage.removeItem('adminToken');location.href='admin.html';throw new Error('unauth')}const j=await r.json();if(j&&j.ok&&j.url){return j.url}else{throw new Error('upload')}}