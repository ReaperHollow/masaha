const $=id=>document.getElementById(id),fields=[...document.querySelectorAll('input')];
const units=['مليمتر','سنتيمتر','متر','كيلومتر','بوصة','قدم','ياردة','ميل'],scale=[.001,.01,1,1000,.0254,.3048,.9144,1609.344],sym=['mm','cm','m','km','in','ft','yd','mi'];
const names=units.map((s,i)=>s+([4,5,6].includes(i)?' مربعة':' مربع')).concat(['دونم','هكتار','أكر']),factors=scale.map(x=>x*x).concat([1000,10000,4046.8564224]);
units.forEach((s,i)=>$('unit').add(new Option(s,i)));
names.forEach((s,i)=>$('out').add(new Option(s,i)));
$('unit').value=$('out').value='2';
function parse(s){
 s=s.trim().replace(/[٠-٩۰-۹]/g,c=>c.charCodeAt(0)%16).replace(/[٫,]/g,'.');
 return /^(?:\d+\.?\d*|\.\d+)$/.test(s)?Number(s):NaN
}
const fmt=n=>!Number.isFinite(n)?'—':n>=1e12||n>0&&n<.005?n.toExponential(5):n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const short=n=>Number(n.toPrecision(10));
function calculate(force=false){
 const i=+$('unit').value,j=+$('out').value;
 document.querySelectorAll('i').forEach(t=>t.textContent=sym[i]);
 $('pu').textContent=$('su').textContent=units[i];$('au').textContent=names[j];
 const a=fields.map(f=>parse(f.value)),[u,v,w]=[...a].sort((x,y)=>x-y);
 const s=(u+v+w)/2,area=Math.sqrt(w+(v+u))*Math.sqrt(u-(w-v))*Math.sqrt(u+(w-v))*Math.sqrt(w+(v-u))/4;
 const m=area*factors[i],r=m/factors[j];
 const empty=fields.some(f=>!f.value.trim());
 let err=empty?'أدخل أطوال الأضلاع الثلاثة.':!a.every(x=>x>0&&isFinite(x))?'أدخل أعدادًا موجبة فقط.':u<=w-v?'يجب أن يكون مجموع الضلعين الأقصر أكبر من الضلع الأطول.':!(r>0&&isFinite(r)&&isFinite(2*s))?'القيم خارج نطاق الحساب.':'';
 $('msg').textContent=empty&&!force?'':err;
 if(err){
 ['area','per','semi','steps','convert'].forEach(k=>$(k).textContent='—');
 $('type').textContent=empty?'بانتظار الإدخال':'قيم غير صالحة';
 $('drawing').innerHTML='<text x="270" y="130" fill="#afbdd1" font-size="21" text-anchor="middle">'+(empty?'أدخل الأطوال لرسم المثلث':'لا يمكن رسم المثلث بهذه القيم')+'</text>';return
 }
 $('area').textContent=fmt(r);$('per').textContent=fmt(2*s);$('semi').textContent=fmt(s);
 $('convert').innerHTML=names.map((n,k)=>j===k?'':'<div>'+n+'<b>'+fmt(m/factors[k])+'</b></div>').join('');
 $('steps').innerHTML='نحسب نصف المحيط، ثم نعوّض في قانون هيرون.<pre>s = ('+a.join(' + ')+') / 2 = '+short(s)+'\nA = √[s × (s − a) × (s − b) × (s − c)]\nA ≈ √['+[s,...a.map(n=>s-n)].map(short).join(' × ')+']\nA ≈ '+fmt(area)+' '+sym[i]+'²</pre>المساحة بالوحدة المختارة: <bdi>'+fmt(r)+'</bdi> '+names[j];
 const q=(u/w)**2+(v/w)**2;
 $('type').textContent=(u===w?'متساوي الأضلاع':u===v||v===w?'متساوي الساقين':'مختلف الأضلاع')+' · '+(Math.abs(q-1)<1e-10?'قائم الزاوية':q>1?'حاد الزوايا':'منفرج الزاوية');
 const h=2*area/w/w,L=Math.min(330,174/h),x=270-L/2,y=126+h*L/2,X=x+L*(1+((v-u)/w)*((v+u)/w))/2,Y=y-h*L;
 const label=(n,c,d)=>{let t=String(n).length>8?n.toExponential(2):n;return '<text x="'+Math.min(475,Math.max(65,c))+'" y="'+d+'" direction="ltr" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="19" fill="#ecfffa" stroke="#102031" stroke-width="7" paint-order="stroke">'+t+' '+sym[i]+'</text>'};
 $('drawing').innerHTML='<polygon points="'+x+','+y+' '+X+','+Y+' '+(x+L)+','+y+'" fill="#32dfb928" stroke="#51e9c6" stroke-width="3" stroke-linejoin="round"/><path d="M'+X+' '+Y+'V'+y+'" stroke="#85bcb6" stroke-width="1.5" stroke-dasharray="5 5"/>'+[[x,y],[X,Y],[x+L,y]].map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="5" stroke="#58ecc7" stroke-width="3" fill="#102031"/>').join('')+label(w,270,y+32)+label(v,(x+X)/2-36,116)+label(u,(x+L+X)/2+38,116);
}
function set(a){fields.forEach((f,i)=>f.value=a[i]);calculate()}
fields.forEach(f=>f.oninput=()=>calculate());
$('unit').onchange=()=>{$('out').value=$('unit').value;calculate()};
$('out').onchange=()=>calculate();
$('random').onclick=()=>{let a=2+Math.floor(Math.random()*48),b=2+Math.floor(Math.random()*48);set([a,b,Math.abs(a-b)+1+Math.floor(Math.random()*(2*Math.min(a,b)-1))])};
$('clear').onclick=()=>{set(['','','']);fields[0].focus()};
document.querySelector('form').onsubmit=e=>{e.preventDefault();calculate(true)};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{set(b.dataset.v.split(' '));$('plot').scrollIntoView({block:'nearest'})});
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);$('copy').textContent='تم نسخ الرابط';setTimeout(()=>$('copy').textContent='مشاركة',2200)}catch{prompt('انسخ رابط الحاسبة',location.origin+location.pathname)}};
calculate()
