const searchInput=document.getElementById('search');
const cards=Array.from(document.querySelectorAll('#menu-grid .card'));
function normalize(s){return s.toLowerCase().replace(/\s+/g,' ').trim()}
function applyFilter(){const q=normalize(searchInput.value);cards.forEach(c=>{const name=normalize(c.dataset.name);const cat=normalize(c.dataset.category||'');const show=!q||name.includes(q)||cat.includes(q);c.style.display=show?'block':'none'})}
searchInput&&searchInput.addEventListener('input',applyFilter)
document.querySelectorAll('[data-filter]').forEach(btn=>{btn.addEventListener('click',e=>{const val=btn.getAttribute('data-filter');searchInput.value=val==='nonkopi'?'':val;applyFilter()})})
document.querySelectorAll('a[href^="#"]').forEach(a=>{a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length>1){const el=document.querySelector(id);if(el){e.preventDefault();window.scrollTo({top:el.offsetTop-70,behavior:'smooth'})}}})})