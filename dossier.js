(()=>{
const F=document.getElementById('dossier');if(!F)return;
const $=s=>F.querySelector(s),V=n=>(F.elements[n]||{}).value||'';
const VERSION='CG-2026-12-v1';let MAIL='le club';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sel=$('#categorie'),mont=$('#montant');let CAT={};
mont.classList.add('vide');
fetch('/content/site.json').then(r=>r.json()).then(s=>{
 (s.cours||[]).forEach(c=>{CAT[c.nom]=c.prix||'';sel.add(new Option(c.nom+(c.ages?' ('+c.ages+')':''),c.nom))});
 CAT['Élite']=s.elite_prix||'';sel.add(new Option('Élite (compétition)','Élite'));
 if(s.email){MAIL=s.email;document.querySelectorAll('[data-mail]').forEach(e=>{e.textContent=s.email})}
}).catch(()=>{});
sel.onchange=()=>{const k=sel.value;if(!k){mont.textContent='Choisissez une catégorie';mont.className='montant vide';return}
 const p=CAT[k];mont.textContent=p||'Nous contacter';mont.className='montant'+(p?'':' vide')};
const nais=$('#naissance'),resp=$('#bloc-resp'),qual=$('#qualite');
function age(d){if(!d)return null;const n=new Date(d),t=new Date();let a=t.getFullYear()-n.getFullYear();const m=t.getMonth()-n.getMonth();if(m<0||(m===0&&t.getDate()<n.getDate()))a--;return a}
function maj(){const a=age(nais.value),min=a!==null&&a<18;
 resp.hidden=!min;$('#case-mineur').hidden=!min;$('#sortie').hidden=!min;
 ['resp_nom','resp_prenom','resp_tel','resp_email','resp_lien'].forEach(n=>{const e=F.elements[n];e.required=min;e.disabled=!min});
 [].forEach.call(F.querySelectorAll('[name="resp_civilite"]'),(e,i)=>{e.disabled=!min;e.required=min&&i===0});
 [].forEach.call(F.querySelectorAll('[name="sortie_seul"]'),(e,i)=>{e.disabled=!min;e.required=min&&i===0});
 F.elements.ok_mineur.required=min;F.elements.ok_mineur.disabled=!min;
 if(a!==null)qual.value=min?'Représentant légal':'Adhérent majeur'}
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
 ['Adhérent',(o.nom+' '+o.prenom).toUpperCase()],['Sexe',o.sexe],['Date de naissance',o.naissance],['Adresse',o.adresse+', '+o.cp+' '+o.ville],['E-mail',o.email],['Téléphone',o.telephone],
 ['Grade',o.grade||'—'],['N° de licence',o.licence||'—'],['Catégorie souhaitée',o.categorie||'—'],['Règlement prévu',o.reglement||'—'],["Code Pass'Sport",o.pass_sport||'—']];
 if(o.resp_nom)L.push(['Responsable légal',o.resp_civilite+' '+o.resp_nom+' '+o.resp_prenom+' ('+o.resp_lien+') – '+o.resp_tel+' – '+o.resp_email],['Sortie seul autorisée',o.sortie_seul||'—']);
 L.push(["Contact d'urgence n°1",o.u1_civilite+' '+o.u1_nom+' '+o.u1_prenom+' – '+o.u1_tel+' – '+o.u1_email]);
 if(o.u2_nom)L.push(["Contact d'urgence n°2",(o.u2_civilite||'')+' '+o.u2_nom+' '+(o.u2_prenom||'')+' – '+(o.u2_tel||'')]);
 L.push(["Droit à l'image",o.image==='Autorise'?'Autorisé':'Non autorisé'],['Conditions acceptées','Oui (articles 1 à 13 et règlement intérieur)'],['Fait à / le',o.fait_a+', le '+o.fait_le],['Signataire',o.signataire+' – '+o.qualite]);
 document.getElementById('recap').innerHTML='<h2>Dossier d\'inscription – Judo Club des Minguettes</h2><p>Signé électroniquement</p><table>'+L.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</table><h3>Signature</h3><img alt="Signature" src="'+o.signature_png+'"><h3>Conditions acceptées</h3><div>'+document.getElementById('cg').innerHTML+'</div>';
 document.getElementById('ref-aff').textContent=ref;F.hidden=true;document.querySelector('.avis').hidden=true;
 document.getElementById('confirmation').hidden=false;window.scrollTo({top:0,behavior:'smooth'});
 document.getElementById('imprimer').onclick=()=>window.print();
}
})();
