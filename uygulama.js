'use strict';{
/* ───── yardımcılar ───── */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const tr=(n,d=0)=>n==null?'—':Number(n).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const gun=t=>{const[a,b,c]=t.slice(0,10).split('-');return new Date(+a,b-1,+c,12)};
const ekle=(t,n)=>{const d=gun(t);d.setDate(d.getDate()+n);return iso(d)};
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],G=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const kisa=t=>{const d=gun(t);return d.getDate()+' '+AY[d.getMonth()].slice(0,3)},uzun=t=>{const d=gun(t);return d.getDate()+' '+AY[d.getMonth()]};
const BUGUN=iso(new Date());
const ort=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const TUR={soccer:['mac','Maç'],strength_training:['guc','Güç'],running:['kosu','Koşu'],treadmill_running:['kosu','Koşu'],track_running:['kosu','Koşu'],walking:['diger','Yürüyüş']};
const tur=a=>TUR[a.type_key]||['diger',a.name];
let V,E,GN,ANT,ANH;

/* ───── kilit: PBKDF2 + AES-GCM ───── */
const b64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const depo=(kip,is)=>new Promise((ok,no)=>{const r=indexedDB.open('durum',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const t=r.result.transaction('a',kip),q=is(t.objectStore('a'));t.oncomplete=()=>{r.result.close();ok(q.result)};t.onerror=()=>no(t.error)}});
const getir=async()=>{const r=await fetch('veri.sifreli.json',{cache:'no-store'});if(!r.ok)throw Error('veri');return r.json()};
const anahtar=async(p,j)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:b64(j.tuz),iterations:j.tur},
  await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);
const coz=async(k,j)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(j.iv)},k,b64(j.veri))));
$('#giris').addEventListener('submit',async o=>{o.preventDefault();const h=$('#hata'),d=$('#ac');h.textContent='';d.disabled=true;d.textContent='Açılıyor…';
  try{const j=await getir().catch(()=>{throw Error('ag')});const k=await anahtar($('#parola').value.trim(),j);let v;try{v=await coz(k,j)}catch{throw Error('parola')}
    if($('#hatirla').checked)await depo('readwrite',s=>s.put(k,'k')).catch(()=>{});$('#parola').value='';ANH=k;basla(v)}
  catch(x){h.textContent=x.message==='parola'?'Parola yanlış.':x.message==='ag'?'Veri alınamadı. İnternet bağlantını kontrol et.':'Açılamadı: '+x.message}
  d.disabled=false;d.textContent='Aç'});
/* yenile: yayındaki son veriyi kilitlemeden alır; Garmin'den yeni çekim başlatmaz */
$('#yenile').addEventListener('click',async()=>{const d=$('#yenile'),y=$('#yenile span');d.disabled=true;y.textContent='Bakılıyor…';let m;
  try{const v=await coz(ANH,await getir());
    if(v.guncelleme===V.guncelleme&&BUGUN===iso(new Date()))m='Yeni veri yok';
    else if(BUGUN!==iso(new Date())&&await depo('readonly',s=>s.get('k')).catch(()=>null))return location.reload();
    else{const p=$('#gez [aria-selected=true]').dataset.p;ro.disconnect();gz.clear();basla(v);baslik(p);m='Yenilendi'}}
  catch{m='Alınamadı'}
  y.textContent=m;d.disabled=false;setTimeout(()=>{y.textContent='Yenile'},3000)});
$('#kilitle').addEventListener('click',async()=>{await depo('readwrite',s=>s.delete('k')).catch(()=>{});location.reload()});
(async()=>{let k;try{k=await depo('readonly',s=>s.get('k'))}catch{}if(!k)return;
  $('#ac').disabled=true;$('#ac').textContent='Açılıyor…';
  try{const v=await coz(k,await getir());ANH=k;basla(v)}catch{$('#ac').disabled=false;$('#ac').textContent='Aç'}})();

/* ───── grafik ───── */
const gz=new Map(),ro=new ResizeObserver(l=>l.forEach(x=>{const f=gz.get(x.target);if(f&&x.contentRect.width)f(x.contentRect.width)}));
function grafik(el,p,o={}){el.className='grafik';if(p.length<2){el.innerHTML='<p class="kay">Bu aralıkta yeterli kayıt yok.</p>';return}
  const f=o.f||(y=>tr(y,o.d||0)),H=210,U=26,A=24,S=6,R=46;
  gz.set(el,W=>{const ys=p.map(q=>q.y).concat(o.hedef??[],o.bant||[]);let a=Math.min(...ys),b=Math.max(...ys);const pay=(b-a)*.1||1;a=o.cubuk?0:a-pay;b+=pay;
    const t0=+gun(p[0].t),t1=+gun(p.at(-1).t),n=p.length,kb=(W-S-R)/n,X=(q,i)=>o.cubuk?S+kb*(i+.5):S+(W-S-R)*((+gun(q.t)-t0)/((t1-t0)||1)),Y=y=>U+(H-U-A)*(1-(y-a)/(b-a));
    let s='';for(let i=0;i<3;i++){const y=a+(b-a)*(i+.25)/3;s+=`<line x1="${S}" x2="${W-R}" y1="${Y(y)}" y2="${Y(y)}" stroke="rgba(255,255,255,.1)"/><text x="${W-R+6}" y="${Y(y)+4}">${esc(f(y))}</text>`}
    if(o.bant)s+=`<rect x="${S}" width="${W-S-R}" y="${Y(o.bant[1])}" height="${Y(o.bant[0])-Y(o.bant[1])}" fill="rgba(95,227,174,.14)"/>`;
    if(o.hedef!=null)s+=`<line x1="${S}" x2="${W-R}" y1="${Y(o.hedef)}" y2="${Y(o.hedef)}" stroke="#fff" stroke-dasharray="4 5" opacity=".6"/>`;
    if(o.cubuk)p.forEach((q,i)=>s+=`<rect x="${X(q,i)-kb*.36}" width="${kb*.72}" y="${Y(q.y)}" height="${Math.max(0,H-A-Y(q.y))}" rx="${Math.min(4,kb*.3)}" fill="${o.renk(q.y)}"/>`);
    else{s+=`<path d="${p.map((q,i)=>(i?'L':'M')+X(q,i).toFixed(1)+' '+Y(q.y).toFixed(1)).join('')}" fill="none" stroke="${o.cizgi||'#9db8ff'}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;if(n<40)p.forEach((q,i)=>s+=`<circle cx="${X(q,i)}" cy="${Y(q.y)}" r="2.8" fill="${o.cizgi||'#9db8ff'}"/>`)}
    const yil=t1-t0>4e10,et=q=>yil?AY[gun(q.t).getMonth()].slice(0,3)+' '+q.t.slice(2,4):kisa(q.t);
    s+=`<text x="${S}" y="${H-5}">${et(p[0])}</text><text x="${W-R}" y="${H-5}" text-anchor="end">${et(p.at(-1))}</text><line class="im" y1="${U}" y2="${H-A}" stroke="#fff" visibility="hidden"/>`;
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.ad)}: son değer ${esc(f(p.at(-1).y))}">${s}</svg><div class="ip" hidden></div>`;
    const v=el.firstChild,ip=el.lastChild,im=v.querySelector('.im'),git=e=>{const x=e.clientX-v.getBoundingClientRect().left;let j=0,m=1e9;p.forEach((q,i)=>{const d=Math.abs(X(q,i)-x);if(d<m){m=d;j=i}});const px=X(p[j],j);
      im.setAttribute('x1',px);im.setAttribute('x2',px);im.setAttribute('visibility','visible');ip.hidden=false;ip.textContent=kisa(p[j].t)+(yil?' '+p[j].t.slice(0,4):'')+' · '+f(p[j].y);ip.style.left=Math.max(62,Math.min(W-70,px))+'px'};
    v.onpointermove=git;v.onpointerdown=git;v.onpointerleave=()=>{ip.hidden=true;im.setAttribute('visibility','hidden')}});
  ro.unobserve(el);ro.observe(el)}
const kart=(b,sag,ic,c='')=>`<article class="cam ${c}"><div class="ust"><h2>${b}</h2>${sag?`<span>${sag}</span>`:''}</div>${ic}</article>`;
const secim=(id,l,s)=>`<div class="seg" id="${id}">${l.map(([d,a])=>`<button data-d="${d}" aria-pressed="${d==s}">${a}</button>`).join('')}</div>`;
const bagla=(id,is,s)=>{$$('#'+id+' button').forEach(b=>b.onclick=()=>{$$('#'+id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));is(b.dataset.d)});is(s)};
const son=(alan,t=BUGUN)=>{const k=Object.keys(GN).filter(x=>x<=t&&GN[x][alan]!=null).sort().at(-1);return k?{t:k,v:GN[k][alan],g:GN[k]}:null};

/* ───── başlangıç ───── */
function basla(v){V=v;E=v.elle;GN=v.gunler;ANT=Object.values(v.antrenmanlar).sort((a,b)=>a.date<b.date?-1:1);
  $('#kilit').hidden=true;$('#uyg').hidden=false;const z=new Date(v.guncelleme),saat=(Date.now()-z)/36e5;
  $('#guncel').textContent='Son güncelleme: '+uzun(iso(z))+' '+z.toTimeString().slice(0,5);
  const u=[];if(saat>36)u.push('Veri '+Math.floor(saat/24)+' gündür yenilenmedi.');
  const h=Object.entries(v.kaynak).filter(x=>x[1].hata).map(x=>x[0]);if(h.length)u.push('Son denemede alınamayan: '+h.join(', ')+'.');
  const kt=Object.keys(v.kilo).sort().at(-1),kg=Math.round((gun(BUGUN)-gun(kt))/864e5);if(kg>7)u.push(`${kg} gündür tartı kaydı yok.`);
  $('#uyari').hidden=!u.length;$('#uyari').textContent=u.join(' ');
  hafta();program();pazar();baslik('hafta')}
function baslik(k){const B={hafta(){const h=V.durum.hazir,r=son('hrv'),u=son('uyku'),p=h?.puan,dus=r&&r.g.hrv_hafta<r.g.hrv_alt;
    return[G[new Date().getDay()]+', '+uzun(BUGUN)+' '+BUGUN.slice(0,4),p==null?'Veri bekleniyor.':p<25?'Bugün dinlen.':p<50||dus?'Toparlanma sürüyor.':p<75?'Toparlanma iyi.':'Hazırsın.',p==null?'':(h.tarih===BUGUN?'Hazır olma ':kisa(h.tarih)+' hazır olma ')+p+'.',
    [r&&`HRV ${r.v} ms${dus?`, haftalık ort. ${r.g.hrv_hafta} bandın altında`:''}`,u&&tr(u.v,1)+' sa uyku'].filter(Boolean).join(' · ')]},
  program(){const s=[...E.program].sort((a,b)=>a.son<b.son?-1:1);return['Program v2 · dört salon günü','En uzun ara '+s[0].ad+'.','Son: '+uzun(s[0].son)+'.','Yeşil rakam sıradaki seansın hedefi']},
  pazar(){const k=Object.entries(E.puan).map(([a,b])=>[+a,b]).sort((a,b)=>a[0]-b[0]).at(-1);return['Haftalık inceleme',`Hafta ${k[0]}.`,tr(k[1],2)+' / 10.','Son puanlanan hafta']}}[k]();
  ['ust','1','2','alt'].forEach((x,i)=>$('#b-'+x).textContent=B[i])}
$$('#gez button').forEach(b=>b.onclick=()=>{$$('#gez button').forEach(x=>{x.setAttribute('aria-selected',x===b);$('#p-'+x.dataset.p).hidden=x!==b});baslik(b.dataset.p);scrollTo(0,0)});

/* ───── Hafta ───── */
const mdk=a=>a.distance_km*1000/a.duration_min;
function hafta(){const paz=ekle(BUGUN,-gun(BUGUN).getDay()),H=E.hedef,r=son('hrv'),u=son('uyku'),h=V.durum.hazir,y=V.durum.yuk,s=ANT.at(-1),bes=son('alim');
  const renk=(p,a,b)=>p>=b?'iyi':p>=a?'uyar':'kotu',hr=h?renk(h.puan,25,60):'uyar',rk={iyi:'var(--iyi)',uyar:'var(--uyar)',kotu:'var(--kotu)'};
  const mc=ANT.filter(a=>a.type_key==='soccer'&&a.distance_km&&!E.mac_disi.includes(a.date.slice(0,10))),sm=mc.slice(-5),mx=Math.max(...mc.map(mdk));
  const B=GN[BUGUN]||{},yarin=ekle(BUGUN,1),macli=[E.plan[BUGUN],E.plan[yarin]].some(x=>/maç/i.test(x||'')),kh=macli?H.mac_kalori:H.kalori,ba=ANT.filter(a=>a.date.slice(0,10)===BUGUN).map(a=>tur(a)[1]).join(' + ');
  const cub=(ad,v,h,b,tavan)=>`<li><div><span>${ad}</span><b>${v==null?'bugün kayıt yok':tr(v)+`<small> / ${tr(h)}${b}</small>`}</b></div><i><u class="${v!=null&&(tavan?v<=h+100:v>=h)?'b':v!=null&&tavan?'u':''}" style="width:${Math.min(100,(v||0)/h*100)}%"></u></i></li>`;
  /* yakım: hedef yok; açık yalnız biten günde, Garmin farkı (elle.json) düşülerek */
  const D=GN[ekle(BUGUN,-1)]||{},ac=x=>x<0?'açık '+tr(-x):'fazla '+tr(x);
  const yak=`<li class="yk"><div><span>Yakılan, şu ana kadar</span><b>${B.yakim==null?'bugün kayıt yok':tr(B.yakim)+'<small> kcal</small>'}</b></div>${B.aktif!=null?`<p>${tr(B.aktif)} kcal hareketten</p>`:''}</li>`,
    dun=`<ul class="hdf yak"><li><div><span>Dün</span><b>${D.acik!=null?ac(D.acik+H.garmin_fark)+'<small> kcal, yaklaşık</small>':D.alim==null?'beslenme kaydı yok':'yakım kaydı eksik'}</b></div><p>${[D.alim!=null&&'Alınan '+tr(D.alim),D.yakim!=null&&'yakılan '+tr(D.yakim),D.acik!=null&&'Garmin’e göre '+ac(D.acik)].filter(Boolean).join(', ')}</p></li></ul>`;
  const bugun=kart('Bugün',V.guncelleme.slice(0,10)===BUGUN?'saat '+V.guncelleme.slice(11,16)+' verisi':kisa(V.guncelleme)+' verisi',`<p class="plan">${esc(ba?ba+' yapıldı':E.plan[BUGUN]||(gun(BUGUN).getDay()?'Plan girilmedi':'Dinlenme ve ölçüm'))}</p><p class="alt">${E.plan[yarin]?'Yarın: '+esc(E.plan[yarin]):'Yarının planı girilmedi'}</p>
    <ul class="hdf">${yak+cub('Kalori',B.alim,kh,' kcal',1)+cub('Protein',B.protein,H.protein,' g')+cub('Adım',B.adim,H.adim,'')}</ul>${dun}<p class="kay">${B.alim!=null?`Karbonhidrat ${tr(B.karb)} g, yağ ${tr(B.yag)} g. `:bes?`Son beslenme kaydı ${kisa(bes.t)}: ${tr(bes.v)} kcal, ${tr(bes.g.protein)} g protein. `:''}Lif hedefi ${H.lif} g, su ${H.su} L${macli?'. Maç nedeniyle kalori hedefi yüksek':''}.</p>`);
  $('#p-hafta').innerHTML=bugun+
  `<article class="cam"><div class="ust"><h2>Hafta</h2><span id="h-ar"></span></div><div style="margin-top:12px">${secim('h-sec',[[-7,'Geçen hafta'],[0,'Bu hafta']],0)}</div><ul class="gunler" id="h-gun"></ul></article>`
  +kart('Hazır olma',h?kisa(h.tarih):'',`<div class="halka"><svg width="104" height="104" viewBox="0 0 120 120" role="img" aria-label="Hazır olma ${h?.puan??'yok'}"><circle cx="60" cy="60" r="51"/><circle class="dolu" cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="${h?.puan??0} 100" style="stroke:${rk[hr]}"/><text x="60" y="65">${h?.puan??'—'}</text><text class="ky" x="60" y="82">100 üzerinden</text></svg><ul class="olcu">${[
    r&&['HRV, '+(r.t===BUGUN?'dün gece':kisa(r.t)),`normal aralığın ${r.g.hrv_alt}–${r.g.hrv_ust}`,r.v+' ms',r.v>=r.g.hrv_alt?'iyi':'uyar'],r?.g.hrv_hafta!=null&&['HRV, 7 gün ort.','',r.g.hrv_hafta+' ms',r.g.hrv_hafta>=r.g.hrv_alt?'iyi':'uyar'],u&&['Uyku',`${u.g.yatis} → ${u.g.kalkis}`,tr(u.v,1)+' sa',renk(u.v,6,7)],
    u?.g.uyku_skor!=null&&['Uyku skoru','',u.g.uyku_skor,renk(u.g.uyku_skor,60,75)],y&&['Yük oranı',`akut ${tr(y.acute_load)} / kronik ${tr(y.chronic_load)}`,tr(y.load_ratio,2),y.load_ratio>1.5||y.load_ratio<.5?'kotu':y.load_ratio>1.3||y.load_ratio<.8?'uyar':'iyi']]
    .filter(Boolean).map(x=>`<li><span>${x[0]}${x[1]?`<small>${esc(x[1])}</small>`:''}</span><b class="r-${x[3]}">${x[2]}</b></li>`).join('')}</ul></div><h3>HRV, son 14 gece</h3><div id="g-hrv14"></div>`)
  +(s?kart('Son antrenman',uzun(s.date),`<p class="buyuk">${s.distance_km?tr(s.distance_km,2)+` <small>km ${esc(tur(s)[1].toLocaleLowerCase('tr'))}</small>`:tr(s.duration_min)+` <small>dk ${esc(tur(s)[1].toLocaleLowerCase('tr'))}</small>`}</p><p class="alt">${[s.distance_km&&tr(s.duration_min)+' dk','ort. nabız '+s.hr_avg,'yük '+tr(s.training_load),s.rpe_1_10&&`zorlanma ${s.rpe_1_10}/10`].filter(Boolean).join(' · ')}</p>
    <h3>Maçlarda metre/dakika</h3>${sm.map(a=>`<div class="cb"><span>${kisa(a.date)}</span><i><u class="${mdk(a)===mx?'b':''}" style="width:${mdk(a)/mx*100}%"></u></i><b>${tr(mdk(a),1)}</b></div>`).join('')}<p class="kay">Yeşil çubuk eldeki en iyi maç</p>`):'')
  +`<article class="cam g12"><div class="ust"><h2 id="t-ad"></h2><div class="oklu"><button id="t-g" aria-label="Önceki ay">‹</button><button id="t-i" aria-label="Sonraki ay">›</button></div></div><div class="takvim" id="t-ic"></div><p class="kay renk"><span><i class="nk mac"></i>Maç</span><span><i class="nk guc"></i>Güç</span><span><i class="nk kosu"></i>Koşu</span></p></article>`;
  bagla('h-sec',d=>{const a=ekle(paz,+d);$('#h-ar').textContent=kisa(a)+' – '+kisa(ekle(a,6));
    $('#h-gun').innerHTML=[0,1,2,3,4,5,6].map(i=>{const t=ekle(a,i),x=ANT.filter(q=>q.date.slice(0,10)===t),pl=E.plan[t],no=E.gun_notu[t],b=x.map(q=>tur(q)[1]).join(' + ')||no||pl||(t<BUGUN?'Kayıt yok':i===0?'Dinlenme ve ölçüm':'Plan yok');
      const al=x.length?x.map(q=>q.distance_km?tr(q.distance_km,2)+' km'+(q.type_key==='soccer'?', '+tr(mdk(q),1)+' m/dk':''):tr(q.duration_min)+' dk').join(' · ')+(no?' · '+no:''):pl&&b!==pl?'Plan: '+pl:GN[t]?.adim&&t<BUGUN?tr(GN[t].adim)+' adım':'';
      const e=x.length?['iyi','yapıldı']:pl&&t<BUGUN?['kotu','yapılmadı']:t===BUGUN?['','bugün']:['',''];
      return`<li class="${t===BUGUN?'bugun':''}"><i class="nk ${x.length?tur(x[0])[0]:''}"></i><b>${G[i]} ${gun(t).getDate()}</b><span>${esc(b)}${al?`<small>${esc(al)}</small>`:''}</span><em class="${e[0]}">${e[1]}</em></li>`}).join('')},0);
  if(gun(BUGUN).getDay()===0&&!Object.keys(E.plan).some(t=>t>=paz))$('#h-sec button').click();
  const seri=(al,n)=>Object.keys(GN).filter(t=>GN[t][al]!=null&&t<=BUGUN).sort().slice(-n).map(t=>({t,y:GN[t][al]}));
  grafik($('#g-hrv14'),seri('hrv',14),{ad:'HRV',bant:r&&[r.g.hrv_alt,r.g.hrv_ust],f:x=>tr(x)+' ms',cizgi:'#ffc963'});
  let ay=gun(BUGUN);ay.setDate(1);const ilk=ANT[0]?.date.slice(0,7);
  const ciz=()=>{const m=iso(ay).slice(0,7),n=new Date(ay.getFullYear(),ay.getMonth()+1,0).getDate(),gs=new Set(ANT.filter(a=>a.date.startsWith(m)).map(a=>a.date.slice(0,10)));$('#t-ad').textContent=AY[ay.getMonth()]+', '+gs.size+' antrenman günü';
    let s=[1,2,3,4,5,6,0].map(i=>`<span>${G[i]}</span>`).join('')+'<div class="bos"></div>'.repeat((ay.getDay()+6)%7);
    for(let i=1;i<=n;i++){const t=m+'-'+String(i).padStart(2,'0');s+=`<div class="${t===BUGUN?'bugun':t>BUGUN?'ileri':''}"><b>${i}</b>${[...new Map(ANT.filter(a=>a.date.startsWith(t)).map(a=>[tur(a)[0],tur(a)])).values()].map(q=>`<i class="${q[0]}">${q[0]==='diger'?'Diğer':q[1]}</i>`).join('')}</div>`}
    $('#t-ic').innerHTML=s;$('#t-g').disabled=m<=ilk;$('#t-i').disabled=m>=BUGUN.slice(0,7)};
  $('#t-g').onclick=()=>{ay.setMonth(ay.getMonth()-1);ciz()};$('#t-i').onclick=()=>{ay.setMonth(ay.getMonth()+1);ciz()};ciz()}

/* ───── Program ───── */
function program(){$('#p-program').innerHTML=E.program.map(p=>kart(esc(p.ad),'son '+kisa(p.son),`<p class="alt">${esc(p.alt)}</p><ul class="hrk">${p.hareket.map(h=>`<li><span>${esc(h[0])}<small>${esc(h[1])}</small></span><div>${esc(h[2])}<b>${esc(h[3])}</b></div></li>`).join('')}</ul>`)).join('')}

/* ───── Pazar ───── */
const setler=s=>s.split(',').flatMap(x=>{const[a,n]=x.split('*'),[k,t]=a.split('x').map(Number);return Array(+(n||1)).fill([k,t])});
function pazar(){const H=E.hedef,o=E.olcu,a=o.at(-1),b=o[0],mc=ANT.filter(x=>x.type_key==='soccer'&&x.distance_km).slice(-14).reverse(),ks=ANT.filter(x=>tur(x)[0]==='kosu'&&x.distance_km).slice(-10).reverse(),akt=E.lift.filter(x=>!x.arsiv&&x.seans.length>1);
  $('#p-pazar').innerHTML=
  kart('Kilo','',`<p class="buyuk" id="k-v"></p><p class="alt" id="k-a"></p><div style="margin-top:12px">${secim('k-s',[[30,'1 ay'],[90,'3 ay'],[365,'1 yıl'],[9999,'Tümü']],90)}</div><div id="g-kilo"></div>`)
  +kart('Ölçüler',uzun(a.tarih),`<p class="buyuk">${a.bel} <small>cm bel, ağustostan beri ${a.bel-b.bel>0?'+':'−'}${Math.abs(a.bel-b.bel)}</small></p><div class="tablo"><table><thead><tr><th>Tarih</th><th>Bel</th><th>Göbek</th><th>Kalça</th><th>Uyluk</th><th>Şişk.</th></tr></thead><tbody>${o.slice(-7).reverse().map(x=>`<tr><td>${kisa(x.tarih)}</td><td>${x.bel}</td><td>${x.gobek}</td><td>${x.kalca??'—'}</td><td>${x.uyluk??'—'}</td><td>${x.siskinlik}/3</td></tr>`).join('')}</tbody></table></div>`)
  +`<article class="cam g12"><div class="ust"><h2>Eğilimler</h2><span id="e-o"></span></div><div style="margin-top:12px">${secim('e-s',[['hrv','HRV'],['uyku','Uyku'],['yatis','Yatış'],['adim','Adım'],['alim','Kalori'],['protein','Protein'],['yakim','Yakım']],'hrv')}</div><div id="g-egi"></div><p class="kay" id="e-n"></p></article>`
  +`<article class="cam g12"><div class="ust"><h2>Kas haritası</h2><span id="m-n"></span></div><div style="margin-top:12px">${secim('m-s',[[7,'7 gün'],[30,'30 gün'],[9999,'Tümü']],30)}</div><div class="kasy"><div class="kasf" id="m-f"></div><div id="m-l"></div></div><p class="kay">Ana kas 1, yardımcı kas yarım set. Maç ve koşu sayılmaz. Vücut çizimi: MuscleMap, Melih Colpan, MIT.</p></article>`
  +kart('Hareket ilerlemesi','',`<select class="sec" id="l-s" aria-label="Hareket seç">${akt.map((x,i)=>`<option value="${i}">${esc(x.ad)}</option>`).join('')}</select><p class="buyuk" id="l-v"></p><p class="alt" id="l-a"></p><div id="g-lift"></div>`)
  +kart('Hafta puanları','10 üzerinden',`<p class="buyuk">${tr(ort(Object.values(E.puan)),2)} <small>ortalama</small></p><div id="g-puan"></div>`)
  +kart('Maçlar','son '+mc.length,`<div class="tablo"><table><thead><tr><th>Tarih</th><th>m/dk</th><th>Verim</th><th>km</th><th>Nabız</th><th>Yük</th></tr></thead><tbody>${mc.map(x=>`<tr><td>${kisa(x.date)}${E.mac_disi.includes(x.date.slice(0,10))?' *':''}</td><td>${tr(mdk(x),1)}</td><td>${tr(mdk(x)/x.hr_avg,3)}</td><td>${tr(x.distance_km,2)}</td><td>${x.hr_avg}</td><td>${x.date<'2026-08-12'?'—':tr(x.training_load)}</td></tr>`).join('')}</tbody></table></div><p class="kay">Verim, metre/dakikanın ortalama nabza bölümü. * değerlendirme dışı</p>`)
  +kart('Koşular','son '+ks.length,`<div class="tablo"><table><thead><tr><th>Tarih</th><th>km</th><th>Tempo</th><th>Nabız</th><th>Kadans</th><th>Zor.</th></tr></thead><tbody>${ks.map(x=>`<tr><td>${kisa(x.date)}</td><td>${tr(x.distance_km,2)}</td><td>${esc(x.pace_min_km||'—')}</td><td>${x.hr_avg}</td><td>${x.cadence_spm??'—'}</td><td>${x.rpe_1_10??'—'}</td></tr>`).join('')}</tbody></table></div>`);
  const kl=Object.keys(V.kilo).sort().map(t=>({t,y:V.kilo[t]})),y7=ort(kl.slice(-7).map(q=>q.y));$('#k-v').innerHTML=tr(kl.at(-1).y,2)+' <small>kg, '+kisa(kl.at(-1).t)+'</small>';$('#k-a').textContent='Son 7 tartının ortalaması '+tr(y7,2)+' kg';
  bagla('k-s',d=>grafik($('#g-kilo'),kl.filter(q=>q.t>=ekle(BUGUN,-d)),{ad:'Kilo',f:x=>tr(x,1)}),90);
  const dk=s=>{const[h,m]=s.split(':').map(Number);return(h<18?h+24:h)*60+m},sa=x=>{x=Math.round(x);return String(Math.floor(x/60)%24).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
  const T={hrv:{d:0,b:' ms',cizgi:'#ffc963',n:'Yeşil bölge Garmin’in senin için belirlediği bant'},uyku:{cubuk:1,d:1,b:' sa',hedef:H.uyku,renk:x=>x>=H.uyku?'var(--iyi)':'var(--kosu)',n:'Kesikli çizgi 7,5 saat'},yatis:{hedef:dk(H.yatis),f:sa,cizgi:'#b39bff',n:'Kesikli çizgi '+H.yatis+' eşiği, aşağısı daha erken'},
    adim:{cubuk:1,d:0,hedef:H.adim,renk:x=>x>=H.adim?'var(--iyi)':'var(--kosu)',n:'Kesikli çizgi '+tr(H.adim)+' adım'},alim:{cubuk:1,d:0,hedef:H.kalori,renk:x=>x<=H.kalori+100?'var(--iyi)':'var(--uyar)',n:'Yalnız kayıtlı günler'},protein:{cubuk:1,d:0,b:' g',hedef:H.protein,renk:x=>x>=H.protein?'var(--iyi)':'var(--uyar)',n:'Kesikli çizgi '+H.protein+' g taban, yalnız kayıtlı günler'},yakim:{cubuk:1,d:0,renk:()=>'var(--kosu)',n:'Garmin tahmini, eksik okunan günler çıkarıldı'}};
  bagla('e-s',k=>{const c=T[k],p=Object.keys(GN).filter(t=>t<=BUGUN&&t>=ekle(BUGUN,-35)&&GN[t][k]!=null&&!(['yakim','adim'].includes(k)&&(GN[t].isaret||[]).some(i=>/eksik|suruyor/.test(i)))).sort().map(t=>({t,y:k==='yatis'?dk(GN[t][k]):GN[t][k]})),f=c.f||(x=>tr(x,c.d)+(c.b||''));
    const r=son('hrv');grafik($('#g-egi'),p,{...c,f,ad:k,bant:k==='hrv'&&r?[r.g.hrv_alt,r.g.hrv_ust]:null});$('#e-o').textContent='35 gün ort. '+(p.length?f(ort(p.map(q=>q.y))):'—');$('#e-n').textContent=c.n},'hrv');
  /* kas haritası */
  const GR=['Omuz','Göğüs','Triceps','Karın','Sırt','Arka omuz','Biceps','Quad','Hamstring','Kalça','Baldır'];
  bagla('m-s',d=>{const v=Object.fromEntries(GR.map(g=>[g,0])),gs=new Set();E.lift.forEach(x=>x.seans.forEach(s=>{if(s[0]<ekle(BUGUN,-d))return;gs.add(s[0]);const n=setler(s[1]).length;x.kas.forEach((k,i)=>v[k]+=i?n/2:n)}));const m=Math.max(1,...Object.values(v));
    $('#m-n').textContent=gs.size+' seans';
    $('#m-f').innerHTML='<svg viewBox="0 0 760 700" role="img" aria-label="Kas haritası, ön ve arka">'+[[0,BODY.f,'Ön'],[380,BODY.b,'Arka']].map(([x,q,ad])=>`<svg x="${x}" width="380" height="660" viewBox="${q.vb}">${q.p.map(([g,yol])=>{const n=g>=0?v[GR[g]]:0;return`<path d="${yol}" fill="${n?`hsl(${48-46*n/m} 92% 66%)`:g===-2?'#5b6478':'#4a5469'}" stroke="#1d263a" stroke-width="2"/>`}).join('')}</svg><text x="${x+190}" y="692" fill="#d0d5e0" font-size="24" text-anchor="middle">${ad}</text>`).join('')+'</svg>';
    $('#m-l').innerHTML=GR.slice().sort((p,q)=>v[q]-v[p]).map(g=>`<div class="cb gen"><span>${g}</span><i><u style="width:${v[g]/m*100}%;background:hsl(${48-46*v[g]/m} 92% 66%)"></u></i><b class="${v[g]?'':'r-kotu'}">${v[g]?tr(v[g],v[g]%1?1:0)+' set':'yok'}</b></div>`).join('')},30);
  const ls=$('#l-s'),lc=()=>{const x=akt[ls.value],t=x.tur==='bw',p=x.seans.map(s=>({t:s[0],y:t?setler(s[1]).reduce((q,z)=>q+z[1],0):Math.max(...setler(s[1]).map(z=>z[0]))})),b=t?'toplam tekrar':x.tur==='lb'?'kg destek':'kg';
    $('#l-v').innerHTML=tr(p.at(-1).y,p.at(-1).y%1?1:0)+` <small>${b}, ${kisa(p.at(-1).t)}</small>`;$('#l-a').textContent=`${x.seans.length} seans · ilk ${tr(p[0].y,p[0].y%1?1:0)}`+(x.tur==='lb'?' · destek azaldıkça hareket zorlaşır':'');grafik($('#g-lift'),p,{ad:x.ad,cizgi:'#b39bff',f:q=>tr(q,1)})};
  ls.value=Math.max(0,akt.findIndex(x=>x.ad==='Hack Squat'));ls.onchange=lc;lc();
  const p0='2026-08-10';grafik($('#g-puan'),Object.entries(E.puan).map(([h,y])=>({t:ekle(p0,(h-3)*7),y})),{ad:'Hafta puanı',f:x=>tr(x,2),cizgi:'#5fe3c0'})}
}
