(function(){
var F=document.getElementById('part-form');if(!F)return;
var pr=F.elements.profil,pro=[].slice.call(F.querySelectorAll('.pro')),lb=document.getElementById('lbl-nom'),er=document.getElementById('part-err');
function maj(){var p=pr.value,est=(p==='Une entreprise'||p==='Un organisme');
 pro.forEach(function(d){d.hidden=!est;var i=d.querySelector('input');i.disabled=!est;i.required=est});
 lb.textContent=p==='Un particulier'?'Nom et prénom *':(est?'Raison sociale *':'Raison sociale ou nom et prénom *')}
pr.addEventListener('change',maj);maj();
function ref(){var d=new Date(),a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r='';for(var i=0;i<6;i++)r+=a[Math.floor(Math.random()*a.length)];
 return 'PART-'+d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)+'-'+r}
F.addEventListener('submit',function(e){e.preventDefault();er.hidden=true;
 if(!F.checkValidity()){F.reportValidity();return}
 var s=F.elements.siret;if(!s.disabled){var n=s.value.replace(/\s/g,'');if(!/^(\d{9}|\d{14})$/.test(n)){er.textContent='Le SIRET compte 14 chiffres (ou 9 pour un SIREN).';er.hidden=false;s.focus();return}s.value=n}
 var r=ref();document.getElementById('part-reference').value=r;
 var fd=new FormData(F),b=new URLSearchParams();fd.forEach(function(v,k){b.append(k,v)});
 var btn=F.querySelector('button');btn.disabled=true;
 fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:b.toString()}).then(function(x){if(!x.ok)throw 0;
  document.getElementById('part-ref').textContent=r;F.hidden=true;var c=document.getElementById('part-ok');c.hidden=false;c.scrollIntoView({behavior:'smooth',block:'center'})})
 .catch(function(){btn.disabled=false;er.textContent="L'envoi a échoué. Réessayez ou contactez-nous via la page Contact.";er.hidden=false})});
})();
