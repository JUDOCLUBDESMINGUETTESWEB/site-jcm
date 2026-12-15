const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const load=u=>fetch(u).then(r=>r.ok?r.json():{}).catch(()=>({}));
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;k.flat().forEach(x=>x!=null&&e.append(x));return e};
const fr=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const vide=(b,m)=>b.append(el('p','vide',m));
const lire=u=>{const a=el('a',0,"Lire l'article →");a.href=u;a.rel='noopener';a.target='_blank';return a};
const carte=(...k)=>el('article','carte rev',...k);
const image=(i)=>{if(!i.image)return null;const m=el('img');m.src=i.image;m.alt=i.alt||i.titre||'';m.loading='lazy';return m};
const PAGES=[['/','Accueil'],['/inscription.html','Inscription'],['/actus.html','Actus / Événements'],['/stages.html','Stages'],['/calendrier.html','Calendrier'],['/partenaires.html','Partenaires'],['/contact.html','Contact']];
const norm=p=>p.replace(/index\.html$/,'').replace(/\.html$/,'').replace(/(.)\/$/,'$1')||'/';
let SITE={};
const navUl=items=>{const ul=el('ul');items.forEach(([h,t])=>{const a=el('a',0,t);a.href=h;if(norm(h)===norm(location.pathname))a.setAttribute('aria-current','page');ul.append(el('li',0,a))});return ul};
const remplir=()=>{$$('[data-t]').forEach(e=>{if(SITE[e.dataset.t])e.textContent=SITE[e.dataset.t]});$$('[data-link]').forEach(e=>{if(SITE[e.dataset.link])e.href=SITE[e.dataset.link]});$$('[data-mail]').forEach(e=>{if(SITE.email)e.href='mailto:'+SITE.email})};
const chrome=items=>{$('#top').innerHTML=`<div class="wrap"><a class="logo" href="/"><img src="/logo.png" alt="Judo Club des Minguettes, accueil" width="136" height="58"></a><nav id="menu" aria-label="Navigation principale"></nav><button class="btn" data-ouvre>Je m'inscris</button><button id="burger" aria-expanded="false" aria-controls="menu">Menu</button></div>`;$('#menu').append(navUl(items));
$('#bas').innerHTML=`<div class="wrap"><div class="pied"><div><h3>Judo Club des Minguettes</h3><p>Le judo pour tous, à Vénissieux. Affilié FFJDA.</p></div><div><h3>Programme</h3><div id="pied-nav"></div></div><div><h3>Contact</h3><p><span data-t="lieu"></span><br><span data-t="adresse"></span><br><a data-mail="email" href="#" data-t="email"></a><br><a data-link="instagram" href="#">Instagram</a> · <a data-link="linkedin" href="#">LinkedIn</a></p></div></div><p>© 2026 Judo Club des Minguettes. Tous droits réservés.</p><p class="mentions"><a href="/p/mentions-legales">Mentions légales</a><a href="/p/confidentialite">Confidentialité</a><a href="/p/accessibilite">Accessibilité</a></p></div>`;$('#pied-nav').append(navUl(items));remplir()};
chrome(PAGES);
document.body.insertAdjacentHTML('beforeend',`<dialog id="parcours"><h2>Rejoindre le JCM</h2><p>Que souhaitez-vous faire ?</p><a class="choix" data-link="essai_url" href="#"><b>3 séances d'essai gratuites</b>Découvrir le judo avant de s'inscrire →</a><a class="choix" data-link="inscription_url" href="#"><b>Inscription / Réinscription</b>Accéder aux inscriptions de la saison →</a><button class="btn sombre" data-ferme>Fermer</button></dialog>`);
const D=$('#parcours');document.addEventListener('click',e=>{if(e.target.closest('[data-ouvre]'))D.showModal();const cb=e.target.closest('[data-carte]');if(cb){const w=cb.closest('.carte-map'),f=el('iframe');f.title='Carte du gymnase Colette Besson, Vénissieux';f.src=w.dataset.src;f.referrerPolicy='no-referrer-when-downgrade';w.prepend(f);w.querySelector('.voile').remove()}if(e.target.closest('[data-ferme]'))D.close();const g=e.target.closest('#burger');if(g)g.setAttribute('aria-expanded',$('#menu').classList.toggle('ouvert'))});
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const sur=u=>/^(https?:\/\/|\/|mailto:|tel:)/.test(u)?u:'#';
const md=src=>{const inl=t=>esc(t).replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(m,a,u)=>`<img src="${sur(u)}" alt="${a}" loading="lazy">`).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,a,u)=>`<a href="${sur(u)}" rel="noopener">${a}</a>`).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
return String(src).split(/\n{2,}/).map(b=>{b=b.trim();if(!b)return'';let m=b.match(/^(#{1,4})\s+([^\n]*)$/);if(m){const n=Math.min(m[1].length+1,4);return `<h${n}>${inl(m[2])}</h${n}>`}
if(/^([-*]|\d+\.)\s/.test(b)){const o=/^\d+\./.test(b);return(o?'<ol>':'<ul>')+b.split('\n').map(l=>'<li>'+inl(l.replace(/^([-*]|\d+\.)\s+/,''))+'</li>').join('')+(o?'</ol>':'</ul>')}
return'<p>'+inl(b).replace(/\n/g,'<br>')+'</p>'}).join('')};
const reduit=matchMedia('(prefers-reduced-motion:reduce)').matches;
const count=t=>{const v=+t.dataset.v,s=t.dataset.s||'';if(reduit){t.textContent=v+s;return}const d=1300,t0=performance.now();const f=n=>{const p=Math.min((n-t0)/d,1);t.textContent=Math.round(v*p)+s;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.dataset.v?count(e.target):e.target.classList.add('vu')}),{threshold:.15});
const piste=(box)=>{const w=el('div','fleches no-print'),p=el('button');p.textContent='‹';p.setAttribute('aria-label','Précédent');const n=el('button');n.textContent='›';n.setAttribute('aria-label','Suivant');p.onclick=()=>box.scrollBy({left:-320,behavior:'smooth'});n.onclick=()=>box.scrollBy({left:320,behavior:'smooth'});w.append(p,n);box.before(w)};
const TABLE=(cols,rows)=>{const t=el('table',0,el('tr',0,...cols.map(c=>el('th',0,c))));rows.forEach(r=>t.append(el('tr',0,...r.map(x=>el('td',0,x)))));return t};
(async()=>{
const [s,a,v,st,p,m,pgs,lg]=await Promise.all(['site','actus','evenements','stages','partenaires','menu','pages','legal'].map(n=>load(`/content/${n}.json`)));pgs.items=(pgs.items||[]).concat(lg.items||[]);
SITE=s;remplir();if((m.items||[]).length)chrome(m.items.map(i=>[i.lien,i.titre]));
if(s.hero_image)$('.hero')?.style.setProperty('--hero',`url("${s.hero_image}")`);
const S=$('#stats');if(S)(s.stats||[{valeur:20,suffixe:'+',libelle:"ans d'existence"},{valeur:4,libelle:"groupes d'âge"},{valeur:2,libelle:"cours d'essai gratuits"}]).forEach(x=>{const b=el('b');b.dataset.v=x.valeur;b.dataset.s=x.suffixe||'';b.textContent='0';S.append(el('div','stat',b,el('span',0,x.libelle)))});
const C=$('#liste-cours');if(C)(s.cours||[]).forEach(c=>C.append(carte(c.image?image({image:c.image,alt:c.nom}):el('span','ico','🥋'),el('h3',0,c.nom),el('p','age',c.ages),el('p',0,c.description))));
const G=$('#liste-galerie');if(G&&(s.galerie||[]).length){$('#galerie').hidden=false;s.galerie.forEach(x=>{const f=el('figure','rev');f.append(image({image:x.image,alt:x.legende||'Photo du club'}));if(x.legende)f.append(el('figcaption',0,x.legende));G.append(f)})}
const H=$('#liste-horaires');if(H&&(s.horaires||[]).length)H.append(TABLE(['Jour','Horaire','Groupe'],s.horaires.map(h=>[h.jour,h.creneau,h.groupe])));
const T=$('#liste-tarifs');if(T&&(s.tarifs||[]).length)T.append(TABLE(['Catégorie','Tarif'],s.tarifs.map(x=>[x.categorie,x.prix])));
const A=$('#liste-actus');if(A){const max=+A.dataset.max||99,l=(a.items||[]).sort((x,y)=>(y.date||'').localeCompare(x.date||'')).slice(0,max);l.length?l.forEach(i=>A.append(carte(image(i),i.date?el('p','date',fr(i.date)):null,el('h3',0,i.titre),el('p',0,i.texte),i.lien?lire(i.lien):null))):vide(A,'Les prochaines actualités du club arrivent bientôt.')}
const auj=new Date().toISOString().slice(0,10),ev=(v.items||[]).filter(i=>i.date>=auj).sort((x,y)=>x.date.localeCompare(y.date));
const V=$('#liste-events');if(V){ev.length?(ev.slice(0,12).forEach(i=>V.append(carte(el('p','date',fr(i.date)),el('h3',0,i.titre),el('p',0,[i.lieu,i.description].filter(Boolean).join(' – '))))),piste(V)):vide(V,'Aucun événement à venir pour le moment.')}
const ST=$('#liste-stages');const sl=(st.items||[]).filter(i=>i.date_fin?i.date_fin>=auj:i.date>=auj).sort((x,y)=>x.date.localeCompare(y.date));
if(ST)sl.length?sl.forEach(i=>ST.append(carte(el('p','date',fr(i.date)+(i.date_fin?' au '+fr(i.date_fin):'')),el('h3',0,i.titre),el('p',0,[i.public,i.lieu].filter(Boolean).join(' – ')),el('p',0,i.description)))):vide(ST,'Les prochains stages seront annoncés bientôt.');
const SS=$('#choix-stage');if(SS)sl.forEach(i=>{const o=el('option',0,i.titre);o.value=i.titre;SS.append(o)});
const P=$$('[data-partenaires]');P.forEach(b=>{const l=(p.items||[]).filter(i=>(i.type||'entreprise')===b.dataset.partenaires);l.length?l.forEach(i=>{const c=carte(image({image:i.logo,alt:i.nom}),el('h3',0,i.nom));if(i.url){const k=el('a',0,'Voir le site');k.href=i.url;k.rel='noopener';c.append(k)}b.append(c)}):vide(b,'À venir.')});
const K=$('#liste-calendrier');if(K){const F={c:$('#f-cat'),n:$('#f-niv'),t:$('#f-type'),q:$('#f-q')};let cur=[];
const rend=()=>{K.replaceChildren();cur=ev.filter(i=>(!F.c.value||!i.categorie||i.categorie.includes(F.c.value))&&(!F.n.value||i.niveau===F.n.value)&&(!F.t.value||i.type===F.t.value)&&(!F.q.value||(i.titre+i.lieu).toLowerCase().includes(F.q.value.toLowerCase())));
cur.length?cur.forEach(i=>K.append(carte(el('p','date',fr(i.date)),i.niveau?el('span','badge',i.niveau):null,i.type?el('span','badge',i.type):null,i.verif==='À confirmer'?el('span','badge conf','À confirmer'):null,el('h3',0,i.titre),el('p',0,[i.categorie,i.lieu,i.description].filter(Boolean).join(' – '))))):vide(K,'Aucun rendez-vous pour ces filtres.');$$('.rev',K).forEach(x=>io.observe(x))};
Object.values(F).forEach(f=>f.oninput=rend);$('#f-reset').onclick=()=>{Object.values(F).forEach(f=>f.value='');rend()};$('#f-print').onclick=()=>print();
$('#f-ics').onclick=()=>{const e=x=>(x||'').replace(/[,;\n]/g,' ');const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JCM//FR'];cur.forEach((i,n)=>L.push('BEGIN:VEVENT','UID:'+i.date+'-'+n+'@jcminguettes','DTSTAMP:'+auj.replace(/-/g,'')+'T000000Z','DTSTART;VALUE=DATE:'+i.date.replace(/-/g,''),'SUMMARY:'+e(i.titre),'LOCATION:'+e(i.lieu),'END:VEVENT'));L.push('END:VCALENDAR');const l=el('a');l.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));l.download='calendrier-jcm.ics';l.click()};rend()}
const PC=$('#page-contenu');if(PC){const slug=decodeURIComponent(location.pathname).split('/').filter(Boolean).pop()||'',pg=(pgs.items||[]).find(i=>i.slug===slug);
if(pg){document.title=pg.titre+' – Judo Club des Minguettes';$('#page-titre').textContent=pg.titre;if(pg.image){const im=el('img');im.src=sur(pg.image);im.alt=pg.titre;PC.append(im)}PC.insertAdjacentHTML('beforeend',md(pg.texte||''))}
else{$('#page-titre').textContent='Page introuvable';PC.append(el('p',0,"Cette page n'existe pas ou a été supprimée."))}}
$$('.rev').forEach(x=>io.observe(x));$$('[data-v]').forEach(x=>io.observe(x));
})();
