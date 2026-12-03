const products = [
 ['CB-01','Casa de banho','Móvel suspenso 60','Formato compacto para espaços reduzidos.','Móvel suspenso · largura ilustrativa de 60 cm','showroom'],
 ['CB-02','Casa de banho','Móvel suspenso 80','Frente em madeira e arrumação sob o lavatório.','Móvel suspenso · largura ilustrativa de 80 cm','ceramica'],
 ['CB-03','Casa de banho','Móvel com lavatório 100','Conjunto com superfície ampla de apoio.','Conjunto suspenso · largura ilustrativa de 100 cm','showroom'],
 ['CB-04','Casa de banho','Sanita compacta','Louça branca para montagem ao chão.','Cerâmica branca · montagem ao chão','ceramica'],
 ['CB-05','Casa de banho','Sanita suspensa','Formato com instalação mural e chão desimpedido.','Cerâmica branca · montagem mural','ceramica'],
 ['AV-01','Climatização','Isolamento tubular 9 mm','Exemplo de isolamento para tubagens de climatização.','Formato tubular · espessura ilustrativa de 9 mm','avac'],
 ['AV-02','Climatização','Isolamento tubular 13 mm','Exemplo de isolamento em diferentes espessuras.','Formato tubular · espessura ilustrativa de 13 mm','avac'],
 ['AV-03','Climatização','Manta isolante 19 mm','Exemplo de manta flexível para superfícies de maior dimensão.','Formato em manta · espessura ilustrativa de 19 mm','avac']
].map(([ref,category,name,description,spec,image])=>({ref,category,name,description,spec,image}));
const $ = selector => document.querySelector(selector);
const grid = $('#grid');
const productDialog = $('#product');
const quote = $('#quote');
const summary = $('#summary');
const quotePreview = $('#quote-preview');
const whatsappLink = $('#quote-whatsapp');
const feedback = $('#feedback');
const categories = ['Todos','Casa de banho','Climatização'];
const cart = new Map();
let category = 'Todos';
let toastTimer;
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

function drawCatalog() {
 const query = normalize($('#search').value);
 const visible = products.filter(p => (category === 'Todos' || p.category === category) && normalize(p.name+' '+p.ref+' '+p.category).includes(query));
 for (const button of $('#categories').children) button.setAttribute('aria-pressed', button.textContent === category);
 $('#results').textContent = visible.length ? visible.length + (visible.length === 1 ? ' produto' : ' produtos') : 'Nenhum produto encontrado.';
 grid.innerHTML = visible.map(p => `
  <article class="card">
   <img src="media/${p.image}.jpg" alt="Imagem ilustrativa" loading="lazy">
   <div class="card-body"><p class="meta">${p.ref} · ${p.category}</p><h3>${p.name}</h3>
   <div class="actions"><button class="outline" data-detail="${p.ref}" aria-label="Ver ficha de ${p.name}">Ver ficha</button>
   <button class="button" data-add="${p.ref}" aria-label="Adicionar ${p.name} à cotação">Adicionar</button></div></div>
  </article>`).join('');
}

function updateQuote() {
 $('#count').textContent = [...cart.values()].reduce((sum, quantity)=>sum+quantity,0);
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
$('#search').addEventListener('input',drawCatalog);
grid.addEventListener('click',event=>{
 const button = event.target.closest('button');
 if (!button) return;
 const p = products.find(item=>item.ref===(button.dataset.detail || button.dataset.add));
 if (!p) return;
 if (button.dataset.add) { addProduct(p); return; }
 $('#product-content').innerHTML = `<img src="media/${p.image}.jpg" alt="Imagem ilustrativa"><p class="eyebrow">${p.category} · ${p.ref}</p><h2>${p.name}</h2><p>${p.description}</p><p class="muted">${p.spec}</p><button type="button" class="button">Adicionar à cotação</button>`;
 $('#product-content button').addEventListener('click',()=>{addProduct(p);productDialog.close()});
 productDialog.showModal();
});

for (const id of ['#quote-open','#pro-open']) $(id).addEventListener('click',()=>{updateQuote();quote.showModal()});
for (const dialog of [productDialog,quote]) dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
$('#quote-items').addEventListener('change',event=>{
 const input = event.target;
 if (!input.dataset.quantity) return;
 const quantity = Math.min(999,Math.max(1,Math.trunc(input.valueAsNumber)||1));
 input.value = quantity;
 cart.set(input.dataset.quantity,quantity);
 $('#count').textContent = [...cart.values()].reduce((sum,value)=>sum+value,0);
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
