(()=>{
const F=document.getElementById('dossier');if(!F)return;
const $=s=>F.querySelector(s),V=n=>(F.elements[n]||{}).value||'';
const VERSION='CG-2026-12-v3';let MAIL='le club';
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
const MAXF=1200000,MAXT=3500000,G=id=>document.getElementById(id);
const certs=()=>[].slice.call(F.querySelectorAll('input.cert')).filter(i=>!i.disabled&&i.files&&i.files[0]);
function majCert(){
 let any=false,tot=0;
 [].forEach.call(F.querySelectorAll('input.cert'),i=>{const st=G('cert-etat-'+i.dataset.n);st.textContent='';st.className='cert-etat';i.setCustomValidity('');
  const f=!i.disabled&&i.files&&i.files[0];if(!f)return;any=true;
  if(!(f.type==='application/pdf'||/\.pdf$/i.test(f.name))){st.textContent='Format refusé : seuls les fichiers PDF sont acceptés.';st.className='cert-etat ko';i.setCustomValidity('PDF uniquement');return}
  if(f.size>MAXF){st.textContent='Fichier trop lourd ('+(f.size/1e6).toFixed(1).replace('.',',')+' Mo) : maximum 1,2 Mo. Réduisez-le ou remettez-le au dojo.';st.className='cert-etat ko';i.setCustomValidity('trop lourd');return}
  tot+=f.size;st.textContent='✔ '+f.name+' ('+(f.size/1e6).toFixed(2).replace('.',',')+' Mo)';st.className='cert-etat ok'});
 G('case-sante').hidden=!any;F.elements.ok_sante.required=any;F.elements.ok_sante.disabled=!any;
 return tot}
[].forEach.call(F.querySelectorAll('input.cert'),i=>i.addEventListener('change',majCert));nb.addEventListener('change',majCert);majCert();
const b64=buf=>{let s='',u=new Uint8Array(buf);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const shaBuf=async buf=>(window.crypto&&crypto.subtle)?hex(await crypto.subtle.digest('SHA-256',buf)):'indisponible';
const fr=d=>(d||'').split('-').reverse().join('/');
function detail(o,cn){
 const n=parseInt(o.nb_enfants||'1',10),L=[];
 for(let k=1;k<=n;k++){const p=k===1?'':'e'+k+'_',g=x=>o[p+x]||'';if(k>1&&!g('nom'))continue;
  L.push([n>=2?'Adhérent n°'+k:'Adhérent',(g('nom')+' '+g('prenom')).toUpperCase()+' – '+g('sexe')+' – né(e) le '+fr(g('naissance'))+' – grade : '+(g('grade')||'—')+(g('ceinture_date')?' (depuis le '+fr(g('ceinture_date'))+')':'')+' – licence : '+(g('licence')||'—')+' – catégorie : '+(g('categorie')||'—')+" – Pass'Sport : "+(g('pass_sport')||'—')+(g('handicap')?' – handicap : '+g('handicap'):'')+(k===1?(o.resp_nom||!o.sortie_seul?'':''):'')+((p==='')?(o.sortie_seul?' – sortie seul : '+o.sortie_seul:''):(g('sortie')?' – sortie seul : '+g('sortie'):''))]);
  const c=cn&&cn[k]||o['cert_'+k+'_nom'];L.push(['Certificat médical'+(n>=2?' n°'+k:''),c?'Joint au dossier : '+c:'À remettre au dojo'])}
 L.push(['Adresse (commune)',o.adresse+', '+o.cp+' '+o.ville],['E-mail',o.email],['Téléphone',o.telephone||'—'],['Règlement prévu',o.reglement||'—']);
 if(o.resp_nom)L.push(['Responsable légal',(o.resp_civilite||'')+' '+o.resp_nom+' '+o.resp_prenom+' ('+o.resp_lien+') – '+o.resp_tel+' – '+o.resp_email]);
 L.push(["Contact d'urgence n°1",o.u1_civilite+' '+o.u1_nom+' '+o.u1_prenom+' – '+o.u1_tel+' – '+o.u1_email]);
 if(o.u2_nom)L.push(["Contact d'urgence n°2",(o.u2_civilite||'')+' '+o.u2_nom+' '+(o.u2_prenom||'')+' – '+(o.u2_tel||'')]);
 L.push(['Licence FFJDA','Assurance accidents corporels : '+(o.assurance_ac==='Refuse'?'refusée':'acceptée (2,20 € TTC)')+' – offres partenaires FFJDA : '+(o.offres_ffjda||'Non')],
  ["Droit à l'image",o.image==='Autorise'?'Autorisé':'Non autorisé'],['Fait à / le',o.fait_a+', le '+o.fait_le],['Signataire',o.signataire+' – '+o.qualite]);
 return L}
const tab=L=>'<table>'+L.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</table>';
F.addEventListener('submit',ev=>{
 ev.preventDefault();err('');
 if(F.elements['bot-field'].value)return;
 majCert();
 if(!F.checkValidity()){const p=F.querySelector(':invalid');p.scrollIntoView({block:'center',behavior:'smooth'});F.reportValidity();return err('Merci de compléter les champs obligatoires (*). Champ à corriger : '+(((p.closest('label,.champ')||{}).innerText||'').trim().split('\n')[0]||'une case obligatoire à cocher'))}
 if(V('email').trim().toLowerCase()!==$('#email2').value.trim().toLowerCase())return err('Les deux adresses e-mail ne sont pas identiques.');
 if(!trace)return err('Merci de dessiner votre signature dans le cadre prévu.');
 if(certs().reduce((a,i)=>a+i.files[0].size,0)>MAXT)return err('Les certificats joints dépassent 3,5 Mo au total. Remettez le plus volumineux au dojo.');
 const o={};new FormData(F).forEach((v,k)=>{if(k!=='bot-field')o[k]=String(v)});
 const cn={};certs().forEach(i=>{cn[i.dataset.n]=i.files[0].name});
 G('verif-liste').innerHTML=tab(detail(o,cn))+'<h3>Votre signature</h3><img alt="Signature" src="'+cv.toDataURL('image/png')+'" style="max-width:320px;border:1px solid #ccd">';
 G('erreur2').hidden=true;G('confirmer').disabled=false;F.hidden=true;document.querySelector('.avis').hidden=true;G('verif').hidden=false;window.scrollTo({top:0,behavior:'smooth'});
});
G('modifier').onclick=()=>{G('verif').hidden=true;F.hidden=false;document.querySelector('.avis').hidden=false;window.scrollTo({top:0,behavior:'smooth'})};
G('confirmer').onclick=async()=>{
 const bt=G('confirmer'),e2=G('erreur2');bt.disabled=true;e2.hidden=true;
 try{
  const now=new Date(),d=now.getFullYear()+String(now.getMonth()+1).padStart(2,'0')+String(now.getDate()).padStart(2,'0');
  const ref='JCM-'+d+'-'+Math.random().toString(36).slice(2,8).toUpperCase();
  F.elements.reference.value=ref;
  F.elements.horodatage.value=now.toISOString()+' ('+Intl.DateTimeFormat().resolvedOptions().timeZone+')';
  F.elements.version_conditions.value=VERSION;
  F.elements.agent_utilisateur.value=navigator.userAgent.slice(0,250);
  F.elements.signature_png.value=cv.toDataURL('image/png');
  F.elements.envoi_pdf.value='depot';
  const files=[];
  for(let k=1;k<=5;k++){F.elements['cert_'+k+'_nom'].value='';F.elements['cert_'+k+'_sha256'].value=''}
  for(const i of certs()){const f=i.files[0],buf=await f.arrayBuffer(),n=i.dataset.n;
   F.elements['cert_'+n+'_nom'].value=f.name;F.elements['cert_'+n+'_sha256'].value=await shaBuf(buf);files.push({n:+n,name:f.name,b64:b64(buf)})}
  const fd=new FormData(F),o={};fd.forEach((v,k)=>{if(k!=='empreinte_sha256'&&k!=='bot-field')o[k]=String(v)});
  const cg=G('cg').innerText;
  F.elements.empreinte_sha256.value=await sha(JSON.stringify(o,Object.keys(o).sort())+'|'+await sha(cg));
  const champs={};new FormData(F).forEach((v,k)=>{champs[k]=String(v)});
  const r1=await fetch('/.netlify/functions/depot-dossier',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:champs,files})});
  if(!r1.ok)throw new Error('depot '+r1.status);
  try{await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(F)).toString()})}catch(_){}
  G('verif').hidden=true;fin(o,ref);
 }catch(e){bt.disabled=false;e2.textContent="L'envoi a échoué. Vérifiez votre connexion et réessayez (vos informations sont conservées). Si le problème continue, écrivez-nous : "+MAIL+".";e2.hidden=false}
};
function fin(o,ref){
 const L=[['Référence',ref],['Date et heure',o.horodatage],['Empreinte numérique (SHA-256)',F.elements.empreinte_sha256.value],['Version des conditions',VERSION]].concat(detail(o));
 for(let k=1;k<=5;k++)if(o['cert_'+k+'_sha256'])L.push(['Empreinte du certificat'+(parseInt(o.nb_enfants||'1',10)>=2?' n°'+k:''),o['cert_'+k+'_sha256']]);
 G('recap').innerHTML='<h2>Dossier d\'inscription – Judo Club des Minguettes</h2><p>Signé électroniquement</p>'+tab(L)+'<h3>Signature</h3><img alt="Signature" src="'+o.signature_png+'"><h3>Conditions acceptées</h3><div>'+G('cg').innerHTML+'</div>';
 G('ref-aff').textContent=ref;F.hidden=true;document.querySelector('.avis').hidden=true;
 G('confirmation').hidden=false;window.scrollTo({top:0,behavior:'smooth'});
 G('imprimer').onclick=()=>window.print();
}
})();
