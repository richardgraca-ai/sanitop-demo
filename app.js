const productImages = {
 sanita: 'https://kranok.ua/image/cache/data/roca/rocaa34h688000_p-780x650.jpg',
 lavatorio: 'https://media.adeo.com/mkp/dc24a06dfe11d23c8eaeaa7a49769937/media.jpeg?fit=bounds&format=jpg&height=650&quality=80&width=650',
 sanitaChao: 'https://www.batinea.com/141994-large_default/wc-a-poser-compact-sans-bride-sortie-reversible-roca-ona-blanc-mat-avec-abattant-frein-de-chute.jpg',
 bide: 'https://www.materialia.pt/image/cache/catalog/Produtos/ROCA/BPA357685000-1000x1000.png',
 pedestal: 'https://cdn.habitium.com/556052/lavatorio-com-pedestal-e-52-cm-fabricado-em-porcelana-de-cor-branca-victoria-roca.jpg?sto=true&width=1500',
 rectangular: 'https://cdn.habitium.com/ie/294656-thickbox_default/roca-square-countertop-wash-basin-60x37.jpg',
 velvet: 'https://www.sanitana.pt/SanitanaResourceServlet/resources/getTransformation?idObject=73a74188ae7bae92e26214c85df64d70&trName=TF_Mob_prod_xxl_v2',
 matrix: 'https://www.tilewarehouse.co.nz/assets/Product-Resources/Unika-Bathware/UNIKA-TOILETS/NAPOLI-SQUARE-TOILET-2336.jpg',
 zantia: 'https://www.zantia.com/storage/families/f1tcb31xlj.png'
};
const zantiaCategory = 'Ar condicionado Zantia';
const products = [
 ['LS-01','Louça sanitária','Sanita suspensa','Formato de instalação mural que deixa o pavimento livre.','Cerâmica branca · instalação mural','sanita'],
 ['LS-02','Louça sanitária','Lavatório de pousar','Lavatório de cerâmica para instalação sobre bancada.','Cerâmica branca · instalação sobre bancada','lavatorio'],
 ["LS-03","Louça sanitária","Sanita compacta de chão","Modelo compacto com instalação ao chão.","Cerâmica branca · instalação ao chão","sanitaChao"],
 ["LS-04","Louça sanitária","Bidé suspenso","Bidé com fixação mural que deixa o pavimento livre.","Cerâmica branca · instalação mural","bide"],
 ["LS-05","Louça sanitária","Lavatório com pedestal","Lavatório apoiado sobre pedestal para casa de banho.","Porcelana branca · com pedestal","pedestal"],
 ["LS-06","Louça sanitária","Lavatório rectangular de pousar","Lavatório de linhas rectas para montagem sobre bancada.","Cerâmica branca · instalação sobre bancada","rectangular"],
 ['LS-07','Louça sanitária','Lavatório mural Velvet — Sanitana','Lavatório de instalação mural da linha Velvet. A fotografia mostra uma variante da linha.','Sanitana · instalação mural · medida sob consulta','velvet'],
 ['LS-08','Louça sanitária','Sanita Matrix Quadrada','Sanita de linhas quadradas divulgada pela SANITOP. A fotografia mostra um modelo de referência visual.','Marca e referência técnica sob confirmação','matrix'],
 ...[9000,12000,18000,24000].map(capacity => [
  'ZT-'+capacity,zantiaCategory,'Zantia ASTIN '+capacity.toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' BTU/h',
  'Aparelho mural com compressor DC Inverter para arrefecimento e aquecimento.',
  'Fluido R32 · comando remoto · Wi-Fi opcional','zantia'
 ])
].map(([ref,category,name,description,spec,image])=>({ref,category,name,description,spec,image:productImages[image]}));
const $ = selector => document.querySelector(selector);
const grid = $('#grid');
const productDialog = $('#product');
const quote = $('#quote');
const summary = $('#summary');
const quotePreview = $('#quote-preview');
const whatsappLink = $('#quote-whatsapp');
const feedback = $('#feedback');
const categories = ['Todos','Louça sanitária',zantiaCategory];
const cart = new Map();
let category = 'Todos';
let toastTimer;
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

function updateNavigation() {
 const section = window.location.hash;
 for (const link of document.querySelectorAll('header nav a')) {
  const active = link.hash === section &&
   (!link.dataset.category || link.dataset.category === category);
  if (active) link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 }
}
window.addEventListener('hashchange',updateNavigation);

function updateCount() {
 const count = $('#count');
 const quantity = [...cart.values()].reduce((sum,value)=>sum+value,0);
 count.textContent = quantity;
 count.hidden = quantity === 0;
}

function drawCatalog() {
 updateNavigation();
 const query = normalize($('#search').value);
 const visible = products.filter(p => (category === 'Todos' || p.category === category) && normalize(p.name+' '+p.ref+' '+p.category).includes(query));
 for (const button of $('#categories').children) button.setAttribute('aria-pressed', button.textContent === category);
 $('#results').textContent = visible.length ? visible.length + (visible.length === 1 ? ' produto' : ' produtos') : 'Nenhum produto encontrado.';
 grid.innerHTML = visible.map(p => `
  <article class="card">
   <img src="${p.image}" alt="Imagem ilustrativa de ${p.name}" loading="lazy">
   <div class="card-body"><p class="meta">${p.ref} · ${p.category}</p><h3>${p.name}</h3>${p.ref === "LS-08" ? '<p class="meta">Fotografia de modelo semelhante</p>' : ''}
   <div class="actions"><button class="outline" data-detail="${p.ref}" aria-label="Ver ficha de ${p.name}">Ver ficha</button>
   <button class="button" data-add="${p.ref}" aria-label="Adicionar ${p.name} à cotação">Adicionar</button></div></div>
  </article>`).join('');
}

function updateQuote() {
 updateCount();
 quotePreview.hidden = true;
 $('#quote-items').innerHTML = products.filter(p=>cart.has(p.ref)).map(p=>`
  <div class="quote-row"><div><strong>${p.name}</strong><small>${p.ref}</small></div>
  <label>Qtd.<input type="number" min="1" max="999" step="1" value="${cart.get(p.ref)}" data-quantity="${p.ref}" aria-label="Quantidade de ${p.name}"></label>
  <button type="button" class="outline" data-remove="${p.ref}" aria-label="Remover ${p.name}">Remover</button></div>
 `).join('') || '<p class="muted">Adicione produtos do catálogo ou descreva o seu projecto abaixo.</p>';
}

function addProduct(p) {
 cart.set(p.ref,Math.min(999,(cart.get(p.ref)||0)+1));
 updateQuote();
 feedback.textContent = p.name + ' · adicionado à cotação';
 feedback.hidden = false;
 clearTimeout(toastTimer);
 toastTimer = setTimeout(()=>{feedback.hidden=true},2400);
}

for (const label of categories) {
 const button = document.createElement('button');
 button.type = 'button';
 button.className = 'chip';
 button.textContent = label;
 button.addEventListener('click',()=>{category=label;drawCatalog()});
 $('#categories').append(button);
}
for (const link of document.querySelectorAll('[data-category]')) {
 link.addEventListener('click',()=>{
  category=link.dataset.category;
  $('#search').value='';
  drawCatalog();
 });
}
$('#search').addEventListener('input',drawCatalog);
grid.addEventListener('click',event=>{
 const button = event.target.closest('button');
 if (!button) return;
 const p = products.find(item=>item.ref===(button.dataset.detail || button.dataset.add));
 if (!p) return;
 if (button.dataset.add) { addProduct(p); return; }
 $('#product-content').innerHTML = `<img src="${p.image}" alt="Imagem ilustrativa de ${p.name}"><p class="eyebrow">${p.category} · ${p.ref}</p><h2>${p.name}</h2><p>${p.description}</p><p class="muted">${p.spec}</p>${p.category === zantiaCategory ? '<p><a href="https://www.zantia.com/storage/documents/g3pcpl4mk0.pdf#page=13" target="_blank" rel="noopener">Consultar catálogo Zantia</a></p>' : ''}<button type="button" class="button">Adicionar à cotação</button>`;
 $('#product-content button').addEventListener('click',()=>{addProduct(p);productDialog.close()});
 productDialog.showModal();
});

for (const id of ['#quote-open','#pro-open','#sinergia-open']) $(id).addEventListener('click',()=>{updateQuote();quote.showModal()});
for (const dialog of [productDialog,quote]) dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
$('#quote-items').addEventListener('change',event=>{
 const input = event.target;
 if (!input.dataset.quantity) return;
 const quantity = Math.min(999,Math.max(1,Math.trunc(input.valueAsNumber)||1));
 input.value = quantity;
 cart.set(input.dataset.quantity,quantity);
 updateCount();
 quotePreview.hidden = true;
});
$('#quote-items').addEventListener('click',event=>{
 const ref = event.target.dataset.remove;
 if (ref) {cart.delete(ref);updateQuote();$('#quote-form input').focus()}
});
$('#quote-form').addEventListener('input',()=>{quotePreview.hidden=true});
$('#quote-form').addEventListener('submit',event=>{
 event.preventDefault();
 const fields = new FormData(event.currentTarget);
 const details = fields.get('detalhes').trim();
 if (!cart.size && !details) {
  const input = event.currentTarget.elements.detalhes;
  input.setCustomValidity('Descreva o projecto ou adicione um produto.');
  input.reportValidity();
  input.setCustomValidity('');
  return;
 }
 const lines = ['PEDIDO DE COTAÇÃO · DEMONSTRAÇÃO','', 'Nome: '+fields.get('nome')];
 for (const [field,label] of [['empresa','Empresa'],['email','E-mail'],['local','Local']]) {
  const value = fields.get(field).trim();
  if (value) lines.push(label+': '+value);
 }
 if (cart.size) {
  lines.push('','PRODUTOS');
  for (const p of products) if (cart.has(p.ref)) lines.push(p.ref+' · '+p.name+' · '+cart.get(p.ref)+' un.');
 }
 if (details) lines.push('','DETALHES',details);
 summary.textContent = lines.join('\n');
 whatsappLink.href = 'https://wa.me/?text=' + encodeURIComponent(summary.textContent);
 quotePreview.hidden = false;
 summary.focus();
});
drawCatalog();
updateQuote();

const gallery = document.querySelector('.hero-photo');
const gallerySlides = [...gallery.querySelectorAll('.hero-slide')];
const galleryControls = gallery.querySelector('.hero-slide-controls');
const galleryPosition = gallery.querySelector('.hero-slide-position');
const galleryPause = gallery.querySelector('[data-slide-pause]');
let galleryIndex = 0;
let galleryTimer;
const reducedGalleryMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let galleryPaused = reducedGalleryMotion.matches;
let galleryAnimations = [];

function showGallerySlide(direction) {
 let next = galleryIndex;
 for (let offset = 1; offset < gallerySlides.length; offset += 1) {
  const index = (galleryIndex + direction * offset + gallerySlides.length) % gallerySlides.length;
  const image = gallerySlides[index];
  if (image.complete && image.naturalWidth > 0) {
   next = index;
   break;
  }
 }
 if (next === galleryIndex) return;
 const outgoing = gallerySlides[galleryIndex];
 const incoming = gallerySlides[next];
 for (const animation of galleryAnimations) animation.cancel();
 galleryAnimations = [];
 outgoing.classList.remove('is-current');
 outgoing.setAttribute('aria-hidden','true');
 incoming.classList.add('is-current');
 incoming.removeAttribute('aria-hidden');
 if (!reducedGalleryMotion.matches && typeof incoming.animate === 'function') {
  const motion = { duration: 700, easing: 'cubic-bezier(.25,.65,.35,1)' };
  galleryAnimations = [
   outgoing.animate([
    { transform: 'translateX(0)', visibility: 'visible' },
    { transform: 'translateX(' + (-direction * 100) + '%)', visibility: 'visible' }
   ], motion),
   incoming.animate([
    { transform: 'translateX(' + (direction * 100) + '%)' },
    { transform: 'translateX(0)' }
   ], motion)
  ];
 }
 galleryIndex = next;
 galleryPosition.textContent = (galleryIndex + 1) + ' / ' + gallerySlides.length;
}

function scheduleGallery() {
 clearInterval(galleryTimer);
 galleryPause.textContent = galleryPaused ? 'Reproduzir' : 'Pausar';
 if (!galleryPaused && !document.hidden) {
  galleryTimer = setInterval(() => showGallerySlide(1), 5500);
 }
}

gallery.querySelector('[data-slide-prev]').addEventListener('click', () => { showGallerySlide(-1); scheduleGallery(); });
gallery.querySelector('[data-slide-next]').addEventListener('click', () => { showGallerySlide(1); scheduleGallery(); });
galleryPause.addEventListener('click', () => { galleryPaused = !galleryPaused; scheduleGallery(); });
document.addEventListener('visibilitychange', scheduleGallery);
galleryControls.hidden = false;
scheduleGallery();
