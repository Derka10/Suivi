D.plan||=[];D.stock||=[];D.extra||=[];D.choix||={};
// nom, mot espagnol, kcal, protéines, glucides, lipides (pour 100 g), repère pratique
const ING={poulet:['Blanc de poulet','pechuga pollo',110,23,0,2,'1 filet = 150 g'],riz:['Riz cru','arroz',355,7,79,1,'1 verre = 180 g'],pates:['Pâtes crues','macarron',355,12,72,2,'1 bol = 90 g'],
oeuf:['Œufs','huevos',145,13,1,10,'1 œuf = 55 g'],avoine:["Flocons d'avoine",'copos avena',375,13,60,7,'1 c. à soupe = 10 g'],lait:['Lait demi-écrémé','leche semidesnatada',46,3,5,2,'1 verre = 200 ml'],
yaourt:['Yaourt grec nature','yogur griego natural',120,4,4,10,'1 pot = 125 g'],banane:['Banane','banana',90,1,20,0,'1 banane = 120 g'],thon:['Thon au naturel','atun natural',105,24,0,1,'1 boîte = 60 g'],
lentilles:['Lentilles cuites','lenteja cocida',100,8,14,1,'1 bol = 200 g'],tomate:['Tomates','tomate',20,1,3,0,'1 tomate = 120 g'],courgette:['Courgettes','calabacin',20,1,3,0,'1 courgette = 250 g'],
pain:['Pain complet','pan integral',250,10,42,3,'1 tranche = 30 g'],huile:["Huile d'olive",'aceite oliva virgen',900,0,0,100,'1 c. à soupe = 10 g'],boeuf:['Bœuf haché 5 %','picada vacuno',125,21,0,5,'1 steak = 125 g']};
// nom, type, minutes, ingrédients en g ou ml pour 1 portion, préparation
const REC=[
['Porridge banane','Petit-déjeuner',5,{avoine:60,lait:250,banane:120},"Chauffer l'avoine et le lait 3 min, ajouter la banane."],
['Œufs brouillés sur pain','Petit-déjeuner',10,{oeuf:165,pain:60,huile:5},"Battre les œufs, cuire à feu doux dans l'huile, servir sur le pain."],
['Yaourt, avoine et banane','Collation',5,{yaourt:125,avoine:30,banane:120},'Tout mélanger.'],
['Poulet, riz, courgette','Déjeuner',30,{poulet:150,riz:90,courgette:200,huile:10},'Cuire le riz. Poêler le poulet et la courgette en dés.'],
['Pâtes au thon et tomate','Déjeuner',15,{pates:100,thon:120,tomate:200,huile:10},'Cuire les pâtes. Réchauffer la tomate avec le thon et mélanger.'],
['Bolognaise','Dîner',30,{pates:90,boeuf:125,tomate:200,huile:5},'Saisir le bœuf, ajouter la tomate, mijoter 15 min. Servir sur les pâtes.'],
['Salade lentilles, œuf, tomate','Dîner',15,{lentilles:250,oeuf:110,tomate:150,huile:10},'Cuire les œufs durs 10 min, assembler avec le reste.'],
['Sandwich au poulet','Déjeuner',15,{pain:90,poulet:120,tomate:100,huile:5},'Poêler le poulet, garnir le pain.']];
let ft='',fm=99,open=-1,done=-1;
const jour=n=>new Date(Date.now()+n*864e5).toLocaleDateString('fr-FR');
const macro=(q,j)=>Object.entries(q).reduce((a,[k,g])=>a+ING[k][j]*g/100,0);
const stock=k=>D.stock.filter(s=>s.k==k).reduce((a,s)=>a+s.q,0);
const rerender=()=>{save();show()};
function besoins(){const t={};D.plan.filter(p=>p.d==jour(0)||p.d==jour(1)).forEach(p=>Object.entries(REC[p.r][3]).forEach(([k,g])=>t[k]=(t[k]||0)+g));
return Object.entries(t).map(([k,g])=>[k,Math.round(g-stock(k))]).filter(x=>x[1]>0)}
views.Recettes=()=>{const plan=[0,1].map(n=>`<div class="c">${n?'Demain':"Aujourd'hui"}`+D.plan.map((p,i)=>p.d!=jour(n)?'':`<div class="r"><span>${REC[p.r][0]}</span><button onclick="done=${i};show()">Mangé</button><button onclick="D.plan.splice(${i},1);done=-1;rerender()">Retirer</button></div>`+(done==i?Object.entries(REC[p.r][3]).map(([k,g])=>`<label><small>${ING[k][0]} réellement utilisé (g/ml)</small><input id="u_${k}" inputmode="decimal" value="${g}"></label>`).join('')+`<button onclick="valider(${i})">Valider</button>`:'')).join('')+'</div>').join('');
const list=REC.map((r,i)=>(ft&&r[1]!=ft)||r[2]>fm?'':`<div class="c"><div class="r" onclick="open=${open==i?-1:i};show()"><span>${r[0]}<br><small>${r[1]}, ${r[2]} min, ${Math.round(macro(r[3],2))} kcal, ${Math.round(macro(r[3],3))} g prot.</small></span></div>`+(open==i?Object.entries(r[3]).map(([k,g])=>`<p>${ING[k][0]} : ${g} g/ml <small>(${ING[k][6]})</small></p>`).join('')+`<p>${r[4]}</p><button onclick="planifier(${i},0)">Prévoir aujourd'hui</button><button onclick="planifier(${i},1)">Prévoir demain</button>`:'')+'</div>').join('');
return`<h1>Recettes</h1>${plan}<select onchange="ft=this.value;show()">${opt('','Tous les repas',ft)+['Petit-déjeuner','Déjeuner','Dîner','Collation'].map(t=>opt(t,t,ft)).join('')}</select><select onchange="fm=+this.value;show()">${[[99,'Toutes les durées'],[5,'5 min'],[15,'15 min ou moins'],[30,'30 min ou moins']].map(([v,l])=>opt(v,l,fm)).join('')}</select><button onclick="ft='';fm=99;open=Math.floor(Math.random()*REC.length);show()">Surprends-moi</button>${list}<small>Valeurs nutritionnelles approximatives.</small>`};
function planifier(r,n){D.plan.push({d:jour(n),r});open=done=-1;rerender();scrollTo(0,0)}
function valider(i){const r=REC[D.plan[i].r],q={};for(const k in r[3])q[k]=num('u_'+k);
for(const k in q){let reste=q[k];D.stock.filter(s=>s.k==k).sort((a,b)=>(a.x||'9').localeCompare(b.x||'9')).forEach(s=>{const u=Math.min(s.q,reste);s.q-=u;reste-=u})}
D.stock=D.stock.filter(s=>s.q>0);const e={id:Date.now(),d:day(),n:r[0],g:Math.round(Object.values(q).reduce((a,b)=>a+b,0))};
['kcal','prot','glu','lip'].forEach((m,j)=>e[m]=macro(q,j+2));D.log.push(e);D.plan.splice(i,1);done=-1;rerender()}
views.Courses=()=>{const limite=new Date(Date.now()+3*864e5).toISOString().slice(0,10);
return`<h1>Courses</h1><div class="c">À acheter pour aujourd'hui et demain`+(besoins().map(([k,g])=>{const p=D.choix[k];return`<div class="r"><span>${ING[k][0]}, ${g} g/ml<br><small>${p?esc(p.n)+', '+esc(p.prix)+' €':''}</small></span><button onclick="produits('${k}')">Produit</button><button onclick="achete('${k}',${g})">Acheté</button></div><div id="p_${k}"></div>`}).join('')||'<p><small>Rien à acheter. Prévois des recettes.</small></p>')+D.extra.map((x,i)=>`<div class="r"><span>${esc(x)}</span><button onclick="D.extra.splice(${i},1);rerender()">Acheté</button></div>`).join('')+`<input id="ex1" placeholder="Autre article"><button onclick="if($('ex1').value){D.extra.push($('ex1').value);rerender()}">Ajouter à la liste</button></div>
<div class="c">Inventaire`+D.stock.map((s,i)=>`<div class="r"><span>${ING[s.k][0]}, ${Math.round(s.q)} g/ml<br><small>${s.x?(s.x<=limite?'À consommer vite : ':'Péremption : ')+s.x.split('-').reverse().join('/'):''}</small></span><button onclick="D.stock.splice(${i},1);rerender()">Terminé</button></div>`).join('')+`<select id="sk">${Object.entries(ING).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select>${field('sq','Quantité (g ou ml)')}<label><small>Péremption (facultatif)</small><input type="date" id="sx"></label><button onclick="if(num('sq')>0){D.stock.push({k:$('sk').value,q:num('sq'),x:$('sx').value});rerender()}">Ajouter au stock</button></div>`};
let prop=[];
function produits(k){const w=ING[k][1].split(' ');prop=cat.filter(p=>{const n=p.n.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');return w.every(x=>n.includes(x))}).slice(0,6);
$('p_'+k).innerHTML=prop.map((p,i)=>`<div class="r"><img src="${esc(p.img)}" alt=""><span>${esc(p.n)}<br><small>${esc(p.prix)} €</small></span><button onclick="D.choix['${k}']=prop[${i}];rerender()">Choisir</button></div>`).join('')||'<small>Aucun produit trouvé.</small>'}
function achete(k,g){D.stock.push({k,q:g,x:''});rerender()}
document.head.insertAdjacentHTML('beforeend','<style>nav button{font-size:12px;padding:10px 0}</style>');
show();
