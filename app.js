let S,idb,tab='Accueil',sel='',filt={q:'',mu:'',cat:''},T={d:90,left:90,end:0},ac,A=[],B='',installPrompt;
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=s=>{const n=parseFloat(String(s).replace(',','.'));return isFinite(n)?n:''};
const iso=(d=new Date)=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const fr=d=>d.split('-').reverse().join('/');
const fmt=n=>(Math.round(n*10)/10).toLocaleString('fr-FR');
const byD=a=>[...a].sort((x,y)=>x.d.localeCompare(y.d));
const week=d=>Math.floor((Date.parse(d)-Date.parse(S.set.start))/6048e5);
const wl=w=>S.set.pre+(w+ +S.set.num);
const TYPES=['PUSH','PULL','LEGS A','LEGS B','AUTRE'];
const CV=['Charge totale','Par haltère','Poids du corps','Lest ajouté','Assistance'];
const MES=['Poitrine','Taille','Hanches','Bras gauche','Bras droit','Cuisse gauche','Cuisse droite','Mollet gauche','Mollet droit'];
const opt=(a,v)=>a.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`).join(''),card=(t,h)=>`<div class="c"><h3>${t}</h3>${h}</div>`,
btn=(l,f,c='')=>`<button class="${c}" onclick="${f}">${l}</button>`;
function save(){if(idb)idb.transaction('s','readwrite').objectStore('s').put(S,'db')}
function stats(e){const s=e.sets.filter(x=>x.r>0),bw=e.cv=='Poids du corps',as=e.cv=='Assistance',ch=s.filter(x=>x.c!=='').map(x=>+x.c),
 max=bw||!ch.length?null:(as?Math.min:Math.max)(...ch),ref=s.filter(x=>max===null||+x.c===max);
 return{max,rm:Math.max(0,...ref.map(x=>+x.r)),reps:s.reduce((t,x)=>t+ +x.r,0),vol:bw||as?0:s.reduce((t,x)=>t+x.c*x.r,0),
 txt:s.map(x=>x.c===''?x.r+' reps':fmt(x.c)+'×'+x.r).join(' · ')}}
function verdict(c,p,cv){if(!p)return'• 1re référence';const eq=c.max===p.max,same=c.rm==p.rm&&c.reps==p.reps;
 if(cv=='Poids du corps')return same?'= Stable':c.rm>=p.rm&&c.reps>=p.reps?'▲ Répétitions':c.rm<=p.rm&&c.reps<=p.reps?'▼ En dessous':'≈ Mitigé';
 const up=cv=='Assistance'?c.max<p.max:c.max>p.max;
 if(up)return c.rm>=p.rm?(cv=='Assistance'?"▲ Moins d'assistance":'▲ Charge'):'≈ Charge ↑ reps ↓';
 if(eq&&(c.rm>p.rm||c.rm==p.rm&&c.reps>p.reps))return'▲ Répétitions';
 return c.vol>p.vol?'▲ Volume':eq&&same?'= Stable':'▼ En dessous'}
function entries(){const last={};return byD(S.seances).flatMap(s=>s.ex.map(e=>{const k=[e.n,e.cv,s.type].join('|'),st=stats(e),v=verdict(st,last[k],e.cv);last[k]=st;return{...st,d:s.d,type:s.type,n:e.n,cv:e.cv,k,v}}))}
const line=e=>`<p><b>${esc(e.n)}</b> <small>${fr(e.d)} · ${e.type}</small><br>${e.txt}<br><span class="${e.v[0]=='▲'?'ok':e.v[0]=='▼'?'ko':'m'}">${e.v}</span></p>`;
function chart(p){if(!p.length)return'<small>Pas encore de données</small>';const y=p.map(q=>q[1]),lo=Math.min(...y),hi=Math.max(...y),X=i=>p.length<2?160:12+i*296/(p.length-1),Y=v=>hi==lo?60:100-(v-lo)/(hi-lo)*80;
 return`<svg viewBox="0 0 320 125"><polyline fill="none" stroke="#c6f432" stroke-width="3" points="${y.map((v,i)=>X(i)+','+Y(v))}"/>${y.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="#c6f432"/>`).join('')}<g fill="#98989f" font-size="10"><text x="0" y="10">max ${fmt(hi)} · min ${fmt(lo)}</text><text x="0" y="122">${p[0][0]}</text><text x="320" y="122" text-anchor="end">${p.at(-1)[0]}</text></g></svg>`}
const views={
Accueil(){const E=entries(),W=week(iso()),se=S.seances.filter(s=>week(s.d)==W),vol=w=>E.filter(e=>week(e.d)==w).reduce((t,e)=>t+e.vol,0),P=byD(S.poids),l=P.at(-1),rec={};
 E.forEach(e=>{const k=e.n+' ('+e.cv+')',r=rec[k],a=e.cv=='Assistance',v=e.max??e.rm;if(!r||(a?v<r.v:v>r.v)||v==r.v&&e.rm>r.rm)rec[k]={v,rm:e.rm,t:e.max===null?e.rm+' reps':fmt(v)+' '+S.set.u+' × '+e.rm}});
 const n=+S.set.nb,ws=[...Array(n)].map((_,i)=>W-n+1+i).filter(w=>w>=0);
 const k=(t,v)=>`<div class="c"><small>${t}</small><div class="big">${v}</div></div>`;
 return`<div class="g">${k('Séances cette semaine',se.length)+k('Programme',new Set(se.map(s=>s.type).filter(t=>t!='AUTRE')).size+' / 4')+k('Volume semaine',fmt(vol(W))+' '+S.set.u)+k('Dernier poids',l?fmt(l.v)+' kg':'—')+k('Évolution du poids',l?(l.v>=P[0].v?'+':'')+fmt(l.v-P[0].v)+' kg':'—')}</div>`+
 card('Volume par semaine',chart(ws.map(w=>[wl(w),vol(w)])))+card('Poids',chart(P.map(p=>[fr(p.d),p.v])))+card('Dernières performances',E.slice(-8).reverse().map(line).join('')||'<small>Aucune séance</small>')+card('Records personnels',Object.entries(rec).map(([n,r])=>`<p>${esc(n)}<br><b class="ok">${r.t}</b></p>`).join('')||'<small>Aucun record</small>')},
Séance(){const D=S.draft,E=entries();
 const timer=card('Repos',`<div class="big" id="t"></div><div class="r">${[60,90,120,180].map(s=>btn(s+' s',`setT(${s})`)).join('')}</div><input type="number" placeholder="Durée libre (s)" onchange="setT(+this.value)"><div class="r">${btn('Lancer','go()','p')+btn('Pause','pause()')+btn('Réinit.','setT(T.d)')}</div>`);
 if(!D)return card('Nouvelle séance',TYPES.map(t=>btn(t,`start('${t}')`,'p')).join(''))+timer+card('Historique',byD(S.seances).reverse().map(s=>`<p><b>${s.type}</b> ${fr(s.d)} <small>${esc(s.note)}<br>${s.ex.map(e=>esc(e.n)+' : '+stats(e).txt).join('<br>')}</small></p><div class="r">${btn('Modifier',`edit(${s.id})`)+btn('Supprimer',`del('seances',${S.seances.indexOf(s)})`,'ko')}</div>`).join('')||'<small>Aucune séance</small>');
 const list=S.ex.filter(x=>x.on),cat=D.type.split(' ')[0];list.sort((a,b)=>(b.cat==cat)-(a.cat==cat));
 return card(D.type,`<input type="date" value="${D.d}" onchange="S.draft.d=this.value||S.draft.d;save()"><input placeholder="Note de séance" value="${esc(D.note)}" onchange="S.draft.note=this.value;save()">`)+timer+D.ex.map((e,i)=>{const p=E.filter(x=>x.k==[e.n,e.cv,D.type].join('|')&&x.d<=D.d).at(-1);
  return card(esc(e.n),`<small>${p?'Dernière fois : '+p.txt:'Première référence'}</small><select onchange="S.draft.ex[${i}].cv=this.value;up()">${opt(CV,e.cv)}</select>${e.sets.map((s,j)=>`<div class="r"><small>${j+1}</small>${['c','r'].map(f=>`<input inputmode="decimal" placeholder="${f=='c'?S.set.u:'reps'}" value="${s[f]}" onchange="S.draft.ex[${i}].sets[${j}].${f}=num(this.value);save()">`).join('')}<button class="x" onclick="S.draft.ex[${i}].sets.splice(${j},1);up()">✕</button></div>`).join('')}<div class="r">${e.sets.length<6?btn('+ Série',`addSet(${i})`):''}${btn('Retirer',`S.draft.ex.splice(${i},1);up()`,'ko')}</div>`)}).join('')+
 `<select onchange="addEx(this.value)"><option value="">+ Ajouter un exercice</option>${opt(list.map(x=>x.n))}</select>${btn('Enregistrer la séance','finish()','p')+btn('Abandonner',"if(ask('Abandonner ?')){S.draft=null;up()}")}`},
Progrès(){const E=entries(),names=[...new Set(E.map(e=>e.n))];if(!names.length)return card('Progression','<small>Enregistre une première séance.</small>');
 if(!names.includes(sel))sel=names[0];const all=E.filter(e=>e.n==sel),keys=[...new Set(all.map(e=>e.k))];if(!keys.includes(B))B=all.at(-1).k;
 const h=all.filter(e=>e.k==B),f=h[0],l=h.at(-1),bw=f.max===null,val=e=>bw?e.rm:e.max,best=[...h].sort((a,b)=>(f.cv=='Assistance'?val(a)-val(b):val(b)-val(a))||b.rm-a.rm)[0];
 A=[Math.min(A[0]??0,h.length-1),Math.min(A[1]??h.length-1,h.length-1)];
 return`<select onchange="sel=this.value;A=[];render()">${opt(names,sel)}</select><select onchange="B=this.value;A=[];render()">${keys.map(k=>`<option value="${esc(k)}" ${k==B?'selected':''}>${esc(k.split('|').slice(1).join(' · '))}</option>`).join('')}</select>`+
 card('Dernière',line(l))+card('Meilleure',line(best))+card('Bilan',`Meilleur volume : <b>${fmt(Math.max(...h.map(e=>e.vol)))}</b><br>Depuis la 1re : ${fmt(val(l)-val(f))} ${bw?'reps':S.set.u}${f.cv=='Assistance'?' d’assistance (moins = mieux)':''}`)+
 card(bw?'Reps max':'Charge',chart(h.map(e=>[fr(e.d),val(e)])))+(bw||f.cv=='Assistance'?'':card('Volume',chart(h.map(e=>[fr(e.d),e.vol]))))+
 card('Comparer',`<div class="r">${[0,1].map(i=>`<select onchange="A[${i}]=+this.value;render()">${h.map((e,j)=>`<option value="${j}" ${j==A[i]?'selected':''}>${fr(e.d)}</option>`).join('')}</select>`).join('')}</div>${line({...h[A[0]],v:'Référence'})+line({...h[A[1]],v:verdict(h[A[1]],h[A[0]],f.cv)})}`)+card('Historique',[...h].reverse().map(line).join(''))},
Corps(){const P=byD(S.poids),M=byD(S.mens);
 const hist=(k,a,f)=>byD(a).reverse().map(x=>`<div class="r"><span style="flex:1">${fr(x.d)} · ${f(x)}</span><button class="x" onclick="del('${k}',${a.indexOf(x)})">✕</button></div>`).join('');
 return card('Nouvelle pesée',`<input type="date" id="pd" value="${iso()}"><input id="pv" inputmode="decimal" placeholder="Poids (kg)"><input id="pc" placeholder="Commentaire">${btn('Ajouter','addW()','p')}`)+
 card('Poids',(P.length?`Premier ${fmt(P[0].v)} · Dernier ${fmt(P.at(-1).v)} · Variation ${fmt(P.at(-1).v-P[0].v)} kg`:'')+chart(P.map(p=>[fr(p.d),p.v]))+hist('poids',S.poids,x=>fmt(x.v)+' kg '+esc(x.c)))+
 card('Mensurations ('+S.set.m+')',`<input type="date" id="md" value="${iso()}">${MES.map((m,i)=>`<input id="m${i}" inputmode="decimal" placeholder="Tour de ${m.toLowerCase()}">`).join('')}<input id="mc" placeholder="Commentaire">${btn('Enregistrer','addM()','p')}`)+
 card('Évolution',MES.map(m=>{const h=M.filter(x=>x.v[m]!=null);return h.length?`<p>${m} : ${fmt(h[0].v[m])} → <b>${fmt(h.at(-1).v[m])}</b></p>${chart(h.map(x=>[fr(x.d),x.v[m]]))}`:''}).join('')+hist('mens',S.mens,x=>Object.entries(x.v).map(([k,v])=>k+' '+v).join(', ')+' '+esc(x.c)))},
Plus(){const u=(l,k,type='text')=>`<small>${l}</small><input type="${type}" value="${esc(S.set[k])}" onchange="if(this.value){S.set['${k}']=this.value;save()}">`,
 installed=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 return card('Installer FIT TRACK',installed?'<small>L’application est déjà installée sur cet appareil.</small>':(installPrompt?btn('Installer l’application','installApp()','p'):'<small>iPhone : dans Safari, touche Partager puis « Sur l’écran d’accueil ».<br>Android : dans Chrome, ouvre ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</small>'))+
 card('Sauvegarde',btn('Exporter mes données','exp()','p')+`<small>Importer (remplace tout)</small><input type="file" accept=".json" onchange="imp(this.files[0])"><small>Dernier export : ${S.last?fr(S.last):'jamais'}</small>`)+
 card('Bibliothèque ('+S.ex.length+')',`<input placeholder="Rechercher" value="${esc(filt.q)}" onchange="filt.q=this.value;render()"><div class="r">${['mu','cat'].map(k=>`<select onchange="filt.${k}=this.value;render()"><option value="">${k=='mu'?'Tous muscles':'Toutes catégories'}</option>${opt([...new Set(S.ex.map(x=>x[k]))],filt[k])}</select>`).join('')}</div>${btn('+ Nouvel exercice','exForm(-1)')}<div id="f"></div>${S.ex.map((x,i)=>x.n.toLowerCase().includes(filt.q.toLowerCase())&&(!filt.mu||x.mu==filt.mu)&&(!filt.cat||x.cat==filt.cat)?`<p onclick="exForm(${i})">${esc(x.n)} ${x.on?'':'<span class="ko">(inactif)</span>'}<br><small>${esc([x.cat,x.mu,x.mat,x.var,x.cv].filter(Boolean).join(' · '))}</small></p>`:'').join('')}`)+
 card('Paramètres',`<small>Charge (l’unité change l’affichage, sans conversion)</small><select onchange="S.set.u=this.value;save()">${opt(['kg','lb'],S.set.u)}</select><small>Mensurations</small><select onchange="S.set.m=this.value;save()">${opt(['cm','in'],S.set.m)}</select>`+u('Début du suivi','start','date')+u('Préfixe des semaines','pre')+u('Numéro de la 1re semaine','num','number')+u('Semaines dans les graphiques','nb','number'))}};
function render(){$('v').innerHTML=`<h1>${tab=='Accueil'?'FIT TRACK':tab}</h1>`+views[tab]();$('n').innerHTML=Object.keys(views).map(t=>btn(t,`tab='${t}';render();scrollTo(0,0)`,t==tab?'on':'')).join('');tick()}
const up=()=>{save();render()},ask=m=>confirm(m);
function start(t){S.draft={id:Date.now(),d:iso(),type:t,note:'',ex:[]};up()}
function edit(id){S.draft=structuredClone(S.seances.find(s=>s.id==id));up();scrollTo(0,0)}
function addEx(n){if(!n)return;const ex=S.ex.find(x=>x.n==n);S.draft.ex.push({n,cv:ex.cv,sets:[{c:'',r:''}]});up()}
function addSet(i){const s=S.draft.ex[i].sets;s.push({...s.at(-1)||{c:'',r:''}});up()}
function finish(){const D=structuredClone(S.draft);D.ex.forEach(e=>e.sets=e.sets.filter(s=>s.r>0));D.ex=D.ex.filter(e=>e.sets.length);if(!D.ex.length)return alert('Saisis au moins une série.');
 if(D.ex.some(e=>e.cv!='Poids du corps'&&e.sets.some(s=>s.c==='')))return alert('Il manque une charge.');
 S.seances=S.seances.filter(s=>s.id!=D.id).concat(D);S.draft=null;up()}
function del(k,i){if(ask('Supprimer définitivement ?')){S[k].splice(i,1);up()}}
function addW(){const v=num($('pv').value);if(v!==''&&$('pd').value){S.poids.push({d:$('pd').value,v,c:$('pc').value});up()}}
function addM(){const v={};MES.forEach((m,i)=>{const n=num($('m'+i).value);if(n!=='')v[m]=n});if(Object.keys(v).length&&$('md').value){S.mens.push({d:$('md').value,v,c:$('mc').value});up()}}
function exForm(i){const x=S.ex[i]||{n:'',cat:'AUTRE',mu:'',mat:'',var:'',cv:CV[0],on:true},inp=(k,l)=>`<input id="e${k}" placeholder="${l}" value="${esc(x[k])}">`;
 $('f').innerHTML=inp('n','Nom')+`<select id="ecat">${opt(['PUSH','PULL','LEGS','AUTRE'],x.cat)}</select>`+inp('mu','Groupe musculaire')+inp('mat','Matériel')+inp('var','Variante')+`<select id="ecv">${opt(CV,x.cv)}</select><select id="eon">${opt(['Actif','Inactif'],x.on?'Actif':'Inactif')}</select>`+btn('Valider',`saveEx(${i})`,'p');$('f').scrollIntoView()}
function saveEx(i){const x={};['n','cat','mu','mat','var','cv'].forEach(k=>x[k]=$('e'+k).value.trim());x.on=$('eon').value=='Actif';
 if(!x.n||S.ex.some((e,j)=>j!=i&&e.n.toLowerCase()==x.n.toLowerCase()))return alert('Nom vide ou déjà utilisé.');
 const old=S.ex[i]?.n;if(old){[...S.seances,S.draft].forEach(s=>s?.ex.forEach(e=>{if(e.n==old)e.n=x.n}));S.ex[i]=x}else S.ex.push(x);up()}
async function exp(){const name='fit-track-'+iso()+'.json',file=new File([JSON.stringify(S)],name,{type:'application/json'});
 try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click()}S.last=iso();up()}catch(e){}}
async function imp(f){try{const d=JSON.parse(await f.text());if(!['ex','seances','poids','mens'].every(k=>Array.isArray(d[k]))||!d.set)throw 0;if(ask('Remplacer toutes les données ?')){S=d;up()}}catch(e){alert('Fichier de sauvegarde invalide.')}}
const left=()=>T.end?Math.max(0,Math.ceil((T.end-Date.now())/1000)):T.left;
function tick(){const l=left();if($('t'))$('t').textContent=Math.floor(l/60)+':'+String(l%60).padStart(2,'0');if(T.end&&!l){T.end=0;T.left=0;beep()}}
function setT(s){if(s>0)T={d:s,left:s,end:0};tick()}
function go(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();T.end=Date.now()+(left()||T.d)*1000;tick()}
function pause(){T.left=left();T.end=0}
function beep(){navigator.vibrate?.(500);if(!ac)return;[0,.3,.6].forEach(t=>{const o=ac.createOscillator();o.connect(ac.destination);o.frequency.value=880;o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.18)})}
async function installApp(){if(!installPrompt)return;await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;render()}
const rq=indexedDB.open('fittrack',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('s');
rq.onsuccess=()=>{idb=rq.result;const g=idb.transaction('s').objectStore('s').get('db');g.onsuccess=()=>{S=g.result||structuredClone(SEED);save();render();setInterval(tick,500)}};
rq.onerror=()=>{$('v').textContent='Stockage indisponible (navigation privée ?).'};
navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(S&&tab=='Plus')render()});
