// Shekel Buddy: US price + sales tax, shown in dollars and shekels.
{
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const Camera = NATIVE ? CAP.registerPlugin('Camera') : null;
const Speech = NATIVE ? CAP.registerPlugin('SpeechRecognition') : null;

const T={
he:{title:"כמה זה בשקלים?",sub:"מחיר + מס אמריקאי = סה״כ בשקלים",youpay:"סה״כ לתשלום בשקלים",price:"מחיר על התווית",tax:"מס מכירה",fee:"עמלת כרטיס",totalusd:"סה״כ בקופה",taxils:"המס בשקלים",scan:"סריקה",talk:"דיבור",add:"לסל",settings:"הגדרות",state:"מדינה",taxpct:"מס %",cardfee:"עמלת כרטיס אשראי",fx:"שער $1 = ₪",refresh:"רענון",note:"אחוזי המס הם ממוצע של מס מדינה + מקומי, ומשתנים מעיר לעיר — אפשר לשנות לפי הקבלה.",basket:"הסל שלי",empty:"עוד לא הוספת כלום. הקלידי מחיר ולחצי ״לסל״.",baskettot:"סה״כ בסל",clearall:"לרוקן את הסל",item:"פריט",reading:"קוראת את התווית…",loadingOcr:"מכינה את הסורק (רק בפעם הראשונה)…",nofound:"לא מצאתי מחיר בתמונה, נסי שוב מקרוב או הקלידי",pick:"מצאתי כמה מחירים — לחצי על הנכון:",listening:"מקשיבה… תגידי מחיר",heard:"שמעתי: ",nomic:"אין אפשרות דיבור בטלפון הזה — אפשר להקליד",nomicperm:"צריך לאשר מיקרופון בהגדרות הטלפון",nocam:"אין גישה למצלמה — אשרי בהגדרות הטלפון",added:"נוסף לסל!",none:"בלי",other:"אחר",fxBoi:"שער יציג, בנק ישראל",fxEcb:"הבנק האירופי המרכזי",fxEr:"שער שוק",fxManual:"שער שהזנת ידנית",fxOld:"אין אינטרנט — שער שמור",fxNone:"אין אינטרנט — שער משוער",updated:"עודכן",live:"שער חי",fxLoading:"מביאה שער עדכני…"},
en:{title:"How much in shekels?",sub:"Price + US tax = total in ₪",youpay:"You'll really pay (in shekels)",price:"Tag price",tax:"Sales tax",fee:"Card fee",totalusd:"Total at the till",taxils:"Tax in shekels",scan:"Scan",talk:"Talk",add:"Add",settings:"Settings",state:"State",taxpct:"Tax %",cardfee:"Credit card fee",fx:"$1 = ₪",refresh:"Refresh",note:"Tax % is the average state + local rate and changes city to city — edit it to match your receipt.",basket:"My basket",empty:"Nothing here yet. Type a price and tap “Add”.",baskettot:"Basket total",clearall:"Empty basket",item:"Item",reading:"Reading the tag…",loadingOcr:"Getting the scanner ready (first time only)…",nofound:"Couldn't find a price — try closer, or type it",pick:"Found a few prices — tap the right one:",listening:"Listening… say a price",heard:"Heard: ",nomic:"Talking isn't available on this phone — type the price",nomicperm:"Allow the microphone in your phone's settings",nocam:"No camera access — allow it in your phone's settings",added:"Added to basket!",none:"None",other:"Other",fxBoi:"Bank of Israel official rate",fxEcb:"European Central Bank",fxEr:"market rate",fxManual:"your own rate",fxOld:"offline — saved rate",fxNone:"offline — estimated rate",updated:"updated",live:"Live rate",fxLoading:"Getting today's rate…"}};

// Average combined state + local sales tax (approx.; edit to match the receipt)
const S=[["AL","Alabama",9.29],["AK","Alaska",1.82],["AZ","Arizona",8.52],["AR","Arkansas",9.46],["CA","California",8.85],["CO","Colorado",7.81],["CT","Connecticut",6.35],["DE","Delaware",0],["DC","Washington DC",6],["FL","Florida",7.0],["GA","Georgia",7.38],["HI","Hawaii",4.5],["ID","Idaho",6.03],["IL","Illinois",8.86],["IN","Indiana",7],["IA","Iowa",6.94],["KS","Kansas",8.65],["KY","Kentucky",6],["LA","Louisiana",10.11],["ME","Maine",5.5],["MD","Maryland",6],["MA","Massachusetts",6.25],["MI","Michigan",6],["MN","Minnesota",8.04],["MS","Mississippi",7.06],["MO","Missouri",8.39],["MT","Montana",0],["NE","Nebraska",6.97],["NV","Nevada",8.24],["NH","New Hampshire",0],["NJ","New Jersey",6.6],["NM","New Mexico",7.62],["NY","New York",8.53],["NYC","New York City",8.875],["NC","North Carolina",7],["ND","North Dakota",7.04],["OH","Ohio",7.24],["OK","Oklahoma",8.98],["OR","Oregon",0],["PA","Pennsylvania",6.34],["RI","Rhode Island",7],["SC","South Carolina",7.49],["SD","South Dakota",6.11],["TN","Tennessee",9.56],["TX","Texas",8.2],["UT","Utah",7.25],["VT","Vermont",6.36],["VA","Virginia",5.77],["WA","Washington",9.38],["WV","West Virginia",6.59],["WI","Wisconsin",5.7],["WY","Wyoming",5.44]];
const FEES=[0,1.5,2.5,3];
const FALLBACK_FX=3.269; // Bank of Israel, 8 Dec 2026 — only used before the first successful update
const $=id=>document.getElementById(id);
const K="shekelbuddy.v2";
let st={lang:"he",state:"FL",rate:7,fee:0,price:"",basket:[],fx:null,fxSrc:"",fxUpd:"",fxAt:0,fxManual:null};
try{Object.assign(st,JSON.parse(localStorage.getItem(K)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
const n=v=>{const x=parseFloat(String(v).replace(/[^0-9.]/g,""));return isFinite(x)?x:0};
const grp=s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,",");
const usd=v=>"$"+grp(v.toFixed(2));
const ils=v=>"₪"+grp(v.toFixed(2));
const t=k=>T[st.lang][k];
const fx=()=>st.fxManual||st.fx||FALLBACK_FX;
function calc(p){const tax=p*st.rate/100,fee=(p+tax)*st.fee/100,tot=p+tax+fee;return{tax,fee,tot,ils:tot*fx()}}
let fxState="idle";

function lang(){
  const he=st.lang==="he";document.documentElement.lang=st.lang;document.documentElement.dir=he?"rtl":"ltr";
  $("lhe").setAttribute("aria-pressed",he);$("len").setAttribute("aria-pressed",!he);
  document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));
  $("state").innerHTML=S.map(([c,nm,r])=>`<option value="${c}">${nm} · ${r}%</option>`).join("")+`<option value="__">${t("other")}</option>`;
  $("state").value=S.some(s=>s[0]===st.state)?st.state:"__";
  $("fees").innerHTML=FEES.map(f=>`<button type="button" data-f="${f}" aria-pressed="${f===st.fee}">${f?f+"%":t("none")}</button>`).join("");
  render();
}
function fxText(){
  const d=$("fxDot");d.className="dot";
  if(st.fxManual){$("fxInfo").textContent=t("fxManual");return}
  if(fxState==="loading"&&!st.fx){$("fxInfo").textContent=t("fxLoading");return}
  if(!st.fx){$("fxInfo").textContent=t("fxNone");d.classList.add("old");return}
  const src={boi:t("fxBoi"),ecb:t("fxEcb"),er:t("fxEr")}[st.fxSrc]||"";
  const when=st.fxUpd?new Date(st.fxUpd).toLocaleString(st.lang==="he"?"he-IL":"en-US",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"";
  const fresh=Date.now()-st.fxAt<36e5*6&&fxState!=="failed";
  d.classList.add(fresh?"live":"old");
  $("fxInfo").textContent=(fresh?"":t("fxOld")+" · ")+src+(when?" · "+t("updated")+" "+when:"");
}
function render(){
  const p=n(st.price),c=calc(p);
  $("rPrice").textContent=usd(p);$("rTax").textContent=usd(c.tax);$("rRate").textContent=+(+st.rate).toFixed(3)+"%";
  $("feeRow").hidden=!st.fee;$("rFee").textContent=usd(c.fee);
  $("rTot").textContent=usd(c.tot);$("rTaxIls").textContent=ils(c.tax*fx());
  const b=$("bigIls");b.textContent=ils(c.ils);b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");setTimeout(()=>b.classList.remove("pop"),200);
  if(document.activeElement!==$("rate"))$("rate").value=st.rate;
  if(document.activeElement!==$("fx"))$("fx").value=(+fx()).toFixed(3);
  if(document.activeElement!==$("price"))$("price").value=st.price;
  fxText();
  const L=$("list");L.innerHTML="";let su=0;
  st.basket.forEach((it,i)=>{const cc=calc(it.p);su+=cc.tot;
    const li=document.createElement("li");
    const a=document.createElement("span");a.className="n";a.textContent=t("item")+" "+(i+1)+" · "+usd(it.p);
    const b2=document.createElement("b");b2.className="num";b2.textContent=ils(cc.ils);
    const x=document.createElement("button");x.className="x";x.type="button";x.textContent="×";x.setAttribute("aria-label","Remove");x.onclick=()=>{st.basket.splice(i,1);save();render()};
    li.append(a,b2,x);L.append(li)});
  $("empty").hidden=st.basket.length>0;$("sumBox").hidden=!st.basket.length;
  $("bUsd").textContent=usd(su);$("bIls").textContent=ils(su*fx());
}
const say=m=>{$("msg").textContent=m||""};
function showChips(list){
  const c=$("chips");c.innerHTML="";
  list.forEach((v,i)=>{const b=document.createElement("button");b.type="button";b.className="num";b.textContent=usd(v);b.setAttribute("aria-pressed",i===0);
    b.onclick=()=>{setPrice(v);c.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b))};c.append(b)});
}
function setPrice(v){st.price=(+v).toFixed(2);save();render()}

// ---------- Live exchange rate ----------
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
const getJson=u=>withTimeout(fetch(u,{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}),8000);
const SOURCES=[
  async()=>{const j=await getJson("https://boi.org.il/PublicApi/GetExchangeRate?key=USD");return{v:j.currentExchangeRate/(j.unit||1),src:"boi",upd:j.lastUpdate}},
  async()=>{const j=await getJson("https://api.frankfurter.dev/v1/latest?base=USD&symbols=ILS");return{v:j.rates.ILS,src:"ecb",upd:j.date+"T16:00:00+01:00"}},
  async()=>{const j=await getJson("https://open.er-api.com/v6/latest/USD");return{v:j.rates.ILS,src:"er",upd:j.time_last_update_unix*1000}},
];
async function updateRate(force){
  if(!force&&Date.now()-st.fxAt<30*60e3)return;
  fxState="loading";fxText();
  for(const s of SOURCES){
    try{const r=await s();if(r.v>1&&r.v<10){st.fx=+r.v;st.fxSrc=r.src;st.fxUpd=r.upd;st.fxAt=Date.now();fxState="ok";save();render();return}}catch(e){}
  }
  fxState="failed";render();
}

// ---------- Events ----------
$("lhe").onclick=()=>{st.lang="he";save();lang()};$("len").onclick=()=>{st.lang="en";save();lang()};
$("price").oninput=e=>{st.price=e.target.value.replace(/[^0-9.]/g,"");$("chips").innerHTML="";save();render()};
$("clr").onclick=()=>{st.price="";$("chips").innerHTML="";say("");save();render();$("price").focus()};
$("state").onchange=e=>{st.state=e.target.value;const s=S.find(x=>x[0]===st.state);if(s)st.rate=s[2];save();render();if(!s)$("rate").focus()};
$("rate").oninput=e=>{st.rate=n(e.target.value);st.state="__";$("state").value="__";save();render()};
$("fx").oninput=e=>{const v=n(e.target.value);if(v>1&&v<10){st.fxManual=v;save();render()}};
$("fxRefresh").onclick=()=>{st.fxManual=null;save();render();updateRate(true)};
$("fees").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.fee=+b.dataset.f;save();lang()};
$("add").onclick=()=>{const p=n(st.price);if(!p){$("price").focus();return}st.basket.push({p});st.price="";$("chips").innerHTML="";save();render();say(t("added"))};
$("clearAll").onclick=()=>{st.basket=[];save();render()};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)updateRate(false)});

// ---------- Scan a price tag (on the phone, offline) ----------
function extractPrices(text){
  const found=new Map();
  const add=(v,score)=>{v=Math.round(v*100)/100;if(!(v>0&&v<100000))return;if(!found.has(v)||found.get(v)<score)found.set(v,score)};
  for(let line of text.split(/\n/)){
    line=line.replace(/(?<=\d)[Oo]|[Oo](?=\d)/g,"0").replace(/(?<=\d)[lI|]|[lI|](?=\d)/g,"1").replace(/(?<=\d),(?=\d{2}(?!\d))/g,".");
    let bonus=0;
    if(/sale|now|only|special|price|you pay|each/i.test(line))bonus+=2;
    if(/reg\b|regular|was|save|compare|orig/i.test(line))bonus-=2;
    if(/per\s|\/\s?(oz|lb|ct|ea|fl|ml|g)\b|unit|¢/i.test(line))bonus-=3;
    let m;
    const multi=/(\d{1,2})\s?(?:\/|for)\s?\$\s?(\d{1,4}(?:\.\d{2})?)/gi;
    while((m=multi.exec(line)))add(+m[2]/+m[1],5+bonus);
    const dec=/(\$)?\s?(\d{1,5})\.(\d{2})(?!\d)/g;
    while((m=dec.exec(line)))add(+(m[2]+"."+m[3]),3+(m[1]?3:0)+bonus);
    const whole=/\$\s?(\d{1,5})(?![\d.])/g;
    while((m=whole.exec(line)))add(+m[1],3+bonus);
    const sup=/(\$)?\s?\b(\d{1,3})\s(\d{2})\b(?![\d.])/g;
    while((m=sup.exec(line)))add(+(m[2]+"."+m[3]),1+(m[1]?4:0)+bonus);
  }
  return[...found].sort((a,b)=>b[1]-a[1]||b[0]-a[0]).slice(0,5).map(x=>x[0]);
}
let ocrWorker=null;
async function getOcr(){
  if(ocrWorker)return ocrWorker;
  if(!window.Tesseract)throw new Error("ocr-missing");
  say(t("loadingOcr"));
  ocrWorker=await Tesseract.createWorker("eng",1,{workerPath:"lib/ocr/worker.min.js",corePath:"lib/ocr",langPath:"lib/ocr/lang",gzip:true,workerBlobURL:false});
  await ocrWorker.setParameters({tessedit_char_whitelist:"0123456789$.,/¢ abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"});
  return ocrWorker;
}
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src})}
function prep(img){
  const sc=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
  const cv=document.createElement("canvas");cv.width=Math.round(img.naturalWidth*sc);cv.height=Math.round(img.naturalHeight*sc);
  const c=cv.getContext("2d");c.drawImage(img,0,0,cv.width,cv.height);
  const d=c.getImageData(0,0,cv.width,cv.height),p=d.data;let lo=255,hi=0;
  for(let i=0;i<p.length;i+=4){const g=.299*p[i]+.587*p[i+1]+.114*p[i+2];p[i]=g;if(g<lo)lo=g;if(g>hi)hi=g}
  const k=255/Math.max(1,hi-lo);
  for(let i=0;i<p.length;i+=4){const g=(p[i]-lo)*k;p[i]=p[i+1]=p[i+2]=g}
  c.putImageData(d,0,0);return cv;
}
async function readTag(src){
  const btn=$("scan");btn.classList.add("on");$("chips").innerHTML="";
  try{
    const w=await getOcr();say(t("reading"));
    const img=await loadImg(src);
    const {data}=await w.recognize(prep(img));
    const list=extractPrices(data.text||"");
    if(!list.length){say(t("nofound"));return}
    setPrice(list[0]);
    if(list.length>1){say(t("pick"));showChips(list)}else say("");
  }catch(e){console.error(e);say(t("nofound"))}
  finally{btn.classList.remove("on")}
}
window.__extractPrices=extractPrices;window.__readTag=readTag;
$("scan").onclick=async()=>{
  if(!NATIVE){$("file").click();return}
  try{
    const ph=await Camera.getPhoto({resultType:"dataUrl",source:"PROMPT",quality:85,width:1800,correctOrientation:true,
      promptLabelHeader:st.lang==="he"?"תווית מחיר":"Price tag",promptLabelPhoto:st.lang==="he"?"מהגלריה":"From photos",promptLabelPicture:st.lang==="he"?"לצלם":"Take photo",promptLabelCancel:st.lang==="he"?"ביטול":"Cancel"});
    if(ph&&ph.dataUrl)readTag(ph.dataUrl);
  }catch(e){const m=String(e&&e.message||e);if(/denied|permission/i.test(m))say(t("nocam"))}
};
$("file").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f){const u=URL.createObjectURL(f);readTag(u).finally(()=>setTimeout(()=>URL.revokeObjectURL(u),5000))}};

// ---------- Say a price ----------
const W={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
function wordGroups(s){
  const g=[];let cur=null,last=null;
  for(const w of s.toLowerCase().replace(/[^a-z\s-]/g," ").split(/[\s-]+/)){
    if(w==="hundred"){cur=(cur??1)*100;last="h";continue}
    if(w==="thousand"){cur=(cur??1)*1000;last="k";continue}
    if(!(w in W)){if(w&&w!=="and"&&cur!=null){g.push(cur);cur=null;last=null}continue}
    const v=W[w],kind=v>=20?"t":v>=10?"teen":"u";
    const newGroup=cur!=null&&(last==="u"||last==="teen"||(kind!=="u"&&last==="t"));
    if(newGroup){g.push(cur);cur=0}
    cur=(cur??0)+v;last=kind;
  }
  if(cur!=null)g.push(cur);return g;
}
function spokenPrices(s){
  const out=[];const c=s.replace(/,/g,"");
  let m=c.match(/\$?\s?(\d+)\.(\d{1,2})/);if(m)out.push(+(m[1]+"."+m[2].padEnd(2,"0")));
  m=c.match(/(\d+)\s*(?:dollars?|bucks|דולר\S*)\s*(?:and\s*|ו)?(\d{1,2})\s*(?:cents?|סנט\S*)?/i);if(m)out.push(+m[1]+ +m[2]/100);
  m=c.match(/^\D*(\d{1,3})\s+(\d{2})\D*$/);if(m)out.push(+m[1]+ +m[2]/100);
  m=c.match(/(\d+)/);if(m&&!out.length){const v=+m[1];out.push(v);if(v>=100&&v<10000&&!/\$|dollar|דולר/i.test(c))out.push(v/100)}
  const parts=s.toLowerCase().split(/dollars?|bucks|point/);
  const a=wordGroups(parts[0]||"");
  if(a.length){const b=parts[1]?wordGroups(parts[1]):[];
    if(b.length&&b[0]<100)out.push(a[0]+b[0]/100);
    else if(a.length>=2&&a[1]<100)out.push(a[0]+a[1]/100);
    else out.push(a[0]);}
  return[...new Set(out.filter(v=>v>0&&v<100000).map(v=>Math.round(v*100)/100))];
}
window.__spokenPrices=spokenPrices;
let listening=false,heard=[],stopTimer=null,hardTimer=null,webRec=null;
function done(){
  if(!listening)return;listening=false;clearTimeout(stopTimer);clearTimeout(hardTimer);$("mic").classList.remove("on");
  if(Speech)Speech.stop().catch(()=>{});
  const all=[];for(const h of heard)for(const v of spokenPrices(h))if(!all.includes(v))all.push(v);
  if(!all.length){say(heard[0]?t("heard")+heard[0]+" — "+t("nofound"):t("nofound"));return}
  setPrice(all[0]);say(t("heard")+heard[0]);if(all.length>1)showChips(all.slice(0,4));
}
function gotWords(list){heard=list.filter(Boolean);if(heard[0])say(t("heard")+heard[0]);clearTimeout(stopTimer);stopTimer=setTimeout(done,1600)}
$("mic").onclick=async()=>{
  if(listening){done();return}
  $("chips").innerHTML="";heard=[];
  const language=st.lang==="he"?"he-IL":"en-US";
  if(Speech){
    try{
      const a=await Speech.available();if(!a.available){say(t("nomic"));return}
      let p=await Speech.checkPermissions();if(p.speechRecognition!=="granted")p=await Speech.requestPermissions();
      if(p.speechRecognition!=="granted"){say(t("nomicperm"));return}
      await Speech.removeAllListeners();
      await Speech.addListener("partialResults",d=>gotWords(d.matches||[]));
      await Speech.addListener("listeningState",d=>{if(d.status==="stopped")setTimeout(done,300)});
      listening=true;$("mic").classList.add("on");say(t("listening"));hardTimer=setTimeout(done,10000);
      Speech.start({language,maxResults:5,partialResults:true,popup:false}).then(r=>{if(r&&r.matches)gotWords(r.matches)}).catch(()=>done());
    }catch(e){listening=false;$("mic").classList.remove("on");say(t("nomic"))}
    return;
  }
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!R){say(t("nomic"));return}
  webRec=new R();webRec.lang=language;webRec.interimResults=true;webRec.maxAlternatives=5;
  webRec.onresult=e=>{const r=e.results[e.results.length-1];gotWords([...r].map(x=>x.transcript))};
  webRec.onerror=()=>done();webRec.onend=()=>setTimeout(done,200);
  listening=true;$("mic").classList.add("on");say(t("listening"));hardTimer=setTimeout(()=>{try{webRec.stop()}catch(e){}done()},10000);
  try{webRec.start()}catch(e){done()}
};

lang();
updateRate(false);
if('serviceWorker' in navigator&&!NATIVE)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
