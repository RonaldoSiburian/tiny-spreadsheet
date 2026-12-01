import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const A={e:'#VALUE!'},D={e:'#DIV/0!'},R={e:'#REF!'},M={e:'#NAME?'},U={e:'#N/A'},Y={e:'#NUM!'},G={e:'#CIRC!'};
const isE=v=>v?.e;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const EP=Date.UTC(1899,11,30);
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0;while(m=TOK.exec(src))ts.push(m);
const op=v=>ts[i]?.[5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a;};
const prim=()=>{const t=ts[i++];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q];}if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['m',w];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}const e=cmp();i++;return e;};
const sg=()=>{let a=op('-')||op('+')?['n',ts[i++][5],sg()]:prim();for(;op('%');i++)a=['p',a];return a;};
const cmp=bin(bin(bin(bin(bin(sg,'^'),'*/'),'+-'),'&'),'=<><><=>=');
return cmp();
}
const NTR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function workbook(text){
const cells={},order=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};if(s[0]==='='){x.a=parse(s.slice(1));order.push(ref);}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;cells[r*32+c]=x;}
const S=[];
const get=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(!x.a||x.v!==undefined)return x.v;if(S.includes(x))throw G;S.push(x);try{x.v=ev(x.a)??null;}catch{x.v=G;}S.pop();return x.v;};
const fin=x=>isFinite(x)?x:Y;
const N=v=>{if(typeof v!=='string')return v===null?0:isE(v)?v:+v;const m=NTR.exec(v);return m?m[2]==='%'?+m[1]/100:+m[1]:A;};
const T=v=>typeof v==='number'?String(Number(v.toPrecision(15))):typeof v==='string'?v:v===null?'':isE(v)?v:v?'TRUE':'FALSE';
const B=v=>{if(typeof v!=='string')return typeof v==='boolean'?v:isE(v)?v:v===null?false:v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:A;};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const bl=y=>typeof y==='number'?0:typeof y==='string'?'':false;
const ord=(a,b)=>{if(a===null)a=bl(b);if(b===null)b=bl(a);const ra=rk(a),rb=rk(b);if(ra!==rb)return ra<rb?-1:1;if(ra===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
const rect=n=>n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const it=a=>{const v=N(ev(a));return isE(v)?v:v|0;};
const nums=a=>{const o=[];for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const x=q?v:N(v);if(isE(x))return x;if(q&&typeof x!=='number')continue;o.push(x);}}return o;};
const look=(v,l,t)=>{let f=-1;const w=rk(v);for(const[k,x]of l.entries()){if(x==null||isE(x)||rk(x)!==w)continue;const o=ord(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const cnt=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const sm=x=>x.reduce((a,b)=>a+b,0);
const ex=(a,h)=>{const x=nums(a);if(isE(x))return x;return x.length?Math[h?'max':'min'](...x):0;};
const F={
SUM:a=>{const x=nums(a);return isE(x)?x:fin(sm(x));},
AVERAGE:a=>{const x=nums(a);if(isE(x))return x;return x.length?fin(sm(x)/x.length):D;},
MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)])if(q?typeof v==='number':v!=null&&!isE(v)&&(rk(v)!==1||!isE(N(v))))n++;}return n;},
IF:a=>{if(!cnt(a,2,3))return A;const c=B(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{if(!cnt(a,3,4))return A;const v=ev(a[0]);if(isE(v))return v;if(v===null)return U;const q=rect(a[1]);if(!q)return A;const c=it(a[2]);if(isE(c))return c;const p=a.length===4?B(ev(a[3])):true;if(isE(p))return p;if(c<1)return A;if(c>q[2]-q[0]+1)return R;const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?U:get(q[0]+c-1,q[1]+k);},
INDEX:a=>{if(!cnt(a,2,3))return A;const q=rect(a[0]);if(!q)return A;let r=it(a[1]);if(isE(r))return r;let c=a.length===3?it(a[2]):1;if(isE(c))return c;if(a.length===2&&q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)return A;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return get(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(!cnt(a,2,3))return A;const v=ev(a[0]);if(isE(v))return v;if(v===null)return U;const q=rect(a[1]);if(!q)return A;let t=a.length===3?it(a[2]):1;if(isE(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return U;const k=look(v,all(q),t);return k<0?U:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){const t=T(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return A;const t=T(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{if(!cnt(a,3,3))return A;const p=a.map(it),e=p.find(isE);if(e)return e;const[y,m,d]=p;if(y<1900||y>9999)return Y;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s<61||s>2958465?Y:s;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
};
function side(a,l){if(!cnt(a,1,2))return A;const t=T(ev(a[0]));if(isE(t))return t;const n=a.length===2?it(a[1]):1;if(isE(n))return n;if(n<0)return A;return l?t.slice(0,n):n===0?'':t.slice(-n);}
function part(a,k){if(!cnt(a,1,1))return A;let n=N(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return Y;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):A;
if(k==='m')return M;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return isE(x)?x:x?-x:0;}
if(k==='p'){const x=N(ev(n[1]));return isE(x)?x:x/100;}
if(k==='f'){const f=F[n[1]];return f?f(n[2]):M;}
return bin(n[1],ev(n[2]),ev(n[3]));
}
function bin(o,a,b){
if(o==='&'){const s=T(a);if(isE(s))return s;const t=T(b);return isE(t)?t:s+t;}
if('<>='.includes(o[0])){if(isE(a))return a;if(isE(b))return b;const r=ord(a,b);return{'=':r===0,'<>':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o];}
const x=N(a);if(isE(x))return x;
const y=N(b);if(isE(y))return y;
if(o==='+')return fin(x+y);
if(o==='-')return fin(x-y);
if(o==='*')return fin(x*y);
if(o==='/')return y===0?D:fin(x/y);
if(x===0)return y===0?Y:y<0?D:0;
const p=Math.pow(x,y);
return Number.isNaN(p)?Y:fin(p);
}
const fmt=v=>isE(v)?v.e:({boolean:v?'TRUE':'FALSE',string:JSON.stringify(v),object:'0'}[typeof v]??String(v));
return order.map(ref=>ref+'\t'+fmt(get(...at(ref)))+'\n').join('');
}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',workbook(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
