(()=>{
const L=document.getElementById('prods');if(!L)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
Promise.all([fetch('/content/boutique.json').then(r=>r.json()),fetch('/content/site.json').then(r=>r.json()).catch(()=>({}))]).then(([b,s])=>{
 if(b.actif===false){L.hidden=true;document.getElementById('boutique-ferme').hidden=false;return}
 if(b.intro)document.getElementById('boutique-intro').textContent=b.intro;
 (b.items||[]).forEach(i=>{
  const a=el('article','prod'),im=el('div','prod-img'+(i.photo_pleine?' plein':''));
  if(i.badge)im.append(el('span','prod-badge',i.badge));
  if(i.dispo===false)im.append(el('span','prod-epuise','Épuisé'));
  if(i.image){const g=new Image();g.src=i.image;g.alt=i.nom||'';g.loading='lazy';im.append(g)}else im.append(el('span','',''),Object.assign(el('div','',''),{textContent:'🥋',style:'font-size:4rem;position:relative;z-index:1'}));
  const c=el('div','prod-corps');c.append(el('h3','',i.nom||''));
  if(i.description)c.append(el('p','prod-desc',i.description));
  if((i.atouts||[]).length){const u=el('ul','atouts');i.atouts.forEach(x=>u.append(el('li','',typeof x==='string'?x:(x.atout||''))));c.append(u)}
  const bas=el('div','prod-bas'),px=el('div','prix');
  if(i.prix){if(i.prefixe)px.append(el('small','',i.prefixe));px.append(el('strong','',i.prix))}
  bas.append(px);
  if(i.dispo!==false){const l=el('a','btn sombre plein',i.bouton||'Commander');l.href=i.lien||('mailto:'+(s.email||'')+'?subject='+encodeURIComponent('Commande boutique : '+(i.nom||'')));bas.append(l)}
  c.append(bas);a.append(im,c);L.append(a)});
}).catch(()=>{});
})();
