const $=id=>document.getElementById(id),modal=$('modal'),motion=$('motion'),track=$('track')
const words=['Cozinha brasileira','Fogo de chão','Ingredientes locais','Da feira à mesa','Brasa','Sabores do Piauí','Comida de verdade','Feito em casa'].map(w=>'<span><i></i>'+w+'</span>').join('')
track.innerHTML='<div>'+words+'</div><div aria-hidden="true">'+words+'</div>'
function pause(s){track.classList.toggle('still',s);motion.textContent=s?'▶':'Ⅱ';motion.setAttribute('aria-label',s?'Reproduzir faixa':'Pausar faixa')}
pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
motion.onclick=()=>pause(!track.classList.contains('still'))
function menu(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open)}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menu(false)
const cats=['Todos','Entradas','Principais','Sobremesas','Bebidas'],items=[
['Dadinhos de tapioca',29,1,'Queijo coalho e geleia de pimenta da casa. Seis unidades.'],
['Croquetes de carne',32,1,'Carne de panela desfiada e maionese de alho. Seis unidades.'],
['Moqueca de camarão',86,2,'Leite de coco, dendê, pimentões e arroz branco.'],
['Risoto de cogumelos',58,2,'Cogumelos salteados, caldo de legumes e ervas frescas.'],
['Pudim de leite',19,3,'Pudim assado em banho-maria com calda de caramelo.'],
['Bolo de chocolate',24,3,'Massa de cacau e ganache de chocolate meio amargo.'],
['Caju da varanda',18,4,'Caju, hortelã, limão e água com gás. Sem álcool, 350 ml.'],
['Picanha na brasa',79,2,'Purê de mandioca, chimichurri, vagens e tomates na grelha.']]
const cart=items.map(()=>0),money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),total=()=>cart.reduce((s,q,i)=>s+q*items[i][1],0)
function filter(c=0){
$('filters').innerHTML=cats.map((v,i)=>'<button aria-pressed="'+(i===c)+'" onclick="filter('+i+')">'+v+'</button>').join('')
$('grid').innerHTML=[7,0,2,3,1,4,5,6].filter(i=>!c||items[i][2]===c).map(i=>{
let [n,p,,d]=items[i]
return `<article>${i===7?'<div class="dish"></div>':'<div class="photo p'+i+'"></div>'}<h3>${n}</h3><p>${d}</p><div class="row"><b>${money(p)}</b><button class="add" aria-label="Adicionar ${n}" onclick="change(${i},1);basket()">+</button></div></article>`}).join('')}
filter()
function change(i,d){cart[i]=Math.max(0,cart[i]+d);$('count').textContent=cart.reduce((a,b)=>a+b,0);$('order').textContent='Ver sacola · '+money(total())}
function show(t,h){menu(false);$('content').innerHTML='<h2 id="title">'+t+'</h2>'+h;if(!modal.open)modal.showModal();modal.scrollTop=0}
function share(t){window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener,noreferrer')}
const note='<p>Esta é uma demonstração. O WhatsApp abre com o texto pronto para você escolher o contato. A solicitação depende de confirmação.</p>'
function basket(){
if(!total())return show('Sua sacola','<p>Ainda não há pratos na sacola.</p><a class="btn" href="#cardapio" onclick="modal.close()">Ver cardápio</a>')
show('Para retirar',cart.map((q,i)=>!q?'':`<div class="row"><span>${items[i][0]}<br><b>${money(q*items[i][1])}</b></span><button class="add" aria-label="Diminuir ${items[i][0]}" onclick="change(${i},-1);basket()">−</button>${q}<button class="add" aria-label="Aumentar ${items[i][0]}" onclick="change(${i},1);basket()">+</button></div>`).join('')+'<div class="row"><strong>Total</strong><b>'+money(total())+'</b></div><label>Observações<textarea maxlength="350" id="obs"></textarea></label><button onclick="modal.close()">+ Continuar escolhendo</button>'+note+'<button class="btn" onclick="checkout()">Pedir pelo WhatsApp</button>')
$('obs').value=obsText;$('obs').oninput=e=>obsText=e.target.value}
let obsText=''
function checkout(){share('Olá, Casa Braseá! Pedido para retirada\n'+cart.map((q,i)=>q?q+' × '+items[i][0]+'\n':'').join('')+'Total '+money(total())+'\n'+obsText+'\nQual o horário de retirada?')}
function now(){return new Date(Date.now()-10800000).toISOString().slice(0,16)}
function slots(date,current=now()){
if(!date)return []
let d=new Date(date+'T12:00:00Z').getUTCDay()
return (d===1?[]:d===0?['11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00']:['11:30','12:00','12:30','13:00','13:30','14:00','18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30','22:00']).filter(t=>date+'T'+t>current)}
function book(evento=false){
show(evento?'Planejar evento':'Reservar mesa',`<form id="booking"><label>Nome<input required maxlength="70" id="person" autocomplete="given-name" pattern=".*\\S.*"></label><label>Pessoas (${evento?'9 a 50':'1 a 8'})<input id="qty" type="number" required min="${evento?9:1}" max="${evento?50:8}" value="${evento?12:2}"></label><label>Data<input type="date" id="day" required min="${now().slice(0,10)}"></label><label>Horário<select required id="hour"><option value="">Escolha a data</option></select></label><button type="button" onclick="book(${!evento})">${evento?'Até 8 pessoas? Reservar mesa':'Mais de 8 pessoas? Planejar evento'}</button>${note}<button class="btn">Solicitar pelo WhatsApp</button></form>`)
const refresh=()=>{let a=slots($('day').value);$('hour').innerHTML=a.length?a.map(t=>'<option>'+t+'</option>').join(''):'<option value="">Sem horários. Escolha outra data</option>'}
$('day').oninput=refresh
$('booking').onsubmit=e=>{e.preventDefault();let d=$('day').value,t=$('hour').value;if(!slots(d).includes(t))return refresh();share('Olá, Casa Braseá! Sou '+$('person').value.trim()+' e gostaria de solicitar '+(evento?'um evento':'uma mesa')+' para '+$('qty').value+' pessoas em '+d.split('-').reverse().join('/')+' às '+t+'. Há disponibilidade?')}}
