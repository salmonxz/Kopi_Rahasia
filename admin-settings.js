const token=localStorage.getItem('adminToken')||''
if(!token){location.href='/admin'}
async function loadHeroImage(){try{const r=await fetch('/api/settings/heroImage');const data=await r.json();if(data.ok&&data.value){const img=document.getElementById('hero-preview-img');const placeholder=document.getElementById('hero-preview-placeholder');const removeBtn=document.getElementById('hero-remove');img.src=data.value;img.style.display='block';placeholder.style.display='none';removeBtn.style.display='block';document.getElementById('hero-url').value=data.value}}catch{}}
async function uploadHeroImage(file){const fd=new FormData();fd.append('file',file);const r=await fetch('/api/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:fd});if(r.status===401){localStorage.removeItem('adminToken');location.href='/admin';throw new Error('unauth')}const j=await r.json();if(j&&j.ok&&j.url){return j.url}else{throw new Error('upload')}}
async function saveHeroImage(url){try{const r=await fetch('/api/settings/heroImage',{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({value:url})});if(r.status===401){localStorage.removeItem('adminToken');location.href='/admin';return}if(r.ok){alert('Gambar hero berhasil disimpan!');loadHeroImage()}}catch{alert('Gagal menyimpan gambar')}}
document.getElementById('hero-upload').addEventListener('change',async(e)=>{const file=e.target.files[0];if(!file)return;try{const url=await uploadHeroImage(file);await saveHeroImage(url)}catch{alert('Gagal mengupload gambar')}})
document.getElementById('hero-url-btn').addEventListener('click',async()=>{const url=document.getElementById('hero-url').value.trim();if(!url){alert('Masukkan URL gambar');return}await saveHeroImage(url)})
document.getElementById('hero-save').addEventListener('click',async()=>{const url=document.getElementById('hero-url').value.trim()||document.getElementById('hero-preview-img').src;if(!url||url===''){alert('Pilih gambar atau masukkan URL');return}await saveHeroImage(url)})
document.getElementById('hero-remove').addEventListener('click',async()=>{if(confirm('Hapus gambar hero?')){try{const r=await fetch('/api/settings/heroImage',{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({value:''})});if(r.ok){alert('Gambar hero berhasil dihapus!');loadHeroImage()}}catch{alert('Gagal menghapus gambar')}}})
loadHeroImage()




