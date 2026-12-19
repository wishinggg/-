const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext(Object.create(null),{codeGeneration:{strings:false,wasm:false}});
const run=(src,name)=>vm.runInContext(src,context,{filename:name,timeout:8000});
run(`
const self=globalThis,window=globalThis;
const noop=()=>{}, target=()=>{};
const graphics=new Proxy({}, {get:(o,k)=>k==='measureText'?()=>({width:10}):k==='getImageData'||k==='createImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(Math.max(4,(w||x)*(h||y)*4))}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):o[k]??noop});
const unit=()=>({innerHTML:'',textContent:'',value:'1',checked:false,hidden:false,open:false,width:352,height:192,dataset:{},style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:noop,removeEventListener:noop,setAttribute:noop,getAttribute:()=>null,querySelector:()=>null,querySelectorAll:()=>[],getContext:()=>graphics,getBoundingClientRect:()=>({bottom:0,top:1,width:100,height:100}),scrollIntoView:noop,showModal:noop,close:noop,focus:noop,append:noop,appendChild:noop,insertAdjacentHTML:noop,remove:noop});
const nodes=Object.create(null);
const document={title:'Studio95',body:unit(),documentElement:unit(),hidden:false,createElement:unit,addEventListener:noop,getElementById:id=>nodes[id]??(nodes[id]=unit()),querySelector:()=>unit(),querySelectorAll:()=>[]};
const bucket=Object.create(null);const localStorage={getItem:k=>bucket[k]??null,setItem:(k,v)=>{bucket[k]=String(v)},removeItem:k=>{delete bucket[k]}},sessionStorage=localStorage;
class Image {constructor(){this.complete=false;this.naturalWidth=0}addEventListener(){}decode(){return Promise.resolve()}}
const addEventListener=noop,scrollTo=noop,requestAnimationFrame=noop,cancelAnimationFrame=noop,setInterval=noop,clearInterval=noop,setTimeout=noop,clearTimeout=noop;
const performance={now:()=>0},matchMedia=()=>({matches:true,addEventListener:noop}),navigator={userAgent:'Test',language:'zh-CN'},location={href:'file:///studio/index.html',search:'',protocol:'file:'};
const confirm=()=>true,alert=noop,innerHeight=800,innerWidth=600,devicePixelRatio=1;
Object.assign(globalThis,{scrollTo,addEventListener,innerWidth,innerHeight,devicePixelRatio,localStorage,document,navigator,location,performance});
`,'stubs');
const args=process.argv.slice(2), cut=args.indexOf('--tests');
for(const file of (cut<0?args:args.slice(0,cut)))run(fs.readFileSync(file,'utf8'),file);
const root=run('JSON.stringify({ week:S.week, cash:S.cash, home:!!home10, snapshot:Object.keys(S).length })','smoke');
const result=JSON.parse(root);assert.equal(result.week,1);assert.equal(result.home,true);assert.ok(result.snapshot>10);
console.log('Studio95 bootstrap smoke check passed.');

if(cut>=0)for(const file of args.slice(cut+1)){const result=run(fs.readFileSync(file,'utf8'),file);console.log(file,result??'passed');}
