const $=s=>document.querySelector(s);
const load=u=>fetch(u).then(r=>r.json()).catch(()=>({}));
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;k.flat().forEach(x=>e.append(x));return e};
const fr=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
const vide=(box,msg)=>box.append(el('p','vide',msg));
document.getElementById('burger').onclick=e=>{const o=$('#menu').classList.toggle('ouvert');e.target.setAttribute('aria-expanded',o)};
$('#menu').onclick=()=>$('#menu').classList.remove('ouvert');
(async()=>{
const [s,a,v,p]=await Promise.all([load('/content/site.json'),load('/content/actus.json'),load('/content/evenements.json'),load('/content/partenaires.json')]);
document.querySelectorAll('[data-t]').forEach(e=>{if(s[e.dataset.t])e.textContent=s[e.dataset.t]});
document.querySelectorAll('[data-link]').forEach(e=>{if(s[e.dataset.link])e.href=s[e.dataset.link]});
document.querySelectorAll('[data-mail]').forEach(e=>{if(s.email)e.href='mailto:'+s.email});
const cours=$('#liste-cours');(s.cours||[]).forEach(c=>cours.append(el('div','carte',el('h3',0,c.nom),el('p','age',c.ages),el('p',0,c.description))));
if((s.horaires||[]).length){const t=el('table',0,el('tr',0,...['Jour','Horaire','Groupe'].map(x=>el('th',0,x))));s.horaires.forEach(h=>t.append(el('tr',0,el('td',0,h.jour),el('td',0,h.creneau),el('td',0,h.groupe))));$('#liste-horaires').append(t)}
if((s.tarifs||[]).length){const t=el('table',0,el('tr',0,el('th',0,'Catégorie'),el('th',0,'Tarif')));s.tarifs.forEach(x=>t.append(el('tr',0,el('td',0,x.categorie),el('td',0,x.prix))));$('#liste-tarifs').append(t)}
const actus=(a.items||[]).sort((x,y)=>new Date(y.date)-new Date(x.date)).slice(0,6),A=$('#liste-actus');
actus.length?actus.forEach(i=>A.append(el('article','carte',el('p','date',fr(i.date)),el('h3',0,i.titre),el('p',0,i.texte)))):vide(A,'Les prochaines actualités du club arrivent bientôt.');
const auj=new Date().setHours(0,0,0,0),ev=(v.items||[]).filter(i=>new Date(i.date)>=auj).sort((x,y)=>new Date(x.date)-new Date(y.date)),V=$('#liste-events');
ev.length?ev.forEach(i=>V.append(el('article','carte',el('p','date',fr(i.date)),el('h3',0,i.titre),el('p',0,[i.lieu,i.description].filter(Boolean).join(' – '))))):vide(V,'Aucun événement à venir pour le moment.');
const P=$('#liste-partenaires');(p.items||[]).length?p.items.forEach(i=>{const n=el('div','carte',el('h3',0,i.nom));if(i.url){const l=el('a',0,'Voir le site');l.href=i.url;l.rel='noopener';n.append(l)}P.append(n)}):vide(P,'Vous souhaitez soutenir le club ? Contactez-nous.');
})();
