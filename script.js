
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const money = n => '$' + n.toLocaleString();

async function fetchCars(){ return fetch('data/cars.json').then(r=>r.json()); }
async function fetchBrands(){ return fetch('data/brands.json').then(r=>r.json()); }
async function fetchFacts(){ return fetch('data/funfacts.json').then(r=>r.json()); }

function mountHeader(){
  const header = document.querySelector('.header');
  header.innerHTML = `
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
    </div>
    <div class="nav">
      <a class="btn" href="signup.html">Sign Up</a>
      <a class="btn" href="login.html">Login</a>
    </div>`;
}

function setupGlobalSearch(cars){
  const input = $('#globalSearch');
  input?.addEventListener('keydown', e=>{
    if(e.key==='Enter'){
      const q = input.value.trim();
      location.href = 'catalog.html?q='+encodeURIComponent(q);
    }
  });
}

async function buildHeroSlides(selector){
  const host = $(selector);
  if(!host) return;
  const cars = await fetchCars();
  const picks = cars.slice(0, 10).filter(c=>c.cdn);
  picks.forEach((c,i)=>{
    const div = document.createElement('div');
    div.className='slide'+(i===0?' active':'');
    div.style.backgroundImage = `url('${c.cdn}')`;
    host.appendChild(div);
  });
  let idx=0; setInterval(()=>{
    const all = $$('.slide', host);
    if(!all.length) return;
    all.forEach(e=>e.classList.remove('active'));
    idx = (idx+1)%all.length; all[idx].classList.add('active');
  }, 4200);
}

async function initHome(){
  await buildHeroSlides('.carousel');
  const cars = await fetchCars();

  // Featured grid (6 random)
  const grid = $('#featuredGrid');
  const sample = cars.slice().sort(()=>Math.random()-0.5).slice(0,6);
  sample.forEach(c=>{
    const a = document.createElement('a');
    a.className='card'; a.href='car.html?slug='+encodeURIComponent(c.slug);
    a.innerHTML = `<img loading="lazy" src="${c.cdn}"/>
      <div class="p">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b>${c.brand} ${c.model}</b>
          <span class="price">${money(c.price)}</span>
        </div>
        <div class="meta"><span>${c.year} • ${c.type}</span><span>${c.hp} hp</span></div>
      </div>`;
    grid.appendChild(a);
  });

  // Netflix-style rows
  const rows = [
    {title:'Hypercars', filter:(c)=>['Bugatti','Koenigsegg','Pagani','Rimac','Mercedes-AMG','Aston Martin','McLaren','Porsche'].includes(c.brand)},
    {title:'Grand Tourers', filter:(c)=>['Bentley','Rolls-Royce','Aston Martin','Ferrari','Maserati'].includes(c.brand)},
    {title:'Electric Performance', filter:(c)=>['Porsche','Tesla','Lucid','Rimac','BMW'].includes(c.brand)},
    {title:'Luxury SUVs', filter:(c)=>c.type==='SUV'}
  ];

  const rowsWrap = $('#rows');
  rows.forEach(row=>{
    const section = document.createElement('section');
    section.className='row';
    section.innerHTML = `<h3 class="title">${row.title}</h3><div class="strip"></div>`;
    rowsWrap.appendChild(section);
    const strip = $('.strip', section);
    cars.filter(row.filter).slice(0,12).forEach(c=>{
      const a = document.createElement('a');
      a.className='tile'; a.href='car.html?slug='+encodeURIComponent(c.slug);
      a.innerHTML = `<img src="${c.cdn}"/><div class="p"><b>${c.brand} ${c.model}</b><div class="meta"><span>${c.year} • ${c.type}</span><span class="price">${money(c.price)}</span></div></div>`;
      strip.appendChild(a);
    });
  });

  // Fun fact
  const facts = await fetchFacts(); const t = $('#fact');
  if(t){ t.textContent = facts[Math.floor(Math.random()*facts.length)]; }
}

// Catalog, Brand, Car, Checkout — lightweight versions for this build
async function initCatalog(){
  const cars = await fetchCars();
  const q = new URLSearchParams(location.search).get('q')||'';
  const grid = $('#catalogGrid'); grid.innerHTML='';
  cars.filter(c => (c.brand+' '+c.model).toLowerCase().includes(q.toLowerCase())).forEach(c=>{
    const a = document.createElement('a');
    a.className='card'; a.href='car.html?slug='+encodeURIComponent(c.slug);
    a.innerHTML = `<img src="${c.cdn}"/><div class="p"><b>${c.brand} ${c.model}</b><div class="meta"><span>${c.year} • ${c.type}</span><span class="price">${money(c.price)}</span></div></div>`;
    grid.appendChild(a);
  });
}

async function initCar(){
  const slug = new URLSearchParams(location.search).get('slug');
  const car = (await fetchCars()).find(c=>c.slug===slug);
  if(!car){ $('#carWrap').innerHTML='<p class="note">Car not found.</p>'; return; }
  $('#carWrap').innerHTML = `
    <div class="grid" style="grid-template-columns:1.2fr .8fr; gap:20px">
      <div class="card"><img src="${car.cdn}" style="height:360px; width:100%; object-fit:cover"/></div>
      <div>
        <h1 class="title" style="margin-top:0">${car.brand} ${car.model}</h1>
        <div class="meta"><span>${car.year} • ${car.type}</span><span>${car.hp} hp</span></div>
        <div class="price" style="margin-top:10px">${money(car.price)}</div>
        <button class="btn" id="add">Add to Cart</button>
        <div class="section"><h2>Specifications</h2>
          <table class="table">
            <tr><td>Engine</td><td>${car.engine}</td></tr>
            <tr><td>Fuel</td><td>${car.fuel}</td></tr>
            <tr><td>Transmission</td><td>${car.transmission}</td></tr>
            <tr><td>Body</td><td>${car.type}</td></tr>
            <tr><td>Year</td><td>${car.year}</td></tr>
          </table>
        </div>
      </div>
    </div>`;
  $('#add').addEventListener('click', ()=>{
    const cart = JSON.parse(localStorage.getItem('cart')||'[]'); 
    if(!cart.find(x=>x.slug===car.slug)) cart.push(car);
    localStorage.setItem('cart', JSON.stringify(cart));
    location.href='checkout.html';
  });
}

function money(n){ return '$'+Number(n).toLocaleString(); }
function renderCart(){
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  const list = $('#cartList'); const total = cart.reduce((s,i)=>s+i.price,0);
  list.innerHTML='';
  cart.forEach(i=>{
    const row = document.createElement('div'); row.className='card'; row.style.display='flex'; row.style.gap='12px'; row.style.marginBottom='12px';
    row.innerHTML = `<img src="${i.cdn}" style="width:220px;height:140px;object-fit:cover"/>
      <div class="p" style="flex:1">
        <b>${i.brand} ${i.model}</b>
        <div class="meta"><span>${i.year} • ${i.type}</span><span>${i.hp} hp</span></div>
        <div class="price" style="margin-top:8px">${money(i.price)}</div>
        <button class="btn remove" data-slug="${i.slug}" style="margin-top:8px">Remove</button>
      </div>`;
    list.appendChild(row);
  });
  $('#total').textContent = money(total);
  $$('.remove').forEach(b=> b.addEventListener('click', e=>{
    const slug = e.currentTarget.getAttribute('data-slug');
    const cart = JSON.parse(localStorage.getItem('cart')||'[]').filter(i=>i.slug!==slug);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
  }));
}

function initCheckout(){
  renderCart();
  $('#orderForm').addEventListener('submit', e=>{
    e.preventDefault();
    localStorage.setItem('lastOrder', JSON.stringify({items: JSON.parse(localStorage.getItem('cart')||'[]'), when: new Date().toISOString()}));
    localStorage.removeItem('cart'); location.href='success.html';
  });
}

document.addEventListener('DOMContentLoaded', async ()=>{
  mountHeader();
  const page = document.body.getAttribute('data-page');
  if(page==='home'){ setupGlobalSearch(); initHome(); }
  if(page==='catalog'){ setupGlobalSearch(); initCatalog(); }
  if(page==='car'){ setupGlobalSearch(); initCar(); }
  if(page==='checkout'){ initCheckout(); }
});
