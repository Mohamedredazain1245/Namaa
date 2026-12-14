firebase.initializeApp(CFG);var auth=firebase.auth(),db=firebase.firestore();
db.enablePersistence({synchronizeTabs:true}).catch(function(){});
var Z={1:["التوفيق","السامر","المنار"],2:["الأجواد","الأجواد الشعبي","المنتزه"],3:["بريمان الشعبي","الريان 1","أم الحمام","العسلاء","التلال"],4:["الريان 5","الكوثر"]};
var CATS={"تعديات":["حفريات","رصيف متهالك","قشط أسفلت","أعمال شركة خدمات","نقطة مكشوفة"],"تسريبات":["صرف صحي","تسريبات الشبكة","طفح صرف صحي"]};
var COL={"تعديات":"#e5484d","تسريبات":"#2b3440"};
var ZC={1:"#1f77b4",2:"#2ca02c",3:"#ff7f0e",4:"#9467bd"};
/* حدود النطاقات من ملف Breiman_Zones_with_boundaries.kmz (تقريبية). كل حلقة = [lat,lng,lat,lng,...] */
function inZone(z,lat,lng){return (ZP[z]||[]).some(function(f){var n=f.length/2,c=false,j=n-1;for(var i=0;i<n;i++){var yi=f[2*i],xi=f[2*i+1],yj=f[2*j],xj=f[2*j+1];if((xi>lng)!=(xj>lng)&&lat<(yj-yi)*(lng-xi)/(xj-xi)+yi)c=!c;j=i}return c})}
var $=function(i){return document.getElementById(i)},me=null,unsub=null,gps=null,flash="";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function opts(a){return a.map(function(x){return "<option>"+esc(x)+"</option>"}).join("")}
function fmt(t){return new Date(t).toLocaleString("ar",{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"})}
function rowH(r){return '<div class="row" data-id="'+esc(r.id)+'"><span class="tag" style="background:'+COL[r.t]+'">'+esc(r.t)+'</span> '+esc(r.c)+' – '+esc(r.h)+'<br><small>'+esc(r.name)+' • '+fmt(r.time)+'</small></div>'}
$("out").onclick=function(){auth.signOut()};
auth.onAuthStateChanged(function(u){if(unsub){unsub();unsub=null}gps=null;me=null;$("out").hidden=!u;
 if(!u)return login();
 db.collection("users").doc(u.uid).get().then(function(d){
  if(!d.exists){flash="حسابك غير مفعل. راجع المدير.";auth.signOut();return}
  me=d.data();me.uid=u.uid;
  if(me.role!==ROLE){flash="هذا الحساب مخصص لـ"+(me.role==="manager"?"لوحة المدير":"صفحة المراقب")+". افتح التطبيق الصحيح.";auth.signOut();return}
  ROLE==="manager"?manager():observer()
 }).catch(function(){flash="تعذر تحميل الحساب";auth.signOut()})});
function login(){$("app").innerHTML='<div class="login"><div class="wordmark"><img src="logo.jpg" alt="شركة نما البلاد"></div><h2>أهلاً بك</h2><p>سجّل دخولك لبدء الرصد</p><div class="card"><label>اسم المستخدم</label><input id="u" autocapitalize="none" autocomplete="username"><label>كلمة السر</label><input id="p" type="password" autocomplete="current-password"><br><br><button class="pr" id="in">دخول</button><p class="note" id="m"></p></div><p class="note">لتثبيت التطبيق على آيفون: زر المشاركة ثم "إضافة إلى الشاشة الرئيسية".</p></div>';
 $("m").textContent=flash;flash="";
 $("in").onclick=function(){var u=$("u").value.trim();if(u.indexOf("@")<0)u+="@nama.app";
  auth.signInWithEmailAndPassword(u,$("p").value).catch(function(){$("m").textContent="اسم المستخدم أو كلمة السر غير صحيحة"})}}
/* ---------- المراقب ---------- */
function shrink(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var k=Math.min(1,800/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.6))};i.onerror=no;i.src=r.result};r.onerror=no;r.readAsDataURL(f)})}
function observer(){
 $("app").innerHTML='<div class="card"><b>'+esc(me.name)+' – رصد جديد</b><label>نوع الرصد</label><select id="t">'+opts(Object.keys(CATS))+'</select><label>التصنيف</label><select id="c"></select><label>الحي</label><select id="h">'+opts(Z[me.zone]||[])+'</select><label>ملاحظات</label><textarea id="n" rows="2"></textarea><label>الصورة</label><input type="file" id="f" accept="image/*" capture="environment"><label>موقع الرصد</label><button id="loc" class="sec">📍 تحديد موقعي</button><p class="note" id="g">اضغط "تحديد موقعي" وأنت في موقع الرصد.</p><br><button class="pr" id="go">إرسال الرصد</button><p class="note" id="m"></p></div><div class="card"><b>بلاغاتي</b><div id="mine"></div></div>';
 var t=$("t");t.onchange=function(){$("c").innerHTML=opts(CATS[t.value])};t.onchange();
 $("loc").onclick=function(){$("g").textContent="جاري تحديد موقعك…";
  navigator.geolocation.getCurrentPosition(function(p){gps={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy)};gps.inz=inZone(me.zone,gps.lat,gps.lng);$("g").textContent="تم تحديد الموقع بدقة "+gps.acc+" متر. "+(gps.inz?"الموقع داخل نطاقك ✓":"تنبيه: الموقع خارج حدود نطاقك، تأكد قبل الإرسال.")},function(){$("g").textContent="تعذر تحديد الموقع. فعّل GPS واسمح للمتصفح."},{enableHighAccuracy:true,timeout:15000})};
 $("go").onclick=function(){if(!gps){$("m").textContent="حدد موقع الرصد أولاً";return}
  $("go").disabled=true;var f=$("f").files[0];
  (f?shrink(f):Promise.resolve("")).then(function(photo){
   var ad=db.collection("reports").add({uid:me.uid,name:me.name,zone:me.zone,t:t.value,c:$("c").value,h:$("h").value,note:$("n").value,time:Date.now(),lat:gps.lat,lng:gps.lng,acc:gps.acc,inZone:gps.inz,photo:photo});return navigator.onLine?ad:null})
  .then(function(){$("m").textContent=navigator.onLine?"تم إرسال الرصد ووصل للمدير":"تم حفظ الرصد على جهازك وسيُرسل تلقائياً عند عودة الإنترنت";$("n").value="";$("f").value="";gps=null;$("g").textContent="للرصد التالي حدد موقعك من جديد."})
  .catch(function(){$("m").textContent="تعذر الإرسال. تحقق من الاتصال."}).then(function(){$("go").disabled=false})};
 unsub=db.collection("reports").where("uid","==",me.uid).onSnapshot(function(s){var l=s.docs.map(function(d){return Object.assign({id:d.id},d.data())}).sort(function(a,b){return b.time-a.time});$("mine").innerHTML=l.length?l.map(rowH).join(""):'<p class="note">لا توجد بلاغات بعد.</p>'})}
/* ---------- المدير ---------- */
function manager(){
 $("app").innerHTML='<div class="stats"><div><i>📋</i><b id="s0">0</b>كل البلاغات</div><div><i>🚧</i><b id="s1" style="color:#d32f2f">0</b>تعديات</div><div><i>💧</i><b id="s2">0</b>تسريبات</div></div><div class="fl"><select id="fo"><option value="">كل المراقبين</option></select><select id="ft"><option value="">كل الأنواع</option>'+opts(Object.keys(CATS))+'</select><label style="display:flex;align-items:center;gap:6px;margin:0"><input type="checkbox" id="zb" checked style="width:auto"> حدود النطاقات</label></div><div class="note" id="zl" style="margin-bottom:6px"></div><div id="map"></div><div class="card" style="margin-top:12px"><b>آخر البلاغات</b><div id="ls"></div></div>';
 var map=L.map("map",{minZoom:10,maxBounds:[[21.15,38.9],[21.95,39.45]],maxBoundsViscosity:1}).setView([21.54,39.17],11),ms=L.layerGroup().addTo(map),pg=L.layerGroup().addTo(map),R=[],fit=true;
 L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© مساهمو OpenStreetMap"}).addTo(map);
 setTimeout(function(){map.invalidateSize()},200);
 var zb=[];Object.keys(ZP).forEach(function(z){ZP[z].forEach(function(f){var p=[];for(var i=0;i<f.length;i+=2)p.push([f[i],f[i+1]]);zb=zb.concat(p);L.polygon(p,{color:ZC[z],weight:2.5,fillColor:ZC[z],fillOpacity:.12,interactive:false}).addTo(pg)})});
 if(zb.length)map.fitBounds(zb);
 $("zl").innerHTML=Object.keys(ZC).map(function(z){return '<span style="margin-inline-end:12px"><b style="color:'+ZC[z]+'">■</b> المراقب '+z+'</span>'}).join("")+'<br>لون النقطة = لون المراقب. اضغط النقطة لمعرفة النوع.';
 $("zb").onchange=function(){$("zb").checked?map.addLayer(pg):map.removeLayer(pg)};
 function pop(r){var d=document.createElement("div");d.dir="rtl";d.style.maxWidth="220px";
  [r.t+" – "+r.c,"الحي: "+r.h,"الراصد: "+r.name,fmt(r.time),r.note||""].forEach(function(x,i){var p=document.createElement(i?"div":"b");p.textContent=x;d.appendChild(p)});
  if(r.photo){var im=document.createElement("img");im.src=r.photo;im.style.cssText="width:100%;margin-top:6px;border-radius:6px";d.appendChild(im)}
  var a=document.createElement("a");a.textContent="فتح للتنقل في خرائط جوجل";a.target="_blank";a.rel="noopener";a.href="https://www.google.com/maps?q="+r.lat+","+r.lng;a.style.display="block";d.appendChild(a);var dl=document.createElement("button");dl.textContent="حذف هذا الرصد";dl.style.cssText="margin-top:10px;width:100%;padding:9px;border:0;border-radius:10px;background:#d32f2f;color:#fff;font:inherit;font-weight:700;cursor:pointer";dl.onclick=function(){if(!confirm("حذف هذا الرصد نهائياً؟"))return;dl.disabled=true;db.collection("reports").doc(r.id).delete().then(function(){map.closePopup()}).catch(function(){dl.disabled=false;alert("تعذر الحذف. تأكد من الاتصال وصلاحية المدير.")})};d.appendChild(dl);return d}
 function render(){var o=$("fo").value,t=$("ft").value;
  var names=[];R.forEach(function(r){if(names.indexOf(r.name)<0)names.push(r.name)});
  if($("fo").options.length!==names.length+1)$("fo").innerHTML='<option value="">كل المراقبين</option>'+names.map(function(n){return '<option'+(n===o?' selected':'')+'>'+esc(n)+'</option>'}).join("");
  var l=R.filter(function(r){return(!o||r.name===o)&&(!t||r.t===t)}).sort(function(a,b){return b.time-a.time});
  ms.clearLayers();var pts=[];
  l.forEach(function(r){var m=L.circleMarker([r.lat,r.lng],{radius:9,fillColor:ZC[r.zone]||COL[r.t],fillOpacity:1,color:"#fff",weight:2}).bindPopup(function(){return pop(r)}).addTo(ms);r.m=m;pts.push([r.lat,r.lng])});
  if(fit&&pts.length){map.fitBounds(pts,{padding:[30,30],maxZoom:17});fit=false}
  var n1=l.filter(function(r){return r.t==="تعديات"}).length;$("s0").textContent=l.length;$("s1").textContent=n1;$("s2").textContent=l.length-n1;
  $("ls").innerHTML=l.length?l.map(function(r){return rowH(r).replace(/<\/div>$/,'<button data-del="'+esc(r.id)+'" style="align-self:flex-start;margin-top:4px;padding:3px 14px;border:0;border-radius:99px;background:#d32f2f;color:#fff;font-size:12px">حذف</button></div>')}).join(""):'<p class="note">لا توجد بلاغات.</p>';
  [].forEach.call($("ls").querySelectorAll("[data-del]"),function(bt){bt.onclick=function(ev){ev.stopPropagation();if(!confirm("حذف هذا الرصد نهائياً؟"))return;db.collection("reports").doc(bt.getAttribute("data-del")).delete().catch(function(){alert("تعذر الحذف. تأكد من الاتصال وصلاحية المدير.")})}});
  [].forEach.call($("ls").querySelectorAll("[data-id]"),function(e){e.onclick=function(){var r=l.filter(function(x){return x.id===e.getAttribute("data-id")})[0];map.setView([r.lat,r.lng],17);r.m.openPopup();$("map").scrollIntoView({behavior:"smooth",block:"center"})}})}
 $("fo").onchange=$("ft").onchange=render;
 unsub=db.collection("reports").onSnapshot(function(s){R=s.docs.map(function(d){return Object.assign({id:d.id},d.data())});render()});
 var un0=unsub;unsub=function(){un0();map.remove()}}

var dip=null;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dip=e;$("inst").hidden=false});
$("inst").onclick=function(){if(dip){dip.prompt();dip=null;$("inst").hidden=true}};
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
