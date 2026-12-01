import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const V={e:'#VALUE!'},Z={e:'#DIV/0!'},F={e:'#REF!'},N={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const err=x=>x?.e;
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const rc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const EP=Date.UTC(1899,11,30);
function parse(src){
let t=[],m,i=0;RX.lastIndex=0;
while(m=RX.exec(src))t.push(m);
const is=o=>t[i]?.[5]===o;
const chain=(n,ops)=>()=>{let a=n();while(ops.includes(t[i]?.[5]))a=['b',t[i++][5],a,n()];return a;};
const prim=()=>{const g=t[i++];
if(g[1])return['v',+g[1]];
if(g[2])return['v',g[2].slice(1,-1).replaceAll('""','"')];
if(g[3]){const[a,b=a]=g[3].replaceAll('$','').split(':').map(rc);return['r',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],a===b];}
if(g[4]){const w=g[4].toUpperCase(),q=[];
if(!is('('))return w==='TRUE'||w==='FALSE'?['v',w==='TRUE']:['n',w];
for(i++;!is(')');is(',')&&i++)q.push(cmp());
i++;return['c',w,q];}
const e=cmp();i++;return e;};
const un=()=>{let a=is('-')||is('+')?['u',t[i++][5],un()]:prim();for(;is('%');i++)a=['p',a];return a;};
const cmp=chain(chain(chain(chain(chain(un,'^'),'*/'),'+-'),'&'),'=<><><=>=');
return cmp();
}
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function solve(txt){
const cells={},ord=[];
for(const ln of txt.split('\n')){if(!ln)continue;const[rf,s]=ln.split('\t'),[c,r]=rc(rf),x={};
if(s[0]==='='){x.f=parse(s.slice(1));ord.push(rf);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells[r*32+c]=x;}
const S=[];
const get=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(!x.f||x.v!==undefined)return x.v;if(S.includes(x))throw C;S.push(x);try{x.v=ev(x.f)??null;}catch{x.v=C;}S.pop();return x.v;};
const fin=x=>isFinite(x)?x:U;
const num=v=>{if(typeof v!=='string')return v===null?0:err(v)?v:+v;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:V;};
const str=v=>typeof v==='number'?String(Number(v.toPrecision(15))):typeof v==='string'?v:v===null?'':err(v)?v:v?'TRUE':'FALSE';
const bln=v=>{if(typeof v!=='string')return typeof v==='boolean'?v:err(v)?v:v===null?false:v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V;};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const bl=y=>typeof y==='number'?0:typeof y==='string'?'':false;
const ord2=(a,b)=>{if(a===null)a=bl(b);if(b===null)b=bl(a);const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const trg=n=>n[0]==='r'?n[1]:null;
const it=a=>{const v=num(ev(a));return err(v)?v:v|0;};
const nums=a=>{const o=[];for(const n of a){const q=trg(n);for(const v of q?all(q):[ev(n)]){const x=q?v:num(v);if(err(x))return x;if(q&&typeof x!=='number')continue;o.push(x);}}return o;};
const look=(v,l,t)=>{let f=-1;const w=rk(v);for(const[k,x]of l.entries()){if(x==null||err(x)||rk(x)!==w)continue;const o=ord2(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const cnt=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const sm=x=>x.reduce((a,b)=>a+b,0);
const ex=(a,hi)=>{const x=nums(a);if(err(x))return x;return x.length?Math[hi?'max':'min'](...x):0;};
const FN={
SUM:a=>{const x=nums(a);return err(x)?x:fin(sm(x));},
AVERAGE:a=>{const x=nums(a);if(err(x))return x;return x.length?fin(sm(x)/x.length):Z;},
MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=trg(x);for(const v of q?all(q):[ev(x)])if(q?typeof v==='number':v!=null&&!err(v)&&(rk(v)!==1||!err(num(v))))n++;}return n;},
IF:a=>{if(!cnt(a,2,3))return V;const c=bln(ev(a[0]));if(err(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{if(!cnt(a,3,4))return V;const v=ev(a[0]);if(err(v))return v;if(v===null)return A;const q=trg(a[1]);if(!q)return V;const c=it(a[2]);if(err(c))return c;const p=a.length===4?bln(ev(a[3])):true;if(err(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return F;const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?A:get(q[0]+c-1,q[1]+k);},
INDEX:a=>{if(!cnt(a,2,3))return V;const q=trg(a[0]);if(!q)return V;let r=it(a[1]);if(err(r))return r;let c=a.length===3?it(a[2]):1;if(err(c))return c;if(a.length===2&&q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return F;return get(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(!cnt(a,2,3))return V;const v=ev(a[0]);if(err(v))return v;if(v===null)return A;const q=trg(a[1]);if(!q)return V;let t=a.length===3?it(a[2]):1;if(err(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=look(v,all(q),t);return k<0?A:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=trg(x);for(const v of q?all(q):[ev(x)]){const t=str(v);if(err(t))return t;s+=t;}}return s;},
LEFT:a=>edge(a,1),RIGHT:a=>edge(a,0),
LEN:a=>{if(!cnt(a,1,1))return V;const t=str(ev(a[0]));return err(t)?t:t.length;},
DATE:a=>{if(!cnt(a,3,3))return V;const p=a.map(it),e=p.find(err);if(e)return e;const[y,m,d]=p;if(y<1900||y>9999)return U;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s<61||s>2958465?U:s;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
};
function edge(a,l){if(!cnt(a,1,2))return V;const t=str(ev(a[0]));if(err(t))return t;const n=a.length===2?it(a[1]):1;if(err(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n);}
function part(a,k){if(!cnt(a,1,1))return V;let n=num(ev(a[0]));if(err(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
function ev(n){
const k=n[0];
if(k==='v')return n[1];
if(k==='r')return n[2]?get(n[1][0],n[1][1]):V;
if(k==='n')return N;
if(k==='u'){const v=ev(n[2]);if(n[1]==='+')return v;const x=num(v);return err(x)?x:x?-x:0;}
if(k==='p'){const x=num(ev(n[1]));return err(x)?x:x/100;}
if(k==='c'){const f=FN[n[1]];return f?f(n[2]):N;}
return op(n[1],ev(n[2]),ev(n[3]));
}
function op(o,a,b){
if(o==='&'){const s=str(a);if(err(s))return s;const t=str(b);return err(t)?t:s+t;}
if('<>='.includes(o[0])){if(err(a))return a;if(err(b))return b;const r=ord2(a,b);return{'=':r===0,'<>':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o];}
const x=num(a);if(err(x))return x;
const y=num(b);if(err(y))return y;
if(o==='+')return fin(x+y);
if(o==='-')return fin(x-y);
if(o==='*')return fin(x*y);
if(o==='/')return y===0?Z:fin(x/y);
if(x===0)return y===0?U:y<0?Z:0;
const p=Math.pow(x,y);
return Number.isNaN(p)?U:fin(p);
}
const fmt=v=>err(v)?v.e:({boolean:v?'TRUE':'FALSE',string:JSON.stringify(v),object:'0'}[typeof v]??String(v));
return ord.map(rf=>rf+'\t'+fmt(get(...rc(rf)))+'\n').join('');
}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',solve(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
