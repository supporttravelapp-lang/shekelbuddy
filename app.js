// Shekel Buddy: US price + sales tax, shown in dollars and shekels.
{
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const Camera = NATIVE ? CAP.registerPlugin('Camera') : null;
const Speech = NATIVE ? CAP.registerPlugin('SpeechRecognition') : null;

const T={
he:{tHome:"מחשבון",tCart:"עגלה",tSettings:"הגדרות",settings:"הגדרות המרה",budNote:"קובעים כמה מותר להוציא בכל סוג, בשקלים. בעגלה רואים כמה נשאר.",budTot:"סה״כ תקציבים",title:"כמה זה בשקלים?",sub:"מחיר + מס אמריקאי = סה״כ בשקלים",youpay:"סה״כ לתשלום בשקלים",price:"מחיר על התווית",tax:"מס מכירה",fee:"עמלת כרטיס",totalusd:"סה״כ בקופה",taxils:"המס בשקלים",scan:"סורק",talk:"דיבור",add:"לעגלה",budgets:"תקציבים",budgetFor:"תקציב",of:"מתוך",over:"חריגה של",left:"נשאר",reading:"קוראת את התווית…",willAdd:"יתווסף כ:",addedTo:"נוסף ל",overWarn:"שימי לב: עברת את התקציב של",change:"שינוי",useloc:"לפי המיקום שלי",state:"מדינה",taxpct:"מס %",cardfee:"עמלת כרטיס אשראי (מגדירים פעם אחת)",fx:"שער $1 = ₪",refresh:"רענון",note:"המס נקבע לפי המיקום שלך (ממוצע מדינה + מקומי) ואפשר לשנות לפי הקבלה.",basket:"העגלה שלי",empty:"העגלה ריקה. סרקי או הקלידי מחיר ולחצי ״לעגלה״ — הפריט יסודר לבד לפי סוג.",baskettot:"סה״כ בעגלה",clearall:"לרוקן את העגלה",item:"פריט",loadingOcr:"מכינה את הסורק…",nofound:"לא מצאתי מחיר, נסי שוב או הקלידי",pick:"מצאתי כמה מחירים — לחצי על הנכון:",listening:"מקשיבה… תגידי מחיר",heard:"שמעתי: ",nomic:"אין אפשרות דיבור בטלפון הזה — אפשר להקליד",nomicperm:"צריך לאשר מיקרופון בהגדרות הטלפון",nocam:"אין גישה למצלמה — אשרי בהגדרות הטלפון",added:"נוסף לעגלה!",none:"בלי",other:"אחר",fxBoi:"שער יציג, בנק ישראל",fxEcb:"הבנק האירופי המרכזי",fxEr:"שער שוק",fxManual:"שער שהזנת ידנית",fxOld:"אין אינטרנט — שער שמור",fxNone:"אין אינטרנט — שער משוער",updated:"עודכן",fxLoading:"מביאה שער עדכני…",scanHint:"כווני את המחיר למסגרת",scanLooking:"מחפשת מחירים…",liveLbl:"סה״כ בשקלים כולל מס",done:"סיום",locating:"מאתרת מיקום…",notUS:"את לא בארה״ב כרגע — בחרי מדינה",locFail:"לא הצלחתי לאתר מיקום — בחרי מדינה",auto:"לפי מיקום",chooseState:"בחרי מדינה"},
en:{tHome:"Calculator",tCart:"Cart",tSettings:"Settings",settings:"Conversion settings",budNote:"Set how much you want to spend on each type, in shekels. The cart shows what’s left.",budTot:"Total budgets",title:"How much in shekels?",sub:"US price + tax, in shekels",youpay:"You'll really pay (in shekels)",price:"Tag price",tax:"Sales tax",fee:"Card fee",totalusd:"Total at the till",taxils:"Tax in shekels",scan:"Scanner",talk:"Talk",add:"Add to cart",budgets:"Budgets",budgetFor:"Budget",of:"of",over:"Over by",left:"left",reading:"Reading the label…",willAdd:"Will add as:",addedTo:"Added to ",overWarn:"Heads up: you're over budget for ",change:"Change",useloc:"Use my location",state:"State",taxpct:"Tax %",cardfee:"Credit card fee (set once)",fx:"$1 = ₪",refresh:"Refresh",note:"Tax is set from your location (average state + local rate) — edit it to match your receipt.",basket:"My cart",empty:"Your cart is empty. Scan or type a price and tap “Add to cart” — items sort themselves by type.",baskettot:"Cart total",clearall:"Empty cart",item:"Item",loadingOcr:"Getting the scanner ready…",nofound:"Couldn't find a price — try again or type it",pick:"Found a few prices — tap the right one:",listening:"Listening… say a price",heard:"Heard: ",nomic:"Talking isn't available on this phone — type the price",nomicperm:"Allow the microphone in your phone's settings",nocam:"No camera access — allow it in your phone's settings",added:"Added to cart!",none:"None",other:"Other",fxBoi:"Bank of Israel official rate",fxEcb:"European Central Bank",fxEr:"market rate",fxManual:"your own rate",fxOld:"offline — saved rate",fxNone:"offline — estimated rate",updated:"updated",fxLoading:"Getting today's rate…",scanHint:"Point the price into the frame",scanLooking:"Looking for prices…",liveLbl:"Total in shekels incl. tax",done:"Done",locating:"Finding your location…",notUS:"You're not in the US right now — pick a state",locFail:"Couldn't find your location — pick a state",auto:"from location",chooseState:"Pick a state"}};

// Average combined state + local sales tax (approx.; edit to match the receipt)
const S=[["AL","Alabama",9.29],["AK","Alaska",1.82],["AZ","Arizona",8.52],["AR","Arkansas",9.46],["CA","California",8.85],["CO","Colorado",7.81],["CT","Connecticut",6.35],["DE","Delaware",0],["DC","Washington DC",6],["FL","Florida",7.0],["GA","Georgia",7.38],["HI","Hawaii",4.5],["ID","Idaho",6.03],["IL","Illinois",8.86],["IN","Indiana",7],["IA","Iowa",6.94],["KS","Kansas",8.65],["KY","Kentucky",6],["LA","Louisiana",10.11],["ME","Maine",5.5],["MD","Maryland",6],["MA","Massachusetts",6.25],["MI","Michigan",6],["MN","Minnesota",8.04],["MS","Mississippi",7.06],["MO","Missouri",8.39],["MT","Montana",0],["NE","Nebraska",6.97],["NV","Nevada",8.24],["NH","New Hampshire",0],["NJ","New Jersey",6.6],["NM","New Mexico",7.62],["NY","New York",8.53],["NYC","New York City",8.875],["NC","North Carolina",7],["ND","North Dakota",7.04],["OH","Ohio",7.24],["OK","Oklahoma",8.98],["OR","Oregon",0],["PA","Pennsylvania",6.34],["RI","Rhode Island",7],["SC","South Carolina",7.49],["SD","South Dakota",6.11],["TN","Tennessee",9.56],["TX","Texas",8.2],["UT","Utah",7.25],["VT","Vermont",6.36],["VA","Virginia",5.77],["WA","Washington",9.38],["WV","West Virginia",6.59],["WI","Wisconsin",5.7],["WY","Wyoming",5.44]];
const FEES=[0,1.5,2.5,3];
const FALLBACK_FX=3.269; // Bank of Israel, 8 Dec 2026 — only used before the first successful update
const $=id=>document.getElementById(id);
const K="shekelbuddy.v2";
let st={lang:"en",langSet:false,state:"FL",rate:7,fee:0,price:"",basket:[],fx:null,fxSrc:"",fxUpd:"",fxAt:0,fxManual:null,autoLoc:true,locAsked:false,locName:"",locAt:0,budgets:{},pending:null};
try{Object.assign(st,JSON.parse(localStorage.getItem(K)||"{}"))}catch(e){}
if(!st.langSet)st.lang="en";
st.budgets=st.budgets||{};st.basket=(st.basket||[]).map((it,i)=>({p:it.p,name:it.name||"",cat:it.cat||"other"}));
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}};
const n=v=>{const x=parseFloat(String(v).replace(/[^0-9.]/g,""));return isFinite(x)?x:0};
const grp=s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,",");
const usd=v=>"$"+grp(v.toFixed(2));
const ils=v=>"₪"+grp(v.toFixed(2));
const t=k=>T[st.lang][k];
const fx=()=>st.fxManual||st.fx||FALLBACK_FX;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function calc(p){const tax=p*st.rate/100,fee=(p+tax)*st.fee/100,tot=p+tax+fee;return{tax,fee,tot,ils:tot*fx()}}
let fxState="idle",locNote="";

function lang(){
  const he=st.lang==="he";document.documentElement.lang=st.lang;document.documentElement.dir=he?"rtl":"ltr";
  $("lhe").setAttribute("aria-pressed",he);$("len").setAttribute("aria-pressed",!he);
  document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));
  $("state").innerHTML=S.map(([c,nm,r])=>`<option value="${c}">${nm} · ${r}%</option>`).join("")+`<option value="__">${t("other")}</option>`;
  $("state").value=S.some(s=>s[0]===st.state)?st.state:"__";
  $("fees").innerHTML=FEES.map(f=>`<button type="button" data-f="${f}" aria-pressed="${f===st.fee}">${f?f+"%":t("none")}</button>`).join("");
  $("scanHint").textContent=t("scanHint");$("liveLbl").textContent=t("liveLbl");
  renderBudgets();render();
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
function summary(){
  const s=S.find(x=>x[0]===st.state);
  $("sumWhere").textContent=locNote||(st.autoLoc&&st.locName?st.locName:(s?s[1]:t("chooseState")));
  $("sumLine").textContent=`${t("tax")} ${+(+st.rate).toFixed(3)}% · $1 = ₪${(+fx()).toFixed(3)} · ${t("fee")}: ${st.fee?st.fee+"%":t("none")}`;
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
  fxText();summary();
  renderCart();
}
const say=m=>{$("msg").textContent=m||""};
function showChips(list,box,onPick){
  const c=box||$("chips");c.innerHTML="";
  list.forEach((v,i)=>{const b=document.createElement("button");b.type="button";b.className="num";b.textContent=usd(v);b.setAttribute("aria-pressed",i===0);
    b.onclick=()=>{(onPick||setPrice)(v);c.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b))};c.append(b)});
}
function setPrice(v){st.price=(+v).toFixed(2);save();render()}


// ---------- Cart categories ----------
const CATS=[
 ["clothes","בגדים","Clothes","#ff3d8b",/\b(shirts?|t-?shirts?|tees?|tops?|dress(es)?|jeans|pants|trousers|shorts|skirts?|jackets?|coats?|hoodies?|sweat(er|shirt)s?|socks?|bras?|underwear|leggings|blouses?|polos?|cardigans?|pajamas?|pyjamas?|swim\w*|bikini|hats?|caps?|scarf|scarves|gloves?|belts?|apparel|vests?|denim|cotton|fleece|tank|onesie|romper|joggers?|levi'?s|gap|old navy|h&m|zara|uniqlo|size\s?(xs|s|m|l|xl|xxl))\b/gi],
 ["shoes","נעליים","Shoes","#ff8a3d",/\b(shoes?|sneakers?|boots?|sandals?|slippers?|heels?|loafers?|flip.?flops?|slides|clogs?|crocs|trainers?|nike|adidas|skechers|converse|vans|new balance|asics|ugg)\b/gi],
 ["beauty","איפור וטיפוח","Makeup & beauty","#c64bd8",/\b(lip\w*|mascara|eye\w*|foundation|concealer|blush|bronzer|highlighter|palette|primer|powder|nail\w*|polish|perfume|fragrance|cologne|eau de|serum|cream|lotion|moisturi\w*|cleanser|toner|shampoo|conditioner|sunscreen|spf|skin\w*|face|facial|makeup|cosmetics?|maybelline|l'?or[eé]al|revlon|cerave|nyx|e\.?l\.?f|sephora|ulta|clinique|neutrogena|olay|dove|deodorant|razor|brush(es)?|mask|balm|gloss|hair\w*)\b/gi],
 ["electronics","אלקטרוניקה","Electronics","#4cc3ff",/\b(headphones?|earbuds?|airpods|chargers?|cables?|usb|phones?|iphone|tablets?|ipad|laptops?|macbook|speakers?|bluetooth|wireless|cameras?|tv|televisions?|smart\s?watch|watch|batter(y|ies)|mouse|keyboard|hdmi|apple|samsung|sony|bose|jbl|beats|nintendo|playstation|xbox|gb|tb|mah|volt|watt|power bank|adapter)\b/gi],
 ["food","אוכל ושתייה","Food & drinks","#2ecc71",/\b(almonds?|nuts?|snacks?|chocolate|candy|cookies?|cereal|coffee|tea|juice|milk|cheese|bread|pasta|sauce|organic|chips|crackers?|protein|granola|bars?|soda|water|drink|beverage|fruit|vegetables?|meat|chicken|beef|fish|rice|oil|butter|yogurt|eggs?|frozen|gluten|kosher|oreo|doritos|kirkland|trader joe'?s|net wt|\d+\s?oz|\d+\s?lb|calories)\b/gi],
 ["toys","צעצועים ומשחקים","Toys & games","#ffd23f",/\b(toys?|lego|dolls?|games?|puzzles?|plush|stuffed|barbie|hot wheels|kids|baby|ages?\s?\d|nerf|squishmallow|crayola|play-?doh|figures?|blocks|disney|marvel|pok[eé]mon)\b/gi],
 ["home","לבית","Home","#8d6e63",/\b(towels?|sheets?|pillows?|blankets?|candles?|mugs?|kitchen|pans?|pots?|decor|lamps?|bath|storage|bins?|baskets?|frames?|plates?|bowls?|cups?|glass(es)?|utensils?|bedding|rugs?|curtains?|vacuum|cleaning|detergent|bed bath|home goods|homegoods|ikea)\b/gi],
 ["other","אחר","Other","#b8457c",null]];
const catOf=k=>CATS.find(c=>c[0]===k)||CATS[CATS.length-1];
const catName=k=>{const c=catOf(k);return st.lang==="he"?c[1]:c[2]};
const SKIP=/^(sale|now|only|price|unit|reg|regular|was|save|each|per|compare|you pay|special|deal|clearance|off|new|item|sku|upc|oz|lb|ct|ea|value|member|club|limit|with card|ib|lbs|pk|pack|fl|ml|net|wt)$/i;
function readLabel(text){
  const lines=String(text||"").split(/\n/).map(l=>l.replace(/\$?\s?\d+([.,]\d{2})?/g," ").replace(/[^A-Za-z&' -]/g," ").replace(/\s+/g," ").trim());
  let best="";
  for(const l of lines){
    const words=l.split(" ").filter(w=>w.length>1&&!SKIP.test(w));
    const cand=words.join(" ");
    if(cand.replace(/[^A-Za-z]/g,"").length>best.replace(/[^A-Za-z]/g,"").length)best=cand;
  }
  best=best.slice(0,40).toLowerCase().replace(/(^|\s)\w/g,c=>c.toUpperCase());
  let cat="other",top=0;
  for(const c of CATS){if(!c[4])continue;const m=String(text||"").match(c[4]);const sc=m?m.length:0;if(sc>top){top=sc;cat=c[0]}}
  return{name:best.replace(/[^A-Za-z]/g,"").length>=3?best:"",cat};
}
window.__readLabel=readLabel;
function el(tag,props,...kids){const e=document.createElement(tag);if(props)for(const k in props){if(k==="class")e.className=props[k];else if(k==="text")e.textContent=props[k];else if(k.startsWith("on"))e[k]=props[k];else e.setAttribute(k,props[k])}for(const c of kids)if(c!=null)e.append(c);return e}
function catSelect(val,onch){const s=el("select",{"aria-label":"Category"});for(const c of CATS){const o=el("option",{value:c[0],text:catName(c[0])});if(c[0]===val)o.selected=true;s.append(o)}s.onchange=()=>onch(s.value);return s}
function spentIls(k){return st.basket.filter(it=>(it.cat||"other")===k).reduce((a,it)=>a+calc(it.p).ils,0)}
function renderPending(){
  const box=$("pending");box.innerHTML="";
  const pd=st.pending;if(!pd||!n(st.price)){box.hidden=true;return}
  box.hidden=false;
  box.append(el("span",{text:t("willAdd")}),el("b",{text:pd.name||t("item")}),catSelect(pd.cat,v=>{pd.cat=v;save()}));
}
function renderCart(){
  const box=$("cats");box.innerHTML="";let su=0;
  st.basket.forEach(it=>{su+=calc(it.p).tot});
  for(const c of CATS){
    const k=c[0],items=st.basket.map((it,i)=>[it,i]).filter(([it])=>(it.cat||"other")===k);
    const bud=+st.budgets[k]||0;
    if(!items.length&&!bud)continue;
    const spent=spentIls(k),over=bud&&spent>bud;
    const sec=el("div",{class:"cat"+(over?" over":"")});
    sec.append(el("div",{class:"cathd"},el("span",{class:"dot",style:"background:"+c[3]}),el("span",{class:"nm"},catName(k)+" ",el("small",{text:"("+items.length+")"})),el("span",{class:"num",text:ils(spent)})));
    if(bud){
      const bar=el("div",{class:"bar"},el("i",{style:"width:"+Math.min(100,spent/bud*100).toFixed(1)+"%"}));
      sec.append(bar,el("div",{class:"budtxt",text:over?`${t("over")} ${ils(spent-bud)} · ${t("budgetFor")} ${ils(bud)}`:`${ils(spent)} ${t("of")} ${ils(bud)} · ${t("left")} ${ils(bud-spent)}`}));
    }
    const ul=el("ul",{class:"items"});
    for(const [it,i] of items){
      const cc=calc(it.p);
      const nm=el("input",{class:"iname",value:it.name||t("item"),"aria-label":"Item name"});
      nm.onchange=()=>{it.name=nm.value.trim()||t("item");save()};
      const x=el("button",{class:"x",type:"button","aria-label":"Remove",text:"×"});x.onclick=()=>{st.basket.splice(i,1);save();render()};
      ul.append(el("li",null,nm,el("div",{class:"ip"},el("b",{class:"num",text:ils(cc.ils)}),el("span",{class:"num",text:usd(it.p)})),x,catSelect(it.cat||"other",v=>{it.cat=v;save();render()})));
    }
    sec.append(ul);box.append(sec);
  }
  $("empty").hidden=st.basket.length>0;$("sumBox").hidden=!st.basket.length;
  $("bUsd").textContent=usd(su);$("bIls").textContent=ils(su*fx());
  const bg=$("badge");bg.hidden=!st.basket.length;bg.textContent=st.basket.length;
  const bt=Object.values(st.budgets).reduce((a,v)=>a+(+v||0),0),bs=$("budSum");bs.innerHTML="";
  if(bt)bs.append(el("div",{class:"budsum"},el("span",{text:t("budTot")}),el("span",{class:"num",text:ils(su*fx())+" / "+ils(bt)})));
  renderPending();
}
function renderBudgets(){
  const b=$("budgets");b.innerHTML="";
  for(const c of CATS){
    const inp=el("input",{type:"text",inputmode:"numeric",placeholder:"—",value:st.budgets[c[0]]||"","aria-label":catName(c[0])});
    inp.oninput=()=>{const v=n(inp.value);if(v)st.budgets[c[0]]=v;else delete st.budgets[c[0]];save();renderCart()};
    b.append(el("label",null,el("span",{class:"dot",style:"background:"+c[3]}),catName(c[0])),el("div",{class:"bi"},el("span",{text:"₪"}),inp));
  }
}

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

// ---------- State from location ----------
function locate(){
  if(!navigator.geolocation){locNote=t("locFail");render();return}
  locNote=t("locating");render();
  navigator.geolocation.getCurrentPosition(async p=>{
    try{
      const {latitude:la,longitude:lo}=p.coords;
      const j=await getJson(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${la}&longitude=${lo}&localityLanguage=en`);
      if(j.countryCode!=="US"){locNote=t("notUS");render();return}
      let code=String(j.principalSubdivisionCode||"").replace("US-","");
      const place=String(j.city||j.locality||"");
      if(code==="NY"&&/new york|manhattan|brooklyn|queens|bronx|staten island/i.test(place+" "+(j.locality||"")))code="NYC";
      const s=S.find(x=>x[0]===code);
      if(!s){locNote=t("locFail");render();return}
      st.state=code;st.rate=s[2];st.autoLoc=true;st.locAt=Date.now();
      st.locName=(place&&place!==s[1]?place+", ":"")+s[1]+" · "+t("auto");
      locNote="";save();lang();
    }catch(e){locNote=t("locFail");render()}
  },()=>{locNote=t("locFail");render()},{enableHighAccuracy:false,timeout:15000,maximumAge:10*60e3});
}

// ---------- Events ----------
$("lhe").onclick=()=>{st.lang="he";st.langSet=true;save();lang()};$("len").onclick=()=>{st.lang="en";st.langSet=true;save();lang()};
$("price").oninput=e=>{st.price=e.target.value.replace(/[^0-9.]/g,"");st.pending=null;$("chips").innerHTML="";save();render()};
$("clr").onclick=()=>{st.price="";st.pending=null;$("chips").innerHTML="";say("");save();render();$("price").focus()};
function go(v){
  document.querySelectorAll(".view").forEach(x=>x.hidden=x.dataset.view!==v);
  document.querySelectorAll(".tabs button").forEach(b=>{if(b.dataset.go===v)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
  window.scrollTo(0,0);
}
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>go(b.dataset.go));
$("quick").onclick=()=>go("settings");
$("loc").onclick=()=>locate();
$("state").onchange=e=>{st.state=e.target.value;st.autoLoc=false;locNote="";const s=S.find(x=>x[0]===st.state);if(s)st.rate=s[2];save();render();if(!s)$("rate").focus()};
$("rate").oninput=e=>{st.rate=n(e.target.value);st.state="__";st.autoLoc=false;$("state").value="__";save();render()};
$("fx").oninput=e=>{const v=n(e.target.value);if(v>1&&v<10){st.fxManual=v;save();render()}};
$("fxRefresh").onclick=()=>{st.fxManual=null;save();render();updateRate(true)};
$("fees").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.fee=+b.dataset.f;save();lang()};
$("add").onclick=()=>{
  const p=n(st.price);if(!p){$("price").focus();return}
  const pd=st.pending||{};const cat=pd.cat||"other";
  st.basket.push({p,name:pd.name||t("item")+" "+(st.basket.length+1),cat});
  st.price="";st.pending=null;$("chips").innerHTML="";save();render();
  const bud=+st.budgets[cat]||0;
  say(bud&&spentIls(cat)>bud?t("overWarn")+catName(cat)+"!":t("addedTo")+catName(cat)+" ✓");
};

$("clearAll").onclick=()=>{st.basket=[];save();render()};
document.addEventListener("visibilitychange",()=>{if(!document.hidden){updateRate(false);if(st.autoLoc&&Date.now()-st.locAt>3*36e5)locate()}});

// ---------- Reading prices from text ----------
function extractPrices(text){
  const found=new Map();
  const add=(v,score)=>{v=Math.round(v*100)/100;if(!(v>0&&v<100000))return;if(!found.has(v)||found.get(v)<score)found.set(v,score)};
  for(let line of text.split(/\n/)){
    line=line.replace(/(?<=\d)[Oo]|[Oo](?=\d)/g,"0").replace(/(?<=\d)[lI|]|[lI|](?=\d)/g,"1").replace(/(?<=\d),(?=\d{2}(?!\d))/g,".").replace(/(?<=\d)\s?\.\s?(?=\d{2}\b)/g,".");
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
window.__extractPrices=extractPrices;
let ocrReady=null;
function getOcr(){
  if(ocrReady)return ocrReady;
  ocrReady=(async()=>{
    if(!window.Tesseract)throw new Error("ocr-missing");
    const w=await Tesseract.createWorker("eng",1,{workerPath:"lib/ocr/worker.min.js",corePath:"lib/ocr",langPath:"lib/ocr/lang",gzip:true,workerBlobURL:false});
    await w.setParameters({tessedit_pageseg_mode:"11",tessedit_char_whitelist:"0123456789$.,/¢ abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"});
    return w;
  })();
  ocrReady.catch(()=>{ocrReady=null});
  return ocrReady;
}
// grayscale + stretch contrast, so small or far prices read better
function enhance(c,w,h){
  const d=c.getImageData(0,0,w,h),p=d.data;let lo=255,hi=0;
  for(let i=0;i<p.length;i+=4){const g=.299*p[i]+.587*p[i+1]+.114*p[i+2];p[i]=g;if(g<lo)lo=g;if(g>hi)hi=g}
  const k=255/Math.max(1,hi-lo);
  for(let i=0;i<p.length;i+=4){const g=(p[i]-lo)*k;p[i]=p[i+1]=p[i+2]=g}
  c.putImageData(d,0,0);
}

// ---------- Live scanner ----------
const V=$("vid"),SC=$("scanner");
let lastText="",stream=null,track=null,scanning=false,hwZoom=false,zoom=1,current=null,lastTop=null,seen=0,buzzed=null;
const frame=document.createElement("canvas"),fctx=frame.getContext("2d",{willReadFrequently:true});
function cropFrame(){
  const vw=V.videoWidth,vh=V.videoHeight;if(!vw||!vh)return null;
  const W=V.clientWidth,H=V.clientHeight,box=SC.querySelector(".box").getBoundingClientRect(),sb=SC.getBoundingClientRect();
  const s=Math.max(W/vw,H/vh),ox=(W-vw*s)/2,oy=(H-vh*s)/2,z=hwZoom?1:zoom;
  const toV=(x,y)=>[((x-W/2)/z+W/2-ox)/s,((y-H/2)/z+H/2-oy)/s];
  let [x0,y0]=toV(box.left-sb.left,box.top-sb.top),[x1,y1]=toV(box.right-sb.left,box.bottom-sb.top);
  x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(vw,x1);y1=Math.min(vh,y1);
  const cw=x1-x0,ch=y1-y0;if(cw<20||ch<20)return null;
  const up=Math.min(3,Math.max(1,1100/cw));
  frame.width=Math.round(cw*up);frame.height=Math.round(ch*up);
  fctx.imageSmoothingQuality="high";fctx.drawImage(V,x0,y0,cw,ch,0,0,frame.width,frame.height);
  enhance(fctx,frame.width,frame.height);return frame;
}
function pick(v){current=v;$("liveIls").textContent=ils(calc(v).ils)+"  ·  "+usd(v)}
function onFrame(list){
  if(!list.length){if(!current)$("scanHint").textContent=t("scanLooking");return}
  if(list[0]===lastTop)seen++;else{lastTop=list[0];seen=1}
  if(!current||(seen>=2&&current!==list[0])){pick(list[0]);showChips(list.slice(0,4),$("scanChips"),pick)}
  if(current&&buzzed!==current){buzzed=current;try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}
  $("scanHint").textContent="";
}
async function loop(){
  let w;try{w=await getOcr()}catch(e){$("scanHint").textContent=t("nofound");return}
  $("scanHint").textContent=t("scanLooking");
  while(scanning){
    const cv=V.readyState>=2?cropFrame():null;
    if(cv){try{const {data}=await w.recognize(cv);if(!scanning)break;const L=extractPrices(data.text||"");if(L.length)lastText=data.text||"";onFrame(L)}catch(e){await sleep(200)}}
    else await sleep(120);
  }
}
async function openScanner(){
  current=null;lastTop=null;seen=0;buzzed=null;zoom=1;
  $("liveIls").textContent="—";$("scanChips").innerHTML="";$("scanHint").textContent=t("loadingOcr");
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("no-camera");
  stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}}});
  track=stream.getVideoTracks()[0];V.srcObject=stream;V.style.transform="";
  SC.hidden=false;document.body.style.overflow="hidden";
  try{await V.play()}catch(e){}
  const caps=track.getCapabilities?track.getCapabilities():{};
  try{if(caps.focusMode&&caps.focusMode.includes("continuous"))await track.applyConstraints({advanced:[{focusMode:"continuous"}]})}catch(e){}
  hwZoom=!!caps.zoom&&caps.zoom.max>1;
  const zr=$("zoom");
  if(hwZoom){zr.min=caps.zoom.min||1;zr.max=Math.min(caps.zoom.max,10);zr.step=caps.zoom.step||.1;zr.value=caps.zoom.min||1}else{zr.min=1;zr.max=4;zr.step=.1;zr.value=1}
  $("zoomMax").textContent=(+zr.max).toFixed(0)+"×";$("zoomRow").hidden=false;
  $("torch").hidden=!caps.torch;$("torch").setAttribute("aria-pressed","false");
  scanning=true;loop();
}
function fullFrame(){
  const vw=V.videoWidth,vh=V.videoHeight;if(!vw||!vh)return null;
  const z=hwZoom?1:zoom,cw=vw/z,ch=vh/z,sc=Math.min(1,1600/cw);
  const cv=document.createElement("canvas");cv.width=Math.round(cw*sc);cv.height=Math.round(ch*sc);
  const c=cv.getContext("2d",{willReadFrequently:true});c.drawImage(V,(vw-cw)/2,(vh-ch)/2,cw,ch,0,0,cv.width,cv.height);enhance(c,cv.width,cv.height);return cv;
}
async function finishScan(){
  if(current==null){closeScanner(false);return}
  scanning=false;$("scanHint").textContent=t("reading");
  let label={name:"",cat:"other"};
  try{const cv=fullFrame(),w=await getOcr();if(cv){const {data}=await withTimeout(w.recognize(cv),4000);label=readLabel((lastText||"")+"\n"+(data.text||""))}}catch(e){label=readLabel(lastText)}
  st.pending=label;closeScanner(true);
}
function closeScanner(useIt){
  scanning=false;SC.hidden=true;document.body.style.overflow="";
  if(stream)stream.getTracks().forEach(x=>x.stop());stream=null;track=null;V.srcObject=null;
  if(useIt&&current!=null){const pd=st.pending;setPrice(current);st.pending=pd;save();say("");$("chips").innerHTML="";renderPending()}
}
$("zoom").oninput=e=>{zoom=+e.target.value;if(hwZoom&&track){track.applyConstraints({advanced:[{zoom}]}).catch(()=>{})}else V.style.transform=`scale(${zoom})`};
$("torch").onclick=()=>{const on=$("torch").getAttribute("aria-pressed")!=="true";$("torch").setAttribute("aria-pressed",on);if(track)track.applyConstraints({advanced:[{torch:on}]}).catch(()=>{})};
$("scanClose").onclick=()=>closeScanner(false);
$("scanDone").onclick=()=>finishScan();
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!SC.hidden)closeScanner(false)});

// Photo fallback when the live camera can't open
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src})}
async function readPhoto(src){
  const btn=$("scan");btn.classList.add("on");$("chips").innerHTML="";say(t("loadingOcr"));
  try{
    const w=await getOcr();const img=await loadImg(src);
    const sc=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
    const cv=document.createElement("canvas");cv.width=Math.round(img.naturalWidth*sc);cv.height=Math.round(img.naturalHeight*sc);
    const c=cv.getContext("2d");c.drawImage(img,0,0,cv.width,cv.height);enhance(c,cv.width,cv.height);
    const {data}=await w.recognize(cv);const list=extractPrices(data.text||"");
    if(!list.length){say(t("nofound"));return}
    setPrice(list[0]);st.pending=readLabel(data.text);save();renderPending();if(list.length>1){say(t("pick"));showChips(list)}else say("");
  }catch(e){say(t("nofound"))}finally{btn.classList.remove("on")}
}
window.__readTag=readPhoto;
$("scan").onclick=async()=>{
  try{await openScanner()}
  catch(e){
    closeScanner(false);
    const m=String(e&&(e.name||e.message)||e);
    if(/NotAllowed|denied|permission/i.test(m)){say(t("nocam"));return}
    if(NATIVE){try{const ph=await Camera.getPhoto({resultType:"dataUrl",source:"CAMERA",quality:85,width:1800,correctOrientation:true});if(ph&&ph.dataUrl)readPhoto(ph.dataUrl)}catch(x){}}
    else $("file").click();
  }
};
$("file").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f){const u=URL.createObjectURL(f);readPhoto(u).finally(()=>setTimeout(()=>URL.revokeObjectURL(u),5000))}};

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
  setPrice(all[0]);const lb=readLabel(heard[0]);if(lb.name||lb.cat!=="other"){st.pending=lb;save();renderPending()}say(t("heard")+heard[0]);if(all.length>1)showChips(all.slice(0,4));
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
if(!st.locAsked){st.locAsked=true;save();locate()}else if(st.autoLoc&&Date.now()-st.locAt>3*36e5)locate();
setTimeout(()=>getOcr().catch(()=>{}),1500); // warm up the scanner so it opens instantly
if('serviceWorker' in navigator&&!NATIVE)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}));
}
