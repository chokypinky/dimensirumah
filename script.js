/* Data produk dimuat dari JSON agar dapat dikelola tanpa backend. */
(async function(){
  const container=document.getElementById('property-list');
  if(!container) return;
  const pagination=document.getElementById('pagination');
  const searchInput=document.getElementById('property-search');
  const searchClear=document.getElementById('search-clear');
  const searchInfo=document.getElementById('search-info');
  const category=document.body.dataset.category || '';
  const itemsPerPage=10;
  let currentPage=1, properties=[], filtered=[];
  const esc=value=>String(value??'-').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const normalize=text=>String(text||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/²/g,'2').replace(/m\s*2/g,'m2').replace(/(\d)\s+(m|meter)\b/g,'$1$2').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim();
  try{
    const response=await fetch('../data/products.json');
    if(!response.ok) throw new Error('HTTP '+response.status);
    const all=await response.json();
    properties=all.filter(item=>item.kategori===category);
    filtered=properties;
  }catch(error){
    container.textContent='Data properti belum dapat dimuat. Pastikan website dijalankan melalui HTTP/HTTPS dan file data/products.json tersedia.';
    console.error('Gagal memuat data produk:',error); return;
  }
  function detail(item){return `<div class="detail-grid"><div class="detail-item"><span>Lokasi</span><strong>${esc(item.lokasi)}</strong></div><div class="detail-item"><span>Ketinggian</span><strong>${item.mdpl?esc(item.mdpl)+' mdpl':'-'}</strong></div><div class="detail-item"><span>Akses Jalan</span><strong>${esc(item.akses)}</strong></div><div class="detail-item"><span>Fasilitas Air / Listrik</span><strong>${esc(item.air)} / ${esc(item.listrik)}</strong></div></div><div class="kondisi-box"><strong>Kondisi</strong>${esc(item.kondisi)}</div><div class="prospek-box"><strong>Prospek</strong>${esc(item.prospek)}</div><div class="point-box"><strong>Poin Penting</strong>${esc(item.point)}</div>`;}
  function renderPagination(){pagination.innerHTML='';const pages=Math.ceil(filtered.length/itemsPerPage);for(let i=1;i<=pages;i++){const b=document.createElement('button');b.type='button';b.textContent=i;b.className='page-btn'+(i===currentPage?' active':'');b.addEventListener('click',()=>{currentPage=i;render();document.getElementById('property').scrollIntoView({behavior:'smooth',block:'start'});});pagination.appendChild(b);}}
  function render(){container.innerHTML='';if(!filtered.length){const box=document.createElement('div');box.className='no-result';const p=document.createElement('p');p.textContent=searchInput.value.trim()?`Tidak ada properti untuk "${searchInput.value.trim()}".`:'Belum ada produk dalam kategori ini.';box.appendChild(p);if(searchInput.value.trim()){const b=document.createElement('button');b.type='button';b.textContent='Hapus pencarian';b.onclick=clearSearch;box.appendChild(b);}container.appendChild(box);pagination.innerHTML='';return;}
    filtered.slice((currentPage-1)*itemsPerPage,currentPage*itemsPerPage).forEach((item,index)=>{const card=document.createElement('div');card.className='property-card';const image=item.thumbnail?`<img src="../${esc(item.thumbnail)}" alt="${esc(item.judul)}" loading="lazy">`:'';const video=item.video?`<a href="${esc(item.video)}" target="_blank" rel="noopener noreferrer" class="video-btn">Lihat Video</a>`:'';const wa='https://wa.me/6287737447313?text='+encodeURIComponent('Saya tertarik dengan properti: '+item.judul);card.innerHTML=`<div class="thumbnail-wrapper">${image}</div><div class="property-content"><h3>${esc(item.judul)}</h3><div class="price">${esc(item.harga)}</div>${detail(item)}<div class="btn-row">${video}<a href="${wa}" target="_blank" rel="noopener noreferrer" class="whatsapp-btn">Hubungi WhatsApp</a></div></div>`;container.appendChild(card);requestAnimationFrame(()=>card.classList.add('show'));});renderPagination();}
  function applySearch(){const words=normalize(searchInput.value).split(' ').filter(Boolean);filtered=words.length?properties.filter(item=>words.every(word=>normalize(Object.entries(item).filter(([key])=>key!=='id'&&key!=='kategori').map(([,v])=>v).join(' ')).includes(word))):properties;currentPage=1;searchClear.hidden=!searchInput.value;searchInfo.textContent=words.length?`${filtered.length} properti ditemukan untuk pencarian "${searchInput.value.trim()}"`:'';render();}
  function clearSearch(){searchInput.value='';applySearch();searchInput.focus();}
  let timer;searchInput.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(applySearch,200);});searchClear.addEventListener('click',clearSearch);searchInput.addEventListener('keydown',e=>{if(e.key==='Escape')clearSearch();});
  render();
})();
