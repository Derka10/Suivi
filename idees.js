Object.assign(ING,{dinde:['Escalope de dinde','pechuga pavo',105,23,0,1,'1 escalope = 130 g'],saumon:['Saumon','salmon',200,20,0,13,'1 pavé = 125 g'],cabillaud:['Cabillaud','bacalao',80,18,0,1,'1 filet = 130 g'],tofu:['Tofu','tofu',120,13,2,7,'1 bloc = 200 g'],
semoule:['Semoule crue','cuscus',355,12,72,2,'1 verre = 170 g'],patate:['Pommes de terre','patata',80,2,17,0,'1 moyenne = 150 g'],poischiche:['Pois chiches cuits','garbanzo cocido',120,7,16,3,'1 bol = 200 g'],
brocoli:['Brocoli','brocoli',30,3,3,0,'1 tête = 300 g'],poivron:['Poivron','pimiento',28,1,5,0,'1 poivron = 160 g'],carotte:['Carottes','zanahoria',35,1,7,0,'1 carotte = 100 g'],haricot:['Haricots verts','judia verde',30,2,4,0,'1 bol = 150 g'],
pomme:['Pomme','manzana',52,0,12,0,'1 pomme = 180 g'],fraise:['Fraises','fresa',33,1,6,0,'1 bol = 150 g']});
D.week||=Array.from({length:7},()=>({s:'',h:18}));D.non||=[];D.gen||=[];D.vus||=[];D.gen.forEach(r=>REC.push(r));
const PROT={poulet:15,dinde:12,boeuf:12,saumon:15,cabillaud:15,tofu:10,thon:3,oeuf:10},GLU={riz:20,pates:15,semoule:8,patate:25,pain:2,lentilles:5,poischiche:5},LEG=['tomate','courgette','brocoli','poivron','carotte','haricot'];
const STYLE=['au citron','aux herbes','au paprika','au curry','à l’ail'],REPAS={'Petit-déjeuner':.25,'Déjeuner':.35,'Collation':.1,'Dîner':.3};
const hh=new Date().getHours();
let im=hh<10?'Petit-déjeuner':hh<15?'Déjeuner':hh<18?'Collation':'Dîner',ij=0,it=20,idees=[];
const pick1=a=>a[Math.floor(Math.random()*a.length)],borne=(v,a,b)=>Math.round(Math.min(b,Math.max(a,v))/5)*5,ok=k=>!D.non.includes(k);
function contexte(){const s=D.week[new Date(Date.now()+ij*864e5).getDay()],h={'Petit-déjeuner':8,'Déjeuner':13,'Collation':17,'Dîner':20}[im];
let m='';if(s.s){const e=s.h-h;m=e>0&&e<=3?'avant':e<=0&&e>=-3?'après':'jour'}
const g=goals(),total=g.kcal+(s.s?150:-150);let k=total*REPAS[im];
if(!ij)k=Math.max(200,Math.min(k,total-D.log.filter(x=>x.d==day()).reduce((a,x)=>a+x.kcal,0)));
return{s:s.s,m,k,total,p:g.prot*REPAS[im]*(m=='après'||s.s=='Musculation'?1.15:1)}}
function compose(c){let q={},nom,t,prep;
if(im=='Petit-déjeuner'||im=='Collation'){const l=pick1(['yaourt','lait','oeuf'].filter(ok)),f=pick1(['banane','pomme','fraise'].filter(ok)),b=pick1((l=='oeuf'?['pain']:['avoine','pain']).filter(ok));if(!l||!f||!b)return;
q[l]=l=='lait'?250:l=='oeuf'?110:125;q[f]=120;q[b]=borne((c.k-macro(q,2))/ING[b][2]*100,20,120);t=l=='oeuf'?10:5;
nom=`${ING[b][0]}, ${ING[l][0].toLowerCase()} et ${ING[f][0].toLowerCase()}`;prep=l=='oeuf'?'Cuire les œufs, servir sur le pain avec le fruit à côté.':'Assembler le tout dans un bol ou sur le pain.'}
else{const p=pick1(Object.keys(PROT).filter(ok)),g=pick1(Object.keys(GLU).filter(ok)),l=pick1(LEG.filter(ok)),st=pick1(STYLE);if(!p||!g||!l)return;
t=Math.max(PROT[p],GLU[g])+5;if(t>it)return;
q[p]=borne(c.p/ING[p][3]*100,80,p=='tofu'?250:180);q[l]=200;q.huile=c.m=='avant'?5:10;
q[g]=borne((c.k-macro(q,2))/ING[g][2]*100,30,g=='patate'?450:['lentilles','poischiche'].includes(g)?350:160);
nom=`${ING[p][0]} ${st}, ${ING[g][0].replace(/ (crus?|crues|cuit.*)$/,'').toLowerCase()} et ${ING[l][0].toLowerCase()}`;
prep=`Préparer ${ING[g][0].toLowerCase()}. Cuire ${ING[p][0].toLowerCase()} avec ${ING[l][0].toLowerCase()} dans l'huile, ${st}.`}
if(t>it||D.vus.includes(nom))return;return[nom,im,t,q,prep]}
function proposer(){if(!goals())return alert('Remplis d’abord ton profil');const c=contexte(),all=[];
for(let i=0;i<400;i++){const r=compose(c);if(r){const prot=Object.keys(r[3])[0],ecart=Math.abs(macro(r[3],2)-c.k)/c.k,dispo=Object.keys(r[3]).filter(stock).length;all.push({r,prot,score:ecart-dispo*.03+Math.random()*.15})}}
idees=[];for(const x of all.sort((a,b)=>a.score-b.score))if(idees.length<3&&!idees.some(y=>y.prot==x.prot))idees.push(x);show()}
function garder(i){const r=idees[i].r;D.gen.push(r);REC.push(r);D.vus=[...D.vus,r[0]].slice(-30);planifier(REC.length-1,ij);idees=[];tab='Recettes';show()}
views['Idées']=()=>{const g=goals(),c=g&&contexte(),sel=(id,vals,v)=>`<select onchange="${id}=this.value;idees=[];show()">${vals.map(([a,b])=>opt(a,b,v)).join('')}</select>`;
return`<h1>Que manger ?</h1>${sel('ij',[[0,"Aujourd'hui"],[1,'Demain']],ij)}${sel('im',Object.keys(REPAS).map(x=>[x,x]),im)}${sel('it',[[10,'Express : 10 min'],[20,'Rapide : 20 min'],[30,'Classique : 30 min'],[60,'J’ai le temps']],it)}
<button onclick="ij=+ij;it=+it;proposer()">Propose-moi un plat</button>${c?`<small>Objectif de ce repas : environ ${Math.round(c.k)} kcal. ${c.s?`${c.s} ce jour-là${c.m=='avant'?', repas avant l’effort : peu de gras':c.m=='après'?', repas après l’effort : plus de protéines':''}.`:'Jour de repos.'}</small>`:''}`+
idees.map(({r},i)=>`<div class="c"><b>${r[0]}</b><br><small>${r[2]} min, ${Math.round(macro(r[3],2))} kcal, ${Math.round(macro(r[3],3))} g de protéines</small>${Object.entries(r[3]).map(([k,q])=>`<div>${ING[k][0]} : ${q} g/ml <small>(${ING[k][6]})</small></div>`).join('')}<p>${r[4]}</p><button onclick="garder(${i})">Je choisis ce plat</button></div>`).join('')+
`<details class="c"><summary>Mon sport de la semaine</summary>${['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'].map((n,i)=>{const d=(i+1)%7,w=D.week[d];return`<small>${n}</small><select onchange="D.week[${d}].s=this.value;rerender()">${['','Football','Musculation','Course','Autre sport'].map(s=>opt(s,s||'Repos',w.s)).join('')}</select>${w.s?`<input type="number" min="0" max="23" value="${w.h}" aria-label="Heure" onchange="D.week[${d}].h=+this.value;rerender()">`:''}`}).join('')}<small>L'heure est celle du début de séance.</small></details>
<details class="c"><summary>Aliments à exclure (goûts, allergies)</summary>${Object.entries(ING).map(([k,v])=>`<div class="r"><span>${v[0]}</span><button onclick="D.non.includes('${k}')?D.non=D.non.filter(x=>x!='${k}'):D.non.push('${k}');rerender()">${ok(k)?'Exclure':'Exclu'}</button></div>`).join('')}</details>`};
document.head.insertAdjacentHTML('beforeend','<style>nav button{font-size:10px}summary{padding:6px 0}</style>');
tab='Idées';show();
