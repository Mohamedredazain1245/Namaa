firebase.initializeApp(CFG);var auth=firebase.auth(),db=firebase.firestore();auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function(){});
db.enablePersistence({synchronizeTabs:true}).catch(function(){});
var Z={1:["السامر","المنار","التوفيق"],2:["الأجواد","المنتزه","الأجواد الشعبي"],3:["الريان الجنوبي","بريمان الشعبي"],4:["الريان الشمالي","الكوثر"]};
var TYPES=["تعديات","تسريبات","حفريات","أخرى"],ICO={"تعديات":"🚧","تسريبات":"💧","حفريات":"⛏","أخرى":"📌"};
var COL={"تعديات":"#e5484d","تسريبات":"#2b3440","حفريات":"#e8890c","أخرى":"#6b7685"};
var ZC={1:"#1f77b4",2:"#2ca02c",3:"#ff7f0e",4:"#9467bd",all:"#d6336c"};
function isAll(z){return z==null||z===""||z==="all"}
function zl(z){return Z[z]||(isAll(z)?[].concat(Z[1],Z[2],Z[3],Z[4]):[])}
/* حدود النطاقات من ملف Breiman_Zones_with_boundaries.kmz (تقريبية). كل حلقة = [lat,lng,lat,lng,...] */
function inZone(z,lat,lng){return (ZP[z]||(isAll(z)?[].concat.apply([],Object.keys(ZP).map(function(k){return ZP[k]})):[])).some(function(f){var n=f.length/2,c=false,j=n-1;for(var i=0;i<n;i++){var yi=f[2*i],xi=f[2*i+1],yj=f[2*j],xj=f[2*j+1];if((xi>lng)!=(xj>lng)&&lat<(yj-yi)*(lng-xi)/(xj-xi)+yi)c=!c;j=i}return c})}
var $=function(i){return document.getElementById(i)},me=null,unsub=null,gps=null,flash="";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function opts(a){return a.map(function(x){return "<option>"+esc(x)+"</option>"}).join("")}
function fmt(t){return new Date(t).toLocaleString("ar",{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"})}
function rowH(r){return '<div class="row" data-id="'+esc(r.id)+'"><span class="tag" style="background:'+(COL[r.t]||"#6b7685")+'">'+esc(r.t)+'</span> '+(r.c?esc(r.c)+' – ':'')+esc(r.h)+'<br><small>👤 <b>'+esc(r.name||"—")+'</b> • '+fmt(r.time)+'</small></div>'}
$("out").onclick=function(){auth.signOut()};
auth.onAuthStateChanged(function(u){if(unsub){unsub();unsub=null}gps=null;me=null;$("out").hidden=!u;
 if(!u)return login();
 var uref=db.collection("users").doc(u.uid);uref.get({source:"cache"}).then(function(d){return d.exists?d:uref.get()},function(){return uref.get()}).then(function(d){
  if(!d.exists){flash="حسابك غير مفعل. راجع المدير.";auth.signOut();return}
  me=d.data();me.uid=u.uid;
  if(me.role!==ROLE&&!(ROLE==="reports"&&me.role==="manager")){flash="هذا الحساب مخصص لـ"+({manager:"لوحة المدير",observer:"صفحة المراقب",reports:"صفحة التقارير"}[me.role]||"تطبيق آخر")+". افتح التطبيق الصحيح.";auth.signOut();return}
  ROLE==="manager"?manager():ROLE==="reports"?reportsPage():observer()
 }).catch(function(){flash="تعذر تحميل الحساب";auth.signOut()})});
function login(){$("app").innerHTML='<div class="login"><div class="wordmark"><img src="logo.jpg" alt="شركة نما البلاد"></div><h2>أهلاً بك</h2><p>سجّل دخولك لبدء الرصد</p><div class="card"><label>اسم المستخدم</label><input id="u" autocapitalize="none" autocomplete="username"><label>كلمة السر</label><input id="p" type="password" autocomplete="current-password"><br><br><button class="pr" id="in">دخول</button><p class="note" id="m"></p></div><p class="note">لتثبيت التطبيق على آيفون: زر المشاركة ثم "إضافة إلى الشاشة الرئيسية".</p></div>';
 $("m").textContent=flash;flash="";
 $("in").onclick=function(){var u=$("u").value.trim(),bt=$("in");if(!u||!$("p").value)return;if(u.indexOf("@")<0)u+="@nama.app";bt.disabled=true;$("m").textContent="جاري الدخول…";
  auth.signInWithEmailAndPassword(u,$("p").value).catch(function(){bt.disabled=false;$("m").textContent="اسم المستخدم أو كلمة السر غير صحيحة"})};
 $("p").onkeydown=function(e){if(e.key==="Enter")$("in").onclick()}}
/* ---------- المراقب ---------- */
function shrink(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var k=Math.min(1,600/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.5))};i.onerror=no;i.src=r.result};r.onerror=no;r.readAsDataURL(f)})}
function chipsH(a,sel){return a.map(function(x){return '<button type="button" class="chip'+(x===sel?' on':'')+'" data-v="'+esc(x)+'">'+esc(x)+'</button>'}).join("")}
function pick(box,cb){var bs=$(box).querySelectorAll(".chip");[].forEach.call(bs,function(b){b.onclick=function(){[].forEach.call(bs,function(x){x.classList.remove("on")});b.classList.add("on");cb(b.getAttribute("data-v"))}})}
function observer(){
 var S={t:TYPES[0],h:zl(me.zone)[0]};
 $("app").innerHTML='<div class="card who"><span>👤</span><div><b>'+esc(me.name||"—")+'</b><small>'+(isAll(me.zone)?'كل النطاقات':'النطاق '+esc(me.zone)+' • '+esc(zl(me.zone).join("، ")))+'</small></div></div><div class="card"><b>1. موقعك</b><button id="loc" class="sec big">📍 تحديد موقعي</button><p class="note" id="g">اضغط وأنت في موقع الرصد.</p></div><div class="card"><b>2. نوع الرصد</b><div class="chips seg" id="st"></div><label>الحي</label><div class="chips" id="sh"></div></div><div class="card"><b>3. التفاصيل</b><textarea id="n" rows="2" placeholder="ملاحظات (اختياري)"></textarea><label class="ph"><input type="file" id="f" accept="image/*" capture="environment" hidden><span>📷 إضافة صورة</span></label><p class="note" id="fn"></p></div><button class="pr" id="go">إرسال الرصد</button><p class="note" id="m"></p><div class="card" style="margin-top:14px"><b>بلاغاتي</b><div id="mine"></div></div>';
 $("st").innerHTML=chipsH(TYPES,S.t);pick("st",function(v){S.t=v});
 $("sh").innerHTML=chipsH(zl(me.zone),S.h);pick("sh",function(v){S.h=v});
 $("f").onchange=function(){$("fn").textContent=this.files[0]?"تم اختيار الصورة ✓":""};
 $("loc").onclick=function(){$("g").textContent="جاري تحديد موقعك…";
  navigator.geolocation.getCurrentPosition(function(p){gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy)};gps.inz=inZone(me.zone,gps.lat,gps.lng);$("g").textContent="تم تحديد الموقع بدقة "+gps.acc+" متر. "+(gps.inz?"الموقع داخل نطاقك ✓":"تنبيه: الموقع خارج حدود نطاقك، تأكد قبل الإرسال.")},function(){$("g").textContent="تعذر تحديد الموقع. فعّل GPS واسمح للمتصفح."},{enableHighAccuracy:true,timeout:15000})};
 $("go").onclick=function(){if(!gps){$("m").textContent="حدد موقع الرصد أولاً (الخطوة 1)";return}
  $("go").disabled=true;var f=$("f").files[0];
  (f?shrink(f):Promise.resolve("")).then(function(photo){
   var ad=db.collection("reports").add({uid:me.uid,name:me.name,zone:isAll(me.zone)?"all":me.zone,t:S.t,c:"",h:S.h,note:$("n").value,time:Date.now(),lat:gps.lat,lng:gps.lng,acc:gps.acc,inZone:gps.inz,photo:photo});return navigator.onLine?ad:null})
  .then(function(){$("m").textContent=navigator.onLine?"تم إرسال الرصد ووصل للمدير ✓":"تم حفظ الرصد على جهازك وسيُرسل تلقائياً عند عودة الإنترنت";$("n").value="";$("f").value="";$("fn").textContent="";gps=null;$("g").textContent="للرصد التالي حدد موقعك من جديد."})
  .catch(function(){$("m").textContent="تعذر الإرسال. تحقق من الاتصال."}).then(function(){$("go").disabled=false})};
 unsub=db.collection("reports").where("uid","==",me.uid).onSnapshot(function(s){var l=s.docs.map(function(d){return Object.assign({id:d.id},d.data())}).sort(function(a,b){return b.time-a.time});$("mine").innerHTML=l.length?l.map(rowH).join(""):'<p class="note">لا توجد بلاغات بعد.</p>'})}
/* ---------- المدير ---------- */
function manager(){
 var F={o:"",t:""},R=[],NM={};
 $("app").innerHTML='<div class="stats" id="stt"></div><div class="chips" id="fo"></div><div id="map"></div>'+(L.Browser.mobile?'<p class="note">لتمرير الصفحة اسحب بإصبع واحد. لتحريك الخريطة اسحب بإصبعين أو اضغط زر 🔒.</p>':'')+'<label class="tg"><input type="checkbox" id="zb" checked> إظهار حدود النطاقات</label><div class="card"><b>آخر البلاغات</b><div id="ls"></div></div>';
 var map=L.map("map",{minZoom:10,maxBounds:[[21.15,38.9],[21.95,39.45]],maxBoundsViscosity:1,dragging:!L.Browser.mobile}).setView([21.65,39.24],11),ms=L.layerGroup().addTo(map),pg=L.layerGroup().addTo(map),zb=[];
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© مساهمو OpenStreetMap"}).addTo(map);
 Object.keys(ZP).forEach(function(z){ZP[z].forEach(function(f){var p=[];for(var i=0;i<f.length;i+=2)p.push([f[i],f[i+1]]);zb=zb.concat(p);L.polygon(p,{color:ZC[z],weight:2.5,fillColor:ZC[z],fillOpacity:.12,interactive:false}).addTo(pg)})});
 function home(){map.fitBounds(zb,{padding:[24,24]})}
 var HC=L.Control.extend({onAdd:function(){var b=L.DomUtil.create("button","homebtn");b.type="button";b.textContent="⌖";b.title="العودة للنطاقات";L.DomEvent.on(b,"click",function(e){L.DomEvent.stopPropagation(e);home()});return b}});new HC({position:"topleft"}).addTo(map);
 if(L.Browser.mobile){var LK=L.Control.extend({onAdd:function(){var b=L.DomUtil.create("button","homebtn");b.type="button";b.textContent="🔒";b.title="تحريك الخريطة بإصبع واحد";L.DomEvent.on(b,"click",function(e){L.DomEvent.stopPropagation(e);if(map.dragging.enabled()){map.dragging.disable();b.textContent="🔒"}else{map.dragging.enable();b.textContent="🔓"}});return b}});new LK({position:"topleft"}).addTo(map)}
 setTimeout(function(){map.invalidateSize();home()},300);
 $("zb").onchange=function(){$("zb").checked?map.addLayer(pg):map.removeLayer(pg)};
 function pop(r){var d=document.createElement("div");d.dir="rtl";d.style.maxWidth="220px";
  [r.t+(r.c?" – "+r.c:""),"الحي: "+r.h,"الراصد: "+r.name,fmt(r.time),r.note||""].forEach(function(x,i){var p=document.createElement(i?"div":"b");p.textContent=x;d.appendChild(p)});
  if(r.photo){var im=document.createElement("img");im.src=r.photo;im.style.cssText="width:100%;margin-top:6px;border-radius:6px";d.appendChild(im)}
  var a=document.createElement("a");a.textContent="فتح للتنقل في خرائط جوجل";a.target="_blank";a.rel="noopener";a.href="https://www.google.com/maps?q="+r.lat+","+r.lng;a.style.display="block";d.appendChild(a);var dl=document.createElement("button");dl.textContent="حذف هذا الرصد";dl.style.cssText="margin-top:10px;width:100%;padding:9px;border:0;border-radius:10px;background:#d32f2f;color:#fff;font:inherit;font-weight:700;cursor:pointer";dl.onclick=function(){if(!confirm("حذف هذا الرصد نهائياً؟"))return;dl.disabled=true;db.collection("reports").doc(r.id).delete().then(function(){map.closePopup()}).catch(function(e){dl.disabled=false;alert("تعذر الحذف ("+(e&&e.code||e)+")")})};d.appendChild(dl);return d}
 function render(){
  R.forEach(function(r){NM[r.zone]=r.name});
  var base=R.filter(function(r){return !F.o||String(r.zone)===F.o}),l=base.filter(function(r){return !F.t||r.t===F.t}).sort(function(a,b){return b.time-a.time});
  $("stt").innerHTML=[["","📋","كل البلاغات",base.length]].concat(TYPES.map(function(t){return[t,ICO[t],t,base.filter(function(r){return r.t===t}).length]})).map(function(x){return '<div data-t="'+x[0]+'" class="'+(F.t===x[0]?"on":"")+'"><i>'+x[1]+'</i><b>'+x[3]+'</b>'+x[2]+'</div>'}).join("");
  [].forEach.call($("stt").children,function(d){d.onclick=function(){F.t=d.getAttribute("data-t");render()}});
  $("fo").innerHTML='<button type="button" class="chip'+(F.o===""?" on":"")+'" data-v="">الكل</button>'+Object.keys(ZC).map(function(z){return '<button type="button" class="chip'+(F.o===z?" on":"")+'" data-v="'+z+'" style="--c:'+ZC[z]+'"><i style="background:'+ZC[z]+'"></i>'+esc(NM[z]||(z==="all"?"أمل":"المراقب "+z))+'</button>'}).join("");
  [].forEach.call($("fo").children,function(b){b.onclick=function(){F.o=b.getAttribute("data-v");render()}});
  ms.clearLayers();
  l.forEach(function(r){r.m=L.circleMarker([r.lat,r.lng],{radius:9,fillColor:ZC[r.zone]||(COL[r.t]||"#6b7685"),fillOpacity:1,color:"#fff",weight:2}).bindPopup(function(){return pop(r)}).addTo(ms)});
  $("ls").innerHTML=l.length?l.map(function(r){return rowH(r).replace(/<\/div>$/,'<button data-del="'+esc(r.id)+'" style="align-self:flex-start;margin-top:4px;padding:3px 14px;border:0;border-radius:99px;background:#d32f2f;color:#fff;font-size:12px">حذف</button></div>')}).join(""):'<p class="note">لا توجد بلاغات.</p>';
  [].forEach.call($("ls").querySelectorAll("[data-del]"),function(bt){bt.onclick=function(ev){ev.stopPropagation();if(!confirm("حذف هذا الرصد نهائياً؟"))return;db.collection("reports").doc(bt.getAttribute("data-del")).delete().catch(function(e){alert("تعذر الحذف ("+(e&&e.code||e)+")")})}});
  [].forEach.call($("ls").querySelectorAll("[data-id]"),function(e){e.onclick=function(){var r=l.filter(function(x){return x.id===e.getAttribute("data-id")})[0];map.setView([r.lat,r.lng],16);r.m.openPopup();$("map").scrollIntoView({behavior:"smooth",block:"center"})}})}
 unsub=db.collection("reports").orderBy("time","desc").limit(100).onSnapshot(function(s){R=s.docs.map(function(d){return Object.assign({id:d.id},d.data())});render()});
 db.collection("users").get().then(function(q){q.forEach(function(d){var u=d.data();if(u.role==="observer"&&u.name&&u.zone!=null)NM[u.zone]=u.name});render()}).catch(function(){});
 render();var un0=unsub;unsub=function(){un0();map.remove()}}
/* ---------- التقرير اليومي ---------- */
function reportsPage(){
 var d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());var td=d.toISOString().slice(0,10),L2=[],ALL=[],F="";
 $("app").innerHTML='<div class="card noprint"><b>التقرير اليومي</b><div class="chips" id="qr"><button type="button" class="chip" data-a="0" data-b="0">اليوم</button><button type="button" class="chip" data-a="1" data-b="1">أمس</button><button type="button" class="chip" data-a="6" data-b="0">آخر 7 أيام</button></div><label>من تاريخ</label><input type="date" id="d1" value="'+td+'"><label>إلى تاريخ</label><input type="date" id="d2" value="'+td+'"><br><br><button class="pr" id="ld">عرض البلاغات</button><p class="note" id="m"></p></div><div id="rout"></div>';
 function nm(r){var t=new Date(r.time),p=function(n){return("0"+n).slice(-2)};return(t.getFullYear()+"-"+p(t.getMonth()+1)+"-"+p(t.getDate())+"_"+p(t.getHours())+p(t.getMinutes())+"_"+r.name+"_"+(r.c||r.t)+"_"+r.h).replace(/[\\\/:*?"<>|\s]+/g,"-")}
 function dl(blob,fn){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},800)}
 function ft(){return F?" – "+F:""}
 function fs(){return F?F+"-":""}
 function cs(){return F?F+" "+L2.length:TYPES.map(function(t){return t+" "+L2.filter(function(r){return r.t===t}).length}).join(" • ")}
 function csv(){var ps=L2.filter(function(r){return r.photo}),q=function(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"'};
  var rows=[["التاريخ والوقت","الراصد","النوع","الحي","ملاحظات","خط العرض","خط الطول","رابط الموقع","اسم ملف الصورة"]].concat(L2.map(function(r){return[fmt(r.time),r.name,r.t+(r.c?" - "+r.c:""),r.h,r.note,r.lat,r.lng,"https://www.google.com/maps?q="+r.lat+","+r.lng,r.photo?nm(r)+"_"+(ps.indexOf(r)+1)+".jpg":""]}));
  dl(new Blob(["\ufeff"+rows.map(function(x){return x.map(q).join(",")}).join("\r\n")],{type:"text/csv;charset=utf-8"}),"تقرير-"+fs()+"الرصد-"+$("d1").value+".csv")}
 function zip(){var ps=L2.filter(function(r){return r.photo});if(!ps.length){$("m").textContent="لا توجد صور في هذه الفترة";return}
  if(!window.JSZip){$("m").textContent="تعذر تحميل أداة الضغط";return}
  var z=new JSZip();ps.forEach(function(r,i){z.file(nm(r)+"_"+(i+1)+".jpg",r.photo.split(",")[1],{base64:true})});
  z.generateAsync({type:"blob"}).then(function(b){dl(b,"صور-"+fs()+"الرصد-"+$("d1").value+".zip")})}
 function pdf(){
  var bt=$("bp"),m=$("m");
  var st=window.navigator.standalone||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);
  if(!st){[].forEach.call($("rout").querySelectorAll("img[loading]"),function(i){i.removeAttribute("loading")});window.print();return}
  /* iOS (تطبيق مثبّت): window.print() لا يعمل، فنرسم التقرير بأنفسنا على canvas (يحافظ على العربية) ونحوّله PDF */
  function li(src){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})}
  function build(){
   var J=window.jspdf.jsPDF,doc=new J({unit:"mm",format:"a4"}),W=1240,H=1754,M=70,K=210/W,FF='"IBM Plex Sans Arabic",system-ui,-apple-system,sans-serif';
   var cv=document.createElement("canvas");cv.width=W;cv.height=H;var x=cv.getContext("2d"),y=0,pn=0,lk=[];
   function commit(){if(pn>1)doc.addPage();doc.addImage(cv.toDataURL("image/jpeg",.85),"JPEG",0,0,210,297);lk.forEach(function(l){doc.link(l.x,l.y,l.w,l.h,{url:l.u})});lk=[]}
   function np(){if(pn)commit();pn++;x.setTransform(1,0,0,1,0,0);x.fillStyle="#fff";x.fillRect(0,0,W,H);y=M}
   function wrap(t,w,f){x.font=f;var ws=String(t).split(/\s+/),o=[],c="";ws.forEach(function(q){var n=c?c+" "+q:q;if(c&&x.measureText(n).width>w){o.push(c);c=q}else c=n});if(c)o.push(c);return o}
   x.direction="rtl";x.textAlign="right";x.textBaseline="alphabetic";
   var R=W-M;
   return Promise.all([li("logo.jpg")].concat(L2.map(function(r){return r.photo?li(r.photo):null}))).then(function(im){
    np();var lg=im[0],hx=R;
    if(lg){var lh=110,lw=lg.width*lh/lg.height;x.drawImage(lg,R-lw,y,lw,lh);hx=R-lw-30}
    x.fillStyle="#12385f";x.font="bold 44px "+FF;x.fillText("تقرير الرصد الميداني"+ft(),hx,y+48);
    var cn=cs();
    x.fillStyle="#4a5766";var hl=wrap("الفترة: "+$("d1").value+" إلى "+$("d2").value+" • الإجمالي "+L2.length+" ("+cn+")",hx-M,"26px "+FF),hy=y+92;
    hl.forEach(function(t){x.fillText(t,hx,hy);hy+=36});y=Math.max(y+lh+30,hy+20);
    L2.forEach(function(r,i){
     var img=im[i+1+0],iw=img?440:0,ih=img?330:0,rt=R-24-(iw?iw+30:0),tw=rt-M-24,rows=[];
     rows.push({t:"#"+(i+1)+"  "+r.t+(r.c?" – "+r.c:""),f:"bold 30px "+FF,c:"#0e1b2b",dot:COL[r.t]||"#6b7685"});
     [["الحي: "+(r.h||"")],["الراصد: "+(r.name||"")],["الوقت: "+fmt(r.time)],["الإحداثيات: "+Number(r.lat).toFixed(5)+", "+Number(r.lng).toFixed(5)+(r.acc?" (دقة "+r.acc+" م)":"")]].forEach(function(a){wrap(a[0],tw,"26px "+FF).forEach(function(t){rows.push({t:t,f:"26px "+FF,c:"#0e1b2b"})})});
     if(r.inZone===false)rows.push({t:"⚠ الموقع خارج نطاق المراقب",f:"26px "+FF,c:"#b42318"});
     if(r.note)wrap("الملاحظات: "+r.note,tw,"26px "+FF).forEach(function(t){rows.push({t:t,f:"26px "+FF,c:"#0e1b2b"})});
     rows.push({t:"الموقع على الخريطة",f:"bold 26px "+FF,c:"#12385f",u:"https://www.google.com/maps?q="+r.lat+","+r.lng});
     var th=rows.length*42,ch=Math.max(th,ih)+48;
     if(y+ch>H-M)np();
     x.strokeStyle="#d5dce4";x.lineWidth=2;x.strokeRect(M,y,W-2*M,ch);
     if(img){var dx=R-24-iw,dy=y+24,s=Math.max(iw/img.width,ih/img.height),sw=iw/s,sh=ih/s;x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,dx,dy,iw,ih)}
     var ty=y+24+30;
     rows.forEach(function(w){x.font=w.f;x.fillStyle=w.c;var tx=rt;
      if(w.dot){x.fillStyle=w.dot;x.beginPath();x.arc(rt-10,ty-10,10,0,7);x.fill();x.fillStyle=w.c;tx=rt-30}
      x.fillText(w.t,tx,ty);
      if(w.u){var mw=x.measureText(w.t).width;x.fillRect(tx-mw,ty+6,mw,2);lk.push({x:(tx-mw)*K,y:(ty-28)*K,w:mw*K,h:40*K,u:w.u})}
      ty+=42});
     y+=ch+16});
    commit();return doc.output("blob")})}
  function run(){m.textContent="جاري تجهيز الـ PDF…";bt.disabled=true;
   var fp=document.fonts&&document.fonts.load?document.fonts.load('bold 26px "IBM Plex Sans Arabic"','تقرير').catch(function(){}):Promise.resolve();
   fp.then(build).then(function(bl){bt.disabled=false;m.textContent="";var fn="تقرير-"+fs()+"الرصد-"+$("d1").value+".pdf",f=new File([bl],fn,{type:"application/pdf"});
    if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(function(){});else dl(bl,fn)
   }).catch(function(e){bt.disabled=false;m.textContent="تعذر إنشاء PDF ("+(e&&e.message||e)+")"})}
  if(window.jspdf){run();return}
  m.textContent="جاري تحميل أداة PDF…";
  var sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  sc.onload=run;sc.onerror=function(){m.textContent="تعذر تحميل أداة PDF (تحقق من الاتصال)"};document.head.appendChild(sc)}
 function show(){var cn=cs();
  $("rout").innerHTML='<div class="rh"><img src="logo.jpg" alt=""><div><h2>تقرير الرصد الميداني'+esc(ft())+'</h2><p>الفترة: '+esc($("d1").value)+' إلى '+esc($("d2").value)+' • الإجمالي '+L2.length+' ('+cn+')</p></div></div><div class="chips noprint" id="tf">'+[["","الكل",ALL.length]].concat(TYPES.map(function(t){return[t,t,ALL.filter(function(r){return r.t===t}).length]})).map(function(x){return '<button type="button" class="chip'+(F===x[0]?' on':'')+'" data-f="'+x[0]+'">'+x[1]+' ('+x[2]+')</button>'}).join("")+'</div><div class="chips noprint"><button class="chip on" id="bp">📄 حفظ كـ PDF</button><button class="chip on" id="bc">📊 جدول Excel</button><button class="chip on" id="bz">🖼 تنزيل الصور</button></div><p class="note noprint">زر PDF يفتح نافذة الطباعة: اختر منها "حفظ كـ PDF". الصور الكاملة وكل التفاصيل داخل الـ PDF.</p>'+
  L2.map(function(r,i){return '<div class="card rp"><div class="rpi">'+(r.photo?'<img loading="lazy" src="'+r.photo+'" alt="">':'<div class="nop">لا توجد صورة</div>')+'<div class="rpd"><div><b>#'+(i+1)+'</b> <span class="tag" style="background:'+(COL[r.t]||"#6b7685")+'">'+esc(r.t)+'</span> '+(r.c?'<b>'+esc(r.c)+'</b>':'')+'</div><div>الحي: '+esc(r.h)+'</div><div>الراصد: '+esc(r.name)+'</div><div>الوقت: '+fmt(r.time)+'</div><div>الإحداثيات: '+Number(r.lat).toFixed(5)+', '+Number(r.lng).toFixed(5)+(r.acc?' (دقة '+esc(r.acc)+' م)':'')+'</div>'+(r.inZone===false?'<div>⚠ الموقع خارج نطاق المراقب</div>':'')+(r.note?'<div>الملاحظات: '+esc(r.note)+'</div>':'')+'<a href="https://www.google.com/maps?q='+r.lat+','+r.lng+'" target="_blank" rel="noopener">الموقع على الخريطة</a></div></div></div>'}).join("");
  $("bp").onclick=pdf;$("bc").onclick=csv;$("bz").onclick=zip;
  [].forEach.call($("tf").children,function(b){b.onclick=function(){F=b.getAttribute("data-f");L2=F?ALL.filter(function(r){return r.t===F}):ALL;show()}})}
 $("ld").onclick=function(){var a=new Date($("d1").value+"T00:00:00").getTime(),b=new Date($("d2").value+"T23:59:59").getTime();$("m").textContent="جاري التحميل…";
  db.collection("reports").where("time",">=",a).where("time","<=",b).get().then(function(s){ALL=s.docs.map(function(x){return Object.assign({id:x.id},x.data())}).sort(function(p,q){return q.time-p.time});ALL.forEach(function(r){if(r.lat!=null&&r.lng!=null)r.inZone=inZone(r.zone,+r.lat,+r.lng)});F="";L2=ALL;$("m").textContent=L2.length?"":"لا توجد بلاغات في هذه الفترة";show()}).catch(function(e){$("m").textContent="تعذر التحميل ("+(e&&e.code||e)+")"})};
 function ds(n){var x=new Date();x.setDate(x.getDate()-n);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)}
 [].forEach.call($("qr").children,function(b){b.onclick=function(){$("d1").value=ds(+b.getAttribute("data-a"));$("d2").value=ds(+b.getAttribute("data-b"));$("ld").onclick()}});
 $("ld").onclick()}
var dip=null;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dip=e;$("inst").hidden=false});
$("inst").onclick=function(){if(dip){dip.prompt();dip=null;$("inst").hidden=true}};
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
