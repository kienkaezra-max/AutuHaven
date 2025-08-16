
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const money = n => '$' + n.toLocaleString();

function setupSplash(){
  const splash = document.querySelector('.welcome');
  if(!splash) return;
  const seen = sessionStorage.getItem('ah_splash');
  if(seen){ splash.classList.add('hidden'); return; }
  setTimeout(()=>{
    splash.classList.add('hidden');
    sessionStorage.setItem('ah_splash','1');
  }, 1800);
}

async function fetchCars(){ return fetch('data/cars.json').then(r=>r.json()); }
async function fetchBrands(){ return fetch('data/brands.json').then(r=>r.json()); }
async function fetchFacts(){ return fetch('data/funfacts.json').then(r=>r.json()); }

function mountHeader(){
  const header = document.querySelector('.header');
  if(!header) return;
  header.innerHTML = `
    <div class="left">
      <a class="btn" href="signup.html">Sign Up</a>
      <a class="btn" href="login.html">Login</a>
    </div>
    <div class="brand">
      <a class="logo" href="index.html">AutoHaven</a>
      <nav class="nav">
        <a href="index.html">Home</a>
        <a href="catalog.html">Catalog</a>
        <a href="brands.html">Brands</a>
        <a href="checkout.html">Cart</a>
      </nav>
    </div>
    <div class="search">
      <input id="globalSearch" placeholder="Search brand or model..."/>
      <div id="globalDD" class="dd" style="display:none"></div>
    </div>`;
}

async function setupGlobalSearch(){
  const input = $('#globalSearch'), dd = $('#globalDD');
  if(!input) return;
  const cars = await fetchCars();
  input.addEventListener('input', ()=>{
    const q = input.value.trim().toLowerCase(); dd.innerHTML='';
    if(!q){ dd.style.display='none'; return; }
    const results = cars.filter(c => (c.brand+' '+c.model+' '+c.slug).toLowerCase().includes(q)).slice(0,8);
    if(results.length===0){ dd.innerHTML='<div style="padding:10px 12px;color:#aaa">Not available</div>'; dd.style.display='block'; return; }
    results.forEach(r=>{
      const a = document.createElement('a');
      a.href = 'car.html?slug='+encodeURIComponent(r.slug);
      const thumb = r.cdn || r.image;
      a.innerHTML = `<img src="${thumb}" style="width:56px;height:36px;object-fit:cover;border-radius:8px"/>
        <div style="display:flex;flex-direction:column">
          <b>${r.brand} ${r.model}</b>
          <span class="small">${r.year} • ${r.type} • ${money(r.price)}</span>
        </div>`;
      dd.appendChild(a);
    });
    dd.style.display='block';
  });
  input.addEventListener('blur', ()=> setTimeout(()=> dd.style.display='none', 200));
  input.addEventListener('keydown', e=>{ if(e.key==='Enter'){ location.href='catalog.html?q='+encodeURIComponent(input.value.trim()); }});
}

// Build slideshow from top luxury images
async function buildHeroSlides(selector){
  const host = $(selector);
  if(!host) return;
  const cars = await fetchCars();
  const picks = cars.filter(c=>c.cdn).slice(0,8);
  picks.forEach((c,i)=>{
    const div = document.createElement('div');
    div.className='slide'+(i===0?' active':'');
    div.style.backgroundImage = `url('${c.cdn}')`;
    div.setAttribute('title', `${c.brand} ${c.model}`);
    host.appendChild(div);
  });
  let idx=0; setInterval(()=>{
    const all = $$('.slide', host); if(!all.length) return;
    all.forEach(e=>e.classList.remove('active'));
    idx = (idx+1)%all.length; all[idx].classList.add('active');
  }, 4200);
}

// Home init
async function initHome(){
  await buildHeroSlides('.carousel');
  const cars = await fetchCars();
  const grid = $('#featuredGrid');
  if(grid){
    const sample = cars.slice().sort(()=>Math.random()-0.5).slice(0,6);
    sample.forEach(c=>{
      const a = document.createElement('a');
      a.className='card'; a.href='car.html?slug='+encodeURIComponent(c.slug);
      const img = c.cdn || c.image;
      a.innerHTML = `<img loading="lazy" src="${img}"/>
        <div class="p">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b>${c.brand} ${c.model}</b>
            <span class="price">${money(c.price)}</span>
          </div>
          <div class="meta"><span>${c.year} • ${c.type}</span><span>${c.hp} hp</span></div>
        </div>`;
      grid.appendChild(a);
    });
  }
  const facts = await fetchFacts(); let i = Math.floor(Math.random()*facts.length);
  const factEl = $('#factText'), nextBtn=$('#nextFact');
  const show = ()=> factEl && (factEl.textContent = facts[i]);
  show(); nextBtn && nextBtn.addEventListener('click', ()=>{ i=(i+1)%facts.length; show(); });
}

// Catalog init
async function initCatalog(){
  const params = new URLSearchParams(location.search);
  const qInit = params.get('q')||'';
  const cars = await fetchCars();
  const qInput = $('#q'), brandSel = $('#brand'), typeSel = $('#type'), sortSel = $('#sort');
  qInput.value = qInit;
  const brands = Array.from(new Set(cars.map(c=>c.brand))).sort();
  brandSel.innerHTML = '<option value="">All brands</option>' + brands.map(b=>`<option>${b}</option>`).join('');
  const types = Array.from(new Set(cars.map(c=>c.type))).sort();
  typeSel.innerHTML = '<option value="">All types</option>' + types.map(t=>`<option>${t}</option>`).join('');
  const grid = $('#catalogGrid'), none = $('#none');
  function render(){
    let list = cars.filter(c =>
      (!qInput.value || (c.brand+' '+c.model).toLowerCase().includes(qInput.value.toLowerCase())) &&
      (!brandSel.value || c.brand===brandSel.value) &&
      (!typeSel.value || c.type===typeSel.value)
    );
    if(sortSel.value==='newest') list.sort((a,b)=>b.year-a.year);
    if(sortSel.value==='price-asc') list.sort((a,b)=>a.price-b.price);
    if(sortSel.value==='price-desc') list.sort((a,b)=>b.price-a.price);
    grid.innerHTML='';
    list.forEach(c=>{
      const a = document.createElement('a');
      a.className='card'; a.href='car.html?slug='+encodeURIComponent(c.slug);
      const img = c.cdn || c.image;
      a.innerHTML = `<img loading="lazy" src="${img}"/>
        <div class="p">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b>${c.brand} ${c.model}</b>
            <span class="price">${money(c.price)}</span>
          </div>
          <div class="meta"><span>${c.year} • ${c.type}</span><span>${c.hp} hp</span></div>
        </div>`;
      grid.appendChild(a);
    });
    none.style.display = list.length? 'none':'block';
  }
  [qInput,brandSel,typeSel,sortSel].forEach(el=> el.addEventListener('input', render));
  render();
}

// Brands
async function initBrands(){
  await buildHeroSlides('.carousel'); // nice banner at top
  const brands = await fetchBrands();
  const cars = await fetchCars();
  const grid = $('#brandGrid');
  brands.forEach(b=>{
    const any = cars.find(c=>c.brand===b);
    const img = any?.cdn || any?.image || '';
    const slug = b.toLowerCase().replace(/\s+/g,'-');
    const a = document.createElement('a');
    a.className='card'; a.href='brand.html?slug='+encodeURIComponent(slug);
    a.innerHTML = `<img src="${img}"/><div class="p"><b>${b}</b><div class="meta"><span>Explore models</span><span>→</span></div></div>`;
    grid.appendChild(a);
  });
}

// Brand detail
async function initBrandDetail(){
  const params = new URLSearchParams(location.search);
  const slug = params.get('slug')||'';
  const cars = await fetchCars();
  const list = cars.filter(c => c.brand.toLowerCase().replace(/\s+/g,'-')===slug);
  const name = list[0]?.brand || slug.toUpperCase();
  $('#brandTitle').textContent = name;
  const grid = $('#brandGrid');
  list.forEach(c=>{
    const a = document.createElement('a');
    a.className='card'; a.href='car.html?slug='+encodeURIComponent(c.slug);
    const img = c.cdn || c.image;
    a.innerHTML = `<img src="${img}"/><div class="p"><b>${c.model}</b><div class="meta"><span>${c.year} • ${c.type}</span><span>${money(c.price)}</span></div></div>`;
    grid.appendChild(a);
  });
  if(list.length===0){ $('#none').style.display='block'; }
}

// Cart
const CART_KEY = 'autohaven_cart';
function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY)||'[]'); }
function setCart(items){ localStorage.setItem(CART_KEY, JSON.stringify(items)); }
function addToCart(item){ const cart=getCart(); if(!cart.find(c=>c.slug===item.slug)){ cart.push(item); setCart(cart);} }
function removeFromCart(slug){ setCart(getCart().filter(i=>i.slug!==slug)); }

// Car detail
async function initCar(){
  const slug = new URLSearchParams(location.search).get('slug');
  const cars = await fetchCars();
  const car = cars.find(c=>c.slug===slug);
  const wrap = $('#carWrap');
  if(!car){ wrap.innerHTML = '<p class="note">Car not found.</p>'; return; }
  const cover = car.cdn || car.image;
  wrap.innerHTML = `
    <div class="grid" style="grid-template-columns: 1.2fr .8fr; gap:24px">
      <div class="card"><img src="${cover}" alt="${car.model}" style="height:360px"/></div>
      <div>
        <h1 class="title" style="margin-top:0">${car.brand} ${car.model}</h1>
        <div class="meta"><span>${car.year} • ${car.type}</span><span>${car.hp} hp</span></div>
        <h3 class="price" style="margin-top:12px">${money(car.price)}</h3>
        <button class="btn" id="add">Add to Cart</button>
        <div class="section">
          <h2>Specifications</h2>
          <table class="table">
            <tbody>
              <tr><th>Engine</th><td>${car.engine}</td></tr>
              <tr><th>Fuel</th><td>${car.fuel}</td></tr>
              <tr><th>Transmission</th><td>${car.transmission}</td></tr>
              <tr><th>Horsepower</th><td>${car.hp} hp</td></tr>
              <tr><th>Body Type</th><td>${car.type}</td></tr>
              <tr><th>Year</th><td>${car.year}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
  $('#add').addEventListener('click', ()=>{ addToCart(car); location.href='checkout.html'; });
}

// Checkout
async function initCheckout(){
  const list = getCart(); const wrap = $('#cartList'), totalEl = $('#total');
  wrap.innerHTML=''; let total=0;
  list.forEach(i=>{
    total += i.price;
    const img = i.cdn || i.image;
    const row = document.createElement('div');
    row.className='card'; row.style.display='flex'; row.style.gap='12px'; row.style.marginBottom='12px';
    row.innerHTML = `<img src="${img}" style="width:220px;height:140px;object-fit:cover"/>
      <div class="p" style="flex:1">
        <b>${i.brand} ${i.model}</b>
        <div class="meta"><span>${i.year} • ${i.type}</span><span>${i.hp} hp</span></div>
        <div class="price" style="margin-top:8px">${money(i.price)}</div>
        <button class="btn remove" data-slug="${i.slug}" style="margin-top:8px">Remove</button>
      </div>`;
    wrap.appendChild(row);
  });
  totalEl.textContent = money(total);
  $$('.remove', wrap).forEach(btn=> btn.addEventListener('click', e=>{ removeFromCart(e.currentTarget.getAttribute('data-slug')); initCheckout(); }));
  $('#orderForm').addEventListener('submit', e=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    localStorage.setItem('autohaven_last_order', JSON.stringify({items:getCart(), total, contact:data, date:new Date().toISOString()}));
    setCart([]); location.href='success.html';
  });
}

function initSuccess(){
  const o = localStorage.getItem('autohaven_last_order');
  $('#order').textContent = o || 'No recent order found.';
}

document.addEventListener('DOMContentLoaded', async ()=>{
  mountHeader(); setupSplash(); setupGlobalSearch();
  const page = document.body.getAttribute('data-page');
  if(page==='home') initHome();
  if(page==='catalog') initCatalog();
  if(page==='brands') initBrands();
  if(page==='brand') initBrandDetail();
  if(page==='car') initCar();
  if(page==='checkout') initCheckout();
  if(page==='success') initSuccess();
});
