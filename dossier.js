(()=>{
const F=document.getElementById('dossier');if(!F)return;
const $=s=>F.querySelector(s),V=n=>(F.elements[n]||{}).value||'';
const VERSION='CG-2026-12-v2';let MAIL='le club';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sels=[].slice.call(F.querySelectorAll('select.cat'));let CAT={};
const montDe=sl=>{const g=sl.closest('.g2');return g&&g.querySelector('.montant')};
function majMont(sl){const m=montDe(sl);if(!m)return;const k=sl.value;if(!k){m.textContent='Choisissez une catégorie';m.className='montant vide';return}const p=CAT[k];m.textContent=p||'Nous contacter';m.className='montant'+(p?'':' vide')}
sels.forEach(sl=>sl.addEventListener('change',()=>majMont(sl)));
fetch('/content/site.json').then(r=>r.json()).then(s=>{
 (s.cours||[]).forEach(c=>{CAT[c.nom]=c.prix||'';sels.forEach(sl=>sl.add(new Option(c.nom+(c.ages?' ('+c.ages+')':''),c.nom)))});
 CAT['Élite']=s.elite_prix||'';sels.forEach(sl=>sl.add(new Option('Élite (compétition)','Élite')));
 if(s.email){MAIL=s.email;document.querySelectorAll('[data-mail]').forEach(e=>{e.textContent=s.email})}
}).catch(()=>{});
const nais=$('#naissance'),resp=$('#bloc-resp'),qual=$('#qualite');
function age(d){if(!d)return null;const n=new Date(d),t=new Date();let a=t.getFullYear()-n.getFullYear();const m=t.getMonth()-n.getMonth();if(m<0||(m===0&&t.getDate()<n.getDate()))a--;return a}
const nb=$('#nb'),blocs=[].slice.call(F.querySelectorAll('.enfant'));
const SORTIE1=[].slice.call(F.querySelectorAll('[name="sortie_seul"]'));
function maj(){
 const n=parseInt(nb.value,10)||1,tel=F.elements.telephone;
 const a1=age(nais.value);const ages=[a1];
 blocs.forEach(b=>{const k=parseInt(b.dataset.n,10),on=k<=n;b.hidden=!on;
  const ak=on?age(b.querySelector('.nais').value):null;if(on)ages.push(ak);
  const mi=on&&ak!==null&&ak<18;
  [].forEach.call(b.querySelectorAll('input,select'),e=>{e.disabled=!on});
  const so=b.querySelector('.sortie-e');so.hidden=!mi;
  [].forEach.call(so.querySelectorAll('input'),(e,i)=>{e.disabled=!mi;e.required=mi&&i===0});
  ['nom','prenom'].forEach(f=>{F.elements['e'+k+'_'+f].required=on});
  [].forEach.call(F.querySelectorAll('[name="e'+k+'_sexe"]'),(e,i)=>{e.required=on&&i===0});
  F.elements['e'+k+'_naissance'].required=on});
 $('#note-commun').hidden=n<2;$('#lg1').textContent=n>=2?'Adhérent n°1':"L'adhérent";
 const min=ages.some(a=>a!==null&&a<18),min1=a1!==null&&a1<18,maj1=a1!==null&&a1>=18;
 tel.required=maj1;$('#tel-ast').hidden=!maj1;
 resp.hidden=!min;$('#case-mineur').hidden=!min;$('#sortie').hidden=!min1;
 const ls=$('#sortie .lbl');if(ls)ls.textContent=(n>=2?'Adhérent n°1 mineur : est-il':"L'adhérent mineur est-il")+' autorisé à quitter seul le dojo à la fin du cours ? *';
 ['resp_nom','resp_prenom','resp_tel','resp_email','resp_lien'].forEach(k=>{const e=F.elements[k];e.required=min;e.disabled=!min});
 [].forEach.call(F.querySelectorAll('[name="resp_civilite"]'),(e,i)=>{e.disabled=!min;e.required=min&&i===0});
 SORTIE1.forEach((e,i)=>{e.disabled=!min1;e.required=min1&&i===0});
 F.elements.ok_mineur.required=min;F.elements.ok_mineur.disabled=!min;
 if(min)qual.value='Représentant légal';else if(a1!==null)qual.value='Adhérent majeur'}
nb.addEventListener('change',maj);blocs.forEach(b=>b.querySelector('.nais').addEventListener('change',maj));
nais.addEventListener('change',maj);nais.addEventListener('input',maj);maj();
$('#fait_le').value=new Date().toLocaleDateString('fr-FR');
const cv=$('#sig'),cx=cv.getContext('2d');let dessin=false,trace=false;
cx.lineWidth=3;cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle='#0F2A5E';
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}dessin=true;const[x,y]=pos(e);cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+.1,y+.1);cx.stroke()});
cv.addEventListener('pointermove',e=>{if(!dessin)return;e.preventDefault();const[x,y]=pos(e);cx.lineTo(x,y);cx.stroke();trace=true});
['pointerup','pointercancel','pointerleave'].forEach(t=>cv.addEventListener(t,()=>{dessin=false}));
$('#sig-raz').onclick=()=>{cx.clearRect(0,0,cv.width,cv.height);trace=false};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function sha(t){if(!(window.crypto&&crypto.subtle))return 'indisponible';return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))}
const err=m=>{const e=$('#erreur');e.textContent=m;e.hidden=!m;if(m&&e.scrollIntoView)e.scrollIntoView({block:'center',behavior:'smooth'})};
F.addEventListener('invalid',e=>e.target.classList.add('touche'),true);
F.addEventListener('submit',async ev=>{
 ev.preventDefault();err('');
 if(F.elements['bot-field'].value)return;
 if(!F.checkValidity()){const p=F.querySelector(':invalid');p.scrollIntoView({block:'center',behavior:'smooth'});F.reportValidity();return err('Merci de compléter les champs obligatoires (*). Champ à corriger : '+((p.closest('label,.champ')||{}).innerText||'').split('\n')[0])}
 if(V('email').trim().toLowerCase()!==$('#email2').value.trim().toLowerCase())return err('Les deux adresses e-mail ne sont pas identiques.');
 if(!trace)return err('Merci de dessiner votre signature dans le cadre prévu.');
 const btn=$('#envoyer');btn.disabled=true;
 try{
  const now=new Date(),d=now.getFullYear()+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0');
  const ref='JCM-'+d+'-'+Math.random().toString(36).slice(2,8).toUpperCase();
  F.elements.reference.value=ref;
  F.elements.horodatage.value=now.toISOString()+' ('+Intl.DateTimeFormat().resolvedOptions().timeZone+')';
  F.elements.version_conditions.value=VERSION;
  F.elements.agent_utilisateur.value=navigator.userAgent.slice(0,250);
  F.elements.signature_png.value=cv.toDataURL('image/png');
  const fd=new FormData(F),o={};fd.forEach((v,k)=>{if(k!=='empreinte_sha256'&&k!=='bot-field')o[k]=String(v)});
  const cg=document.getElementById('cg').innerText;
  F.elements.empreinte_sha256.value=await sha(JSON.stringify(o,Object.keys(o).sort())+'|'+await sha(cg));
  const body=new URLSearchParams(new FormData(F)).toString();
  const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});
  if(!r.ok)throw new Error('http '+r.status);
  fin(o,ref);
 }catch(e){btn.disabled=false;err("L'envoi a échoué. Vérifiez votre connexion et réessayez. Si le problème continue, écrivez-nous : "+MAIL+".")}
});
function fin(o,ref){
 const L=[['Référence',ref],['Date et heure',o.horodatage],['Empreinte numérique (SHA-256)',F.elements.empreinte_sha256.value],['Version des conditions',VERSION],
 [parseInt(o.nb_enfants||'1',10)>=2?'Adhérent n°1':'Adhérent',(o.nom+' '+o.prenom).toUpperCase()],['Sexe',o.sexe],['Date de naissance',o.naissance],['Adresse',o.adresse+', '+o.cp+' '+o.ville],['E-mail',o.email],['Téléphone',o.telephone],
 ['Grade',o.grade||'—'],['N° de licence',o.licence||'—'],['Catégorie souhaitée',o.categorie||'—'],['Règlement prévu',o.reglement||'—'],["Code Pass'Sport",o.pass_sport||'—']];
 if(o.resp_nom)L.push(['Responsable légal',o.resp_civilite+' '+o.resp_nom+' '+o.resp_prenom+' ('+o.resp_lien+') – '+o.resp_tel+' – '+o.resp_email],['Sortie seul autorisée',o.sortie_seul||'—']);
 if(parseInt(o.nb_enfants||'1',10)>=2)for(let k=2;k<=parseInt(o.nb_enfants,10);k++){if(o['e'+k+'_nom'])L.push(['Adhérent n°'+k,(o['e'+k+'_nom']+' '+o['e'+k+'_prenom']).toUpperCase()+' – '+(o['e'+k+'_sexe']||'')+' – né(e) le '+(o['e'+k+'_naissance']||'').split('-').reverse().join('/')+' – grade : '+(o['e'+k+'_grade']||'—')+' – licence : '+(o['e'+k+'_licence']||'—')+' – catégorie : '+(o['e'+k+'_categorie']||'—')+" – Pass'Sport : "+(o['e'+k+'_pass_sport']||'—')+' – sortie seul : '+(o['e'+k+'_sortie']||'majeur')])}
 L.push(["Contact d'urgence n°1",o.u1_civilite+' '+o.u1_nom+' '+o.u1_prenom+' – '+o.u1_tel+' – '+o.u1_email]);
 if(o.u2_nom)L.push(["Contact d'urgence n°2",(o.u2_civilite||'')+' '+o.u2_nom+' '+(o.u2_prenom||'')+' – '+(o.u2_tel||'')]);
 L.push(["Droit à l'image",o.image==='Autorise'?'Autorisé':'Non autorisé'],['Conditions acceptées','Oui (articles 1 à 13 et règlement intérieur)'],['Fait à / le',o.fait_a+', le '+o.fait_le],['Signataire',o.signataire+' – '+o.qualite]);
 document.getElementById('recap').innerHTML='<h2>Dossier d\'inscription – Judo Club des Minguettes</h2><p>Signé électroniquement</p><table>'+L.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</table><h3>Signature</h3><img alt="Signature" src="'+o.signature_png+'"><h3>Conditions acceptées</h3><div>'+document.getElementById('cg').innerHTML+'</div>';
 document.getElementById('ref-aff').textContent=ref;F.hidden=true;document.querySelector('.avis').hidden=true;
 document.getElementById('confirmation').hidden=false;window.scrollTo({top:0,behavior:'smooth'});
 document.getElementById('imprimer').onclick=()=>window.print();
}
})();
