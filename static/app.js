const labels = {overview:"Visão geral",inbox:"Conversas",tickets:"Solicitações",knowledge:"Base de conhecimento",automation:"Automações",team:"Equipe",settings:"Configurações"};
function showPage(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const target=document.getElementById('page-'+page); if(target)target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  const crumb=document.getElementById('crumb'); if(crumb)crumb.textContent=labels[page]||'Visão geral';
  if(window.lucide)lucide.createIcons();
}
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
let toastTimer;
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function addMessage(text,who){
  const box=document.getElementById('chat-messages');const row=document.createElement('div');row.className='message '+who;
  if(who==='bot'){const av=document.createElement('div');av.className='message-avatar';av.innerHTML='<i data-lucide="sparkles"></i>';row.appendChild(av)}
  const inner=document.createElement('div');const bubble=document.createElement('div');bubble.className='bubble';bubble.textContent=text;inner.appendChild(bubble);
  const meta=document.createElement('small');meta.textContent=(who==='bot'?'Assistente AtendeAI':'Você')+' · agora';inner.appendChild(meta);row.appendChild(inner);box.appendChild(row);box.scrollTop=box.scrollHeight;if(window.lucide)lucide.createIcons();
}
async function sendMessage(){
  const input=document.getElementById('chat-input');const message=input.value.trim();if(!message)return;
  input.value='';addMessage(message,'user');
  const classification=document.getElementById('classification');classification.textContent='Analisando solicitação...';
  try{
    const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
    if(!res.ok)throw new Error('Falha na resposta');const data=await res.json();
    addMessage(data.reply,'bot');classification.textContent=data.category+(data.handoff?' · encaminhar para equipe':' · classificado');
  }catch(e){addMessage('Não foi possível conectar ao servidor. Verifique se o backend está em execução.','bot');classification.textContent='Falha na conexão'}
}
function sendQuick(text){document.getElementById('chat-input').value=text;sendMessage()}
function ask(label,placeholder=''){return window.prompt(label,placeholder)}
function makeButton(text,fn){const b=document.createElement('button');b.type='button';b.className='outline-action';b.textContent=text;b.addEventListener('click',fn);return b}
function addTicket(){
 const client=ask('Nome do cliente:'); if(!client||!client.trim())return;
 const subject=ask('Assunto da solicitação:'); if(!subject||!subject.trim())return;
 const tbody=document.querySelector('#page-tickets tbody');const tr=document.createElement('tr');
 const id='#AT-'+(2049+tbody.children.length);
 [id,client,subject,'Normal','Aberto'].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===4){td.className='ticket-status';td.textContent='Em andamento'}tr.appendChild(td)});
 tr.title='Clique para alterar o status';tr.style.cursor='pointer';tr.addEventListener('click',()=>{const s=ask('Novo status (Em andamento, Aguardando ou Resolvido):',tr.lastChild.textContent);if(s)tr.lastChild.textContent=s;});
 tbody.prepend(tr);toast('Solicitação criada com sucesso');
}
function addArticle(){
 const title=ask('Título do artigo:');if(!title||!title.trim())return;
 const answer=ask('Resumo ou resposta do artigo:');if(!answer||!answer.trim())return;
 const category=ask('Categoria:','GERAL')||'GERAL';
 const card=document.createElement('article');card.className='panel faq-card';
 const cat=document.createElement('span');cat.className='faq-category';cat.textContent=category.toUpperCase();
 const h=document.createElement('h3');h.textContent=title;
 const p=document.createElement('p');p.textContent=answer;
 const bottom=document.createElement('div');bottom.className='faq-bottom';const date=document.createElement('span');date.textContent='Adicionado agora';const edit=makeButton('Editar',()=>{const t=ask('Editar título:',h.textContent);if(t)h.textContent=t;const a=ask('Editar resumo:',p.textContent);if(a)p.textContent=a;});const del=makeButton('Excluir',()=>{if(confirm('Excluir este artigo?'))card.remove()});
 bottom.append(date,edit,del);card.append(cat,h,p,bottom);document.getElementById('faq-grid').appendChild(card);toast('Artigo adicionado');
}
function toggleAutomation(){
 const status=document.querySelector('#page-automation .automation-banner .pill');
 const active=status.textContent.trim()==='Ativo';status.textContent=active?'Pausado':'Ativo';status.className='pill '+(active?'waiting':'resolved');toast(active?'Automação pausada':'Automação ativada');
}
function inviteMember(){
 const name=ask('Nome da pessoa:');if(!name||!name.trim())return;
 const email=ask('E-mail da pessoa:');if(!email||!email.trim())return;
 const card=document.createElement('div');card.className='panel team-card';const av=document.createElement('div');av.className='customer-avatar big';av.textContent=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
 const info=document.createElement('div');const strong=document.createElement('strong');strong.textContent=name;const p=document.createElement('p');p.textContent=email;info.append(strong,p);const status=document.createElement('span');status.className='pill waiting';status.textContent='Convite enviado';card.append(av,info,status);document.querySelector('#page-team').appendChild(card);toast('Convite registrado no protótipo');
}
function saveSettings(){
 const fields=document.querySelectorAll('#page-settings .settings-card input');const values=[...fields].map(x=>x.value);
 localStorage.setItem('atendeai-settings',JSON.stringify(values));toast('Configurações salvas neste navegador');
}
function loadSettings(){try{const v=JSON.parse(localStorage.getItem('atendeai-settings')||'null');if(v){document.querySelectorAll('#page-settings .settings-card input').forEach((x,i)=>{if(v[i]!==undefined)x.value=v[i]})}}catch(e){}}
function initInnerActions(){
 const buttons=[...document.querySelectorAll('button[onclick]')];
 buttons.forEach(b=>{
  const code=b.getAttribute('onclick')||'';
  if(code.includes("Novo ticket criado"))b.onclick=addTicket;
  else if(code.includes("Novo artigo adicionado"))b.onclick=addArticle;
  else if(code.includes("Editor visual disponível"))b.onclick=toggleAutomation;
  else if(code.includes("Convite enviado"))b.onclick=inviteMember;
  else if(code.includes("Configurações salvas"))b.onclick=saveSettings;
  else if(code.includes("Solicitação encaminhada"))b.onclick=()=>{document.getElementById('classification').textContent='Encaminhado para equipe humana';toast('Atendimento marcado para transferência')};
  else if(code.includes("Filtro aplicado"))b.onclick=()=>{const term=ask('Filtrar por cliente, protocolo ou categoria:');if(term===null)return;document.querySelectorAll('#page-tickets tbody tr').forEach(tr=>tr.hidden=!tr.textContent.toLowerCase().includes(term.toLowerCase()));toast('Filtro aplicado')};
  else if(code.includes("Central de ajuda"))b.onclick=()=>showPage('knowledge');
  else if(code.includes("Você está em dia"))b.onclick=()=>toast('Nenhuma nova notificação.');
 });
 // Conversas selecionáveis e pesquisa
 document.querySelectorAll('.conversation').forEach((item,index)=>item.addEventListener('click',()=>{
  document.querySelectorAll('.conversation').forEach(x=>x.classList.remove('active'));item.classList.add('active');
  const name=item.querySelector('.conv-info strong')?.textContent||'Cliente';
  const head=document.querySelector('.details-panel .detail-profile strong');if(head)head.textContent=name;
  toast('Conversa de '+name+' selecionada');
 }));
 const search=document.querySelector('.conversation-search input');
 if(search)search.addEventListener('input',()=>document.querySelectorAll('.conversation').forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(search.value.toLowerCase())));
 document.querySelectorAll('.filter-tabs button').forEach((b,i)=>b.addEventListener('click',()=>{
  document.querySelectorAll('.filter-tabs button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');
  document.querySelectorAll('.conversation').forEach((c,j)=>c.hidden=i===1&&j!==0);
 }));
 const period=document.getElementById('chart-period');if(period)period.addEventListener('change',()=>toast('Período atualizado: '+period.value));
 document.querySelectorAll('#page-knowledge .faq-card').forEach(card=>{card.style.cursor='pointer';card.addEventListener('click',e=>{if(e.target.closest('button'))return;const h=card.querySelector('h3')?.textContent;const p=card.querySelector('p')?.textContent;const updated=ask('Editar resposta/resumo de "'+h+'":',p);if(updated!==null)card.querySelector('p').textContent=updated;})});
 loadSettings();
}
document.addEventListener('DOMContentLoaded',initInnerActions);
if(window.lucide)lucide.createIcons();
