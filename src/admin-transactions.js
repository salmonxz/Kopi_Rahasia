function fmt(v){return 'Rp '+Number(v||0).toLocaleString('id-ID')}
const token=localStorage.getItem('adminToken')||''
if(!token){location.href='admin.html'}
const rangeSel=document.getElementById('range')
const periodTitle=document.getElementById('period-title')
const periodRange=document.getElementById('period-range')
const mCount=document.getElementById('m-count')
const mRev=document.getElementById('m-revenue')
const mCust=document.getElementById('m-customers')
const mAvg=document.getElementById('m-avg')
const trend=document.getElementById('trend')
const topBox=document.getElementById('top')
const recent=document.getElementById('recent')

function dayKey(d){const x=new Date(d);x.setHours(0,0,0,0);return x.toISOString().slice(0,10)}
function dateText(d){const dt=new Date(d);return dt.toLocaleDateString('id-ID',{day:'2-digit',month:'long',year:'numeric'})+' pukul '+dt.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}
function inRange(d,days){const now=new Date();const start=new Date(now.getTime()-days*24*60*60*1000);return new Date(d)>=start}

function compute(orders,days){const list=orders.filter(o=>inRange(o.createdAt,days))
  const count=list.length
  const revenue=list.reduce((a,o)=>a+Number(o.total||0),0)
  const customers=new Set(list.map(o=>o.email||o.name||''))
  const avg=count?Math.round(revenue/count):0
  const perDay={}
  list.forEach(o=>{const k=dayKey(o.createdAt);perDay[k]=(perDay[k]||{count:0,revenue:0});perDay[k].count+=1;perDay[k].revenue+=Number(o.total||0)})
  const itemsAgg={}
  list.forEach(o=>{(o.items||[]).forEach(i=>{const k=i.name;itemsAgg[k]=(itemsAgg[k]||{name:k,qty:0,rev:0});itemsAgg[k].qty+=Number(i.qty||0);itemsAgg[k].rev+=Number(i.price||0)*Number(i.qty||0)})})
  const top=Object.values(itemsAgg).sort((a,b)=>b.rev-a.rev).slice(0,6)
  const daysSorted=Object.entries(perDay).sort((a,b)=>a[0].localeCompare(b[0]))
  return {list,count,revenue,customers:customers.size,avg,daysSorted,top}
}

function renderTrend(daysSorted){const max=Math.max(1,...daysSorted.map(x=>x[1].revenue));trend.innerHTML=daysSorted.map(([day,val])=>`<div class="trend-row"><div>${new Date(day).toLocaleDateString('id-ID')}</div><div style="flex:1;margin:0 10px"><div class="bar" style="width:${Math.round(val.revenue/max*100)}%"></div></div><div>${fmt(val.revenue)}</div></div>`).join('')}
function renderTop(top){topBox.innerHTML=top.map((t,i)=>`<div class="item"><div>${i+1}. ${t.name}</div><div>${fmt(t.rev)}</div></div>`).join('')}
function renderRecent(list){recent.innerHTML=list.slice(0,10).map(o=>`<div class="tx"><div style="display:flex;gap:10px;align-items:center"><strong>${o.code}</strong> <span class="status-badge">${(o.status||'pending').charAt(0).toUpperCase()+(o.status||'pending').slice(1)}</span></div><div>${o.name||'-'}</div><div style="color:#7a6a61">${dateText(o.createdAt)}</div><div style="text-align:right">${fmt(o.total||0)}</div></div>`).join('')}

async function load(){try{const r=await fetch('/api/orders',{headers:{Authorization:'Bearer '+token}});if(r.status===401){localStorage.removeItem('adminToken');location.href='admin.html';return}const orders=await r.json();const days=Number(rangeSel.value||'7');const now=new Date();const start=new Date(now.getTime()-days*24*60*60*1000);periodTitle.textContent=`Laporan ${days} Hari Terakhir`;periodRange.textContent=`Periode: ${start.toLocaleDateString('id-ID')} - ${now.toLocaleDateString('id-ID')}`;const m=compute(orders,days);mCount.textContent=String(m.count);mRev.textContent=fmt(m.revenue);mCust.textContent=String(m.customers);mAvg.textContent=fmt(m.avg);renderTrend(m.daysSorted);renderTop(m.top);renderRecent(m.list.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)))}catch{mCount.textContent='0';mRev.textContent='Rp 0';mCust.textContent='0';mAvg.textContent='Rp 0';trend.innerHTML='';topBox.innerHTML='';recent.innerHTML=''}}

function toCSV(orders,days){const list=orders.filter(o=>inRange(o.createdAt,days));const rows=[["code","name","email","date","status","total"]].concat(list.map(o=>[o.code,o.name,o.email,new Date(o.createdAt).toISOString(),o.status,String(o.total||0)]));return rows.map(r=>r.map(x=>`"${String(x||'').replace(/"/g,'""')}"`).join(',')).join('\n')}
document.getElementById('export').addEventListener('click',async()=>{try{const r=await fetch('/api/orders',{headers:{Authorization:'Bearer '+token}});const orders=await r.json();const days=Number(rangeSel.value||'7');const csv=toCSV(orders,days);const blob=new Blob([csv],{type:'text/csv'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`transaksi_${days}hari.csv`;document.body.appendChild(a);a.click();URL.revokeObjectURL(url);a.remove()}catch{}})
rangeSel.addEventListener('change',load)
load()