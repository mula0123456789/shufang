/* 把来源网站上的纯文本整理成有章节的书：{ch:[{t:标题,p:[段落]}]}
   段落开头的 "#" 表示小标题，"\t" 表示诗行。 */
const Text=(()=>{
const Z='一二三四五六七八九十百千零〇○廿卅两壹贰叁';
const HUI=new RegExp(`^(正文|前集|后集|初集|二集|[上中下]部|[上中下]编)?　?第[${Z}\\d]+[回折出齣]`),
JUAN=new RegExp(`^(.{0,8}　)?(卷之?[${Z}上中下首末\\d]+|卷第[${Z}]+|第[${Z}\\d]+[卷章篇节集部本])`),
PIAN=new RegExp(`^.{1,14}第[${Z}]+　?[上中下]?$`),
SHI=new RegExp(`^(.{0,8}　)?.{0,8}(本纪|世家|列传|载记|帝纪|志|表|纪|传)第?[${Z}]+(　?[上中下])?(　.{0,40})?$`),
SYM=/^[○●◎☆◇■▲※]\s*.{1,30}$/,BRK=/^[【〔《〈].{1,18}[】〕》〉]$/,NUMD=new RegExp(`^([${Z}]{1,4}|\\d{1,3})[、．.　 ].{1,20}$`),
BARE=new RegExp(`^.*第?[${Z}\\d]+[回折出齣卷章篇节集部本上中下]?$`);
const sum=a=>a.reduce((x,p)=>x+p.length,0),med=a=>[...a].sort((x,y)=>x-y)[a.length>>1]||0;
const clean=x=>{x=x.replace(/[\r\ufeff]/g,'').replace(/[　\u00a0\t]/g,' ').replace(/[\ue000-\uf8ff\ufffd]/g,'□').trim().replace(/ +/g,' ').replace(/([^\x00-\x7f]) (?=[^\x00-\x7f])/g,'$1　').replace(/「/g,'“').replace(/」/g,'”').replace(/『/g,'‘').replace(/』/g,'’').replace(/﹐/g,'，').replace(/﹔/g,'；').replace(/[﹕︰]/g,'：');
  if(x.includes('"')){let o=false;x=x.replace(/[“”"]/g,c=>c==='“'?(o=true,c):c==='”'?(o=false,c):(o=!o,o?'“':'”'))}return x};
/* 按标题行切开，并去掉正文前重复的目录 */
const cut=(L,f,key=x=>x.replace(/　/g,''),min=70)=>{const H=[];L.forEach((x,i)=>{if(f(x,i,L))H.push(i)});
  let o=H.map((h,k)=>[L[h],L.slice(h+1,H[k+1]??L.length)]);let a=0;while(a<o.length-1&&sum(o[a][1])<min&&sum(o[a+1][1])<min)a++;
  if(a&&a<o.length-1&&(sum(o[a][1])<min||o.slice(a+1).some(y=>key(y[0])===key(o[a][0]))))a++;o=o.slice(a);
  const k=o.map(y=>key(y[0]));o=o.filter((y,i)=>!(sum(y[1])<min&&k.indexOf(k[i],i+1)>0));
  const k6=y=>/[a-z]/.test(key(y[0]))?key(y[0]):key(y[0]).slice(0,6);if(o.length>3&&o.slice(-3).some(y=>k6(y)===k6(o[0])))o.shift();return o};
const pick=(L,P)=>{const T=sum(L);let best=null;for(const[name,f,key,min]of P){const s=cut(L,f,key,min);if(s.length<3)continue;const n=s.map(y=>sum(y[1])),mx=Math.max(...n);if(sum(n.map(k=>({length:k})))/T<.8)continue;if(/短|括|数/.test(name)&&med(n)<150)continue;
  const c=(mx<45000)+(mx<90000)+(s.length>=T/60000);if(!best||c>best[0])best=[c,name,s];if(c===3)break}return best};
const parts=(t,b,size=12000)=>{if(sum(b)<=45000)return[[t,b]];const o=[];let c=[],n=0;for(const p of b){c.push(p);n+=p.length;if(n>=size){o.push(c);c=[];n=0}}if(c.length)o.push(c);return o.map((x,i)=>[t+'（'+(i+1)+'）',x])};
const long=p=>{if(p.length<=2600)return[p];const o=[];let b='';for(const z of p.match(/.*?[。！？.!?][”’）】]?|.+$/g)||[p]){b+=z;if(b.length>400){o.push(b);b=''}}if(b)o.push(b);return o};
/* 中文 */
const zh=(raw,title)=>{let L=raw.split('\n').map(clean).filter(x=>x&&!/^[-=—*_ 　·．.]+$/.test(x)&&!/钦定四库全书|下载|www\.|https?:|电子书|扫描|校对：|制作[:：]/.test(x));
  const f=r=>x=>x.length<=48&&!/[。！？；]/.test(x)&&r.test(x);
  const P=[['史',f(SHI)],['回',f(HUI)],['卷',f(JUAN)],['篇',f(PIAN)],['号',f(SYM)],['括',f(BRK)],['数',f(NUMD)],['短',(x,i)=>x.length<=16&&!/[，。！？；：…”]/.test(x)&&(L[i+1]||'').length>18]];
  const b=pick(L,P),how=b?b[1]:'';let S=b?b[2]:[[title,L]];const ch=[];
  for(let[h,q]of S){q=[...q];h=h.replace(/^[○●◎☆◇■▲※　]+/,'');if(/回|卷/.test(how)&&BARE.test(h)){const a=[];while(q.length&&a.length<2&&q[0].length<=34&&!/[。！？；：]/.test(q[0])&&!/^(诗曰|词曰|[（(])/.test(q[0]))a.push(q.shift());if(a.length)h+='　'+a.join('　')}
    if(!q.length)continue;for(const[t,c]of parts(h,q)){const p=[];c.forEach((y,i)=>{y=y.replace(/^　+/,'');if(!y)return;if(y.length<=16&&!/[，。！？；：…”、]/.test(y)&&i+1<c.length)p.push('#'+y);else p.push(...long(y))});if(p.length)ch.push({t:t.slice(0,60),p})}}
  return{ch}};
/* 古登堡：去掉说明，合并硬换行 */
const body=s=>{s=s.replace(/\r/g,'').replace(/^\ufeff/,'');let a=s.search(/\*\*\* ?START OF (THE|THIS)[^\n]*/i);if(a>=0){a=s.indexOf('\n',a)}else{a=s.search(/\*END\*?\s*THE SMALL PRINT[^\n]*/i);a=a>=0?s.indexOf('\n',a):0}
  let e=s.search(/\*\*\* ?END OF (THE|THIS)/i);if(e<0)e=s.search(/\n\s*End of (the |this )?Project Gutenberg/i);return s.slice(a+1,e>a?e:undefined).replace(/\n\s*End of (the |this )?Project Gutenberg[^\n]*/i,'').replace(/^\s*(Produced|E-text prepared|Transcribed) by[\s\S]*?\n\s*\n/i,'')};
const HE=/^(chapter|book|part|volume|act|scene|letter|canto|stave|section|prologue|epilogue|preface|introduction|appendix|chapitre|livre|partie|acte|scène|kapitel|buch|teil|erstes|zweites|luku|capitolo|libro|parte|cap[ií]tulo|hoofdstuk|kapitola|fejezet|afterword|foreword|conclusion)\b/i,RO=/^[IVXLC]+\.?([ :.—-].{0,60})?$/;
const west=(raw,title)=>{const B=body(raw).split(/\n[ \t]*\n+/).map(b=>b.replace(/\[Illustration[^\]]*\]/gi,'').replace(/^\n+|\s+$/g,'')).filter(b=>b.trim()&&!/^[\s*\-_=.]+$/.test(b));
  const L=[],K=[];for(const b of B){const l=b.split('\n'),one=l.map(x=>x.trim()).join(' ').replace(/ +/g,' '),mx=Math.max(...l.map(x=>x.trim().length));
    const verse=l.length>1&&(mx<52&&l.length>2||l.every(x=>/^\s{4,}/.test(x)));if(verse&&!(l.length<=3&&one.length<90)){for(const x of l){L.push('\t'+x.trim());K.push(0)}}else{L.push(one);K.push(l.length<=3&&one.length<=110?1:0)}}
  const cap=x=>x.length>2&&x.length<70&&x===x.toUpperCase()&&/[A-ZÀ-Þ]{3}/.test(x)&&!/[.!?]["”]$/.test(x);
  const key=x=>x.toLowerCase().replace(/[^a-z0-9à-ÿ]/g,'').slice(0,24),w=f=>(x,i)=>K[i]&&x[0]!=='\t'&&f(x);
  const b=pick(L,[['章',w(x=>HE.test(x)),key,260],['罗',w(x=>RO.test(x)),key,260],['大',w(cap),key,260]]);let S=b?b[2]:[[title,L]];
  if(b){const i=L.indexOf(S[0][1][0]);const pre=L.slice(0,Math.max(0,i-1));if(sum(pre)>1500&&sum(pre)<60000)S=[['卷首',pre],...S]}
  const ch=[];for(const[h,q]of S)for(const[t,c]of parts(h,q,16000)){const p=[];c.forEach((y,i)=>{y=y.replace(/_([^_]{1,200})_/g,'$1').replace(/--/g,'—');if(y[0]!=='\t'&&y.length<70&&(RO.test(y)||cap(y))&&i+1<c.length)p.push('#'+y);else p.push(...long(y))});if(p.length)ch.push({t:t.replace(/_/g,'').slice(0,80),p})}
  return{ch}};
/* 中文古登堡文本常有硬换行，先接回整段 */
const zhpg=(raw,title)=>{const R=body(raw).split('\n'),n=R.map(x=>x.trim().length).filter(Boolean).sort((a,b)=>a-b),wrap=n[Math.floor(n.length*.95)]<=60&&n[n.length>>1]>20;
  if(!wrap){const o=[];for(const x of R){const s=x.trim();if(!s)continue;const p=o[o.length-1];if(p&&p.length>30&&/[^\x00-\x7f。！？”’：；…）】』」]$/.test(p)&&![s,p].some(y=>/^第.{1,6}[回章卷]/.test(y)))o[o.length-1]+=s;else o.push(s)}return zh(o.join('\n'),title)}const o=[];let c=null;for(const x of R){const s=x.trim();if(!s){if(c)o.push(c);c=null;continue}if(c===null||/^([　]{1,}| {2,})/.test(x)){if(c)o.push(c);c=s}else c+=s}if(c)o.push(c);return zh(o.join('\n'),title)};
const decode=b=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('windows-1252').decode(b)}};
return{zh,west,zhpg,decode}})();
if(typeof module!=='undefined')module.exports=Text;
