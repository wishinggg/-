"""Apply the Studio95 v1.6 engine-contract patch to a v1.5-based HTML copy."""
from pathlib import Path
import sys
NEW=r'''
// Studio95 1.6: negotiated engine contracts.
const plansLic16=[
 {name:'试水授权',weeks:26,cap:1,front:25,pct:7},
 {name:'工作室授权',weeks:52,cap:3,front:100,pct:3},
 {name:'长期伙伴',weeks:104,cap:5,front:250,pct:1}];
function licences16(o=S){return o.tech16?.engines?.contracts||[]}
function validLic16(o){
 const nat=n=>Number.isSafeInteger(n)&&n>=0,vs=o.lab?.versions||[],es=o.tech16?.engines,cs=es?.contracts||[];
 if(es!=null&&(es.schema!==1||!Array.isArray(es.contracts)))return false;
 if(!vs.every(v=>v?.offer16==null||Number.isInteger(v.offer16)&&v.offer16>=0&&v.offer16<3))return false;
 if(!cs.every((c,j)=>{if(!c||c.id!==j+1||!Number.isInteger(c.firm)||c.firm<0||c.firm>5||![0,1,2].includes(c.tier)||!nat(c.ver)||c.ver<1||c.ver>vs.length)return false;
 const t=plansLic16[c.tier];return [c.start,c.end,c.used,c.upfront,c.paid,c.accrued,c.carry].every(nat)&&c.start<=o.week&&c.end===c.start+t.weeks&&c.pct===t.pct&&c.cap===t.cap&&c.used>=1&&c.used<=c.cap&&c.paid<=c.accrued&&c.carry<100;}))return false;
 function ref(x,i){if(x?.contract16==null)return true;const c=cs[x.contract16-1];return Number.isSafeInteger(x.contract16)&&c?.firm===i&&x.ver===c.ver&&x.kind===3}
 return (!o.biz24||Array.isArray(o.biz24)&&o.biz24.every((b,i)=>!b?.plan||ref(b.plan,i)))&&Array.isArray(o.world?.games)&&o.world.games.every(g=>ref(g.client24,g.owner)&&(g.client24?.contract16==null||nat(g.client24.units16)&&g.client24.units16<=g.sales));
}
function offerPartner16(which){const v=S.lab.versions.at(-1);if(!v||!Number.isInteger(which)||!plansLic16[which])return;
 v.license=true;v.kind24=3;v.offer16=which;log('新客户报价：'+plansLic16[which].name+'；已签合同不变');commit();library()}
function activePartner16(i,w){const a=licences16();for(let j=a.length-1;j>=0;j--){const c=a[j];if(c.firm===i&&w>=c.start&&w<c.end)return c}return null}
function policyPartner16(i,w){
 const old=activePartner16(i,w),v=old?S.lab.versions[old.ver-1]:S.lab.versions.at(-1),tier=old?.tier??v?.offer16,t=tier==null?null:plansLic16[tier];
 const kind=t?3:v?.license?(v.kind24??2):0,price=t?(old?0:Math.round(priceOut24(v)*t.front/100)):kind===2?priceOut24(v):0;
 return {v,t,tier,kind,price,old,ver:old?.ver??S.lab.versions.length,available:!old||old.used<old.cap}
}
function usePartner16(i,w,p){
 if(!p.t)return 0;if(p.old){p.old.used++;return p.old.id}
 const bucket=(S.tech16??={});const cs=(bucket.engines??={schema:1,contracts:[]}).contracts;
 const c={id:cs.length+1,firm:i,ver:p.ver,tier:p.tier,start:w,end:w+p.t.weeks,used:1,cap:p.t.cap,pct:p.t.pct,upfront:p.price,accrued:0,paid:0,carry:0};cs.push(c);return c.id
}
function collectPartner16(c){if(S.emp.firms[c.firm].owned)return;
 const n=Math.min(c.accrued-c.paid,S.biz24[c.firm].cash);if(n>0){vendor24(c.firm,n);c.paid+=n}}
function accruePartner16(g){
 const x=g.client24;if(!x?.contract16)return;const c=licences16()[x.contract16-1];if(!c)return;
 const delta=Math.max(0,g.sales-x.units16);if(!delta)return;x.units16=g.sales;if(S.emp.firms[c.firm].owned)return;
 const numer=delta*24*c.pct+c.carry;c.accrued+=Math.floor(numer/100);c.carry=numer%100;collectPartner16(c)
}
function licensingDesk16(){
 const v=S.lab.versions.at(-1),a=licences16();if(!v&&!a.length)return '';
 const q=v?'<small>新客户按最新报价签约；旧合同锁定引擎版本。名额用尽须等到期，已发售作品到期后仍按原比例分成。</small><div class="cards24">'+plansLic16.map((t,i)=>'<button type="button" aria-pressed="'+(v.offer16===i)+'" onclick="offerPartner16('+i+')"><b>'+t.name+'</b><small>'+t.weeks+' 周 / '+t.cap+' 款<br>首付 '+money(Math.round(priceOut24(v)*t.front/100))+' ＋ '+t.pct+'% 分成</small></button>').join('')+'</div>':'';
 const rows=a.slice(-8).reverse().map(c=>'<div class="deal"><div class="between"><b>'+esc(firms[c.firm])+' · '+plansLic16[c.tier].name+'</b><small>V'+c.ver+' · '+(S.week>=c.end?'已到期':c.used>=c.cap?'名额已用尽':'剩余 '+(c.end-S.week)+' 周')+'</small></div><small>签约 W'+c.start+' → W'+c.end+' · 项目 '+c.used+'/'+c.cap+' · 首付 '+money(c.upfront)+'<br>按模拟每份 ¥24 回款的 '+c.pct+'% 分成 · 实收 '+money(c.paid)+' · 待清 '+money(c.accrued-c.paid)+'</small></div>').join('');
 return '<section class="desk24"><div class="between"><b>深度引擎授权</b><small>V1.6 · 出售授权</small></div>'+q+'<details><summary>客户合同台账 · '+a.length+' 份</summary>'+(rows?'<small>最近 8 份合同</small>'+rows:'<small>尚未签约。同行立项时会根据技术匹配度、报价和现金自行决定。</small>')+'</details></section>'
}
function quoteHybrid16(i){const c=offer24(i,0);if(!S.emp.firms[i].owned){c.pct16=2;c.fee=Math.round(offer24(i,1).fee*.45)}return c}
function chooseHybrid16(i){if(!draft||!draft.deal24||draft.deal24.i!==i||S.emp.firms[i].owned||S.biz24[i].until>S.week)return;draft.deal24=quoteHybrid16(i);estimate()}
function platformFee16(q){const c=q?.deal24;return c?.pct16===2&&!S.emp.firms[c.i].owned?Math.round(c.fee/5):0}
function reprice16(c){const i=c.i;return S.biz24[i].until>S.week?offer24(i,2):c.pct16===2?quoteHybrid16(i):offer24(i,c.mode)}
function supply24(){return legacySupply16()+licensingDesk16()}
function dealPanel24(){const c=draft.deal24;if(!c||S.emp.firms[c.i].owned||S.biz24[c.i].until>S.week)return legacyPanel16();const h=quoteHybrid16(c.i);return legacyPanel16()+'<div class="desk24"><div class="between"><b>采购谈判 · 混合授权</b><small>V1.6</small></div><small>针对这一项目：首付 '+money(h.fee)+'，主平台已含；每个同步或移植平台另付 '+money(platformFee16({deal24:h}))+'。全平台渠道后回款分成降至 2%，含免费运营。</small>'+btn(c.pct16===2?'已选：首付 + 2%':'采用混合报价','chooseHybrid16('+c.i+')',c.pct16===2?'on':'chip')+'</div>'}
'''
def apply(s):
 if '// Studio95 1.6: negotiated engine contracts.' in s: return s
 def r(old,new,count=1):
  nonlocal s
  n=s.count(old)
  if n!=count: raise RuntimeError('Engine hook mismatch: '+repr(old[:90])+' expected '+str(count)+' got '+str(n))
  s=s.replace(old,new)
 r('function offer24(i,m){',NEW+'\nfunction offer24(i,m){')
 r('function dealPanel24(){const c=draft.deal24;return', 'function legacyPanel16(){const c=draft.deal24;return')
 r('aria-pressed="$'+'{c.mode===m}"','aria-pressed="$'+'{c.mode===m&&!c.pct16}"')
 r('function supply24(){const v=S.lab.versions.at(-1),','function legacySupply16(){const v=S.lab.versions.at(-1),')
 r('aria-pressed="$'+'{(v.license?v.kind24??2:0)===i}"','aria-pressed="$'+'{v.offer16==null&&(v.license?v.kind24??2:0)===i}"')
 r('function out24(k){const v=S.lab.versions.at(-1);v.license','function out24(k){const v=S.lab.versions.at(-1);delete v.offer16;v.license')
 r('return {cost,weeks,fit}', 'return {cost:cost+platformFee16(q),weeks,fit}')
 r('collect24(c.i,c.fee);if(c.mode===2','collect24(c.i,c.fee+platformFee16(draft)*extra13(draft).length);if(c.mode===2')
 r('w.spent+=t.cost;S.cash-=t.cost;', 'w.spent+=t.cost;S.cash-=t.cost;if(platformFee16(w.cfg))collect24(w.cfg.deal24.i,platformFee16(w.cfg));')
 r('function valid24(o){const nat=', 'function valid24(o){if(!validLic16(o))return false;const nat=')
 r('Number.isInteger(c.i)&&c.i>=0&&c.i<6&&[0,1,2].includes(c.mode)', 'Number.isInteger(c.i)&&c.i>=0&&c.i<6&&(c.pct16==null||c.pct16===2&&c.mode===0)&&[0,1,2].includes(c.mode)')
 r('draft.deal24=offer24(draft.deal24.i,S.biz24[draft.deal24.i].until>S.week?2:draft.deal24.mode)','draft.deal24=reprice16(draft.deal24)',2)
 r('let fee=Math.round(rev*.05);collect24(', 'let fee=Math.round(rev*(c.pct16??5)/100);collect24(')
 r('S.emp.firms[q.deal24.i].owned?.95:1','S.emp.firms[q.deal24.i].owned?1-(q.deal24.pct16??5)/100:1')
 r("+'引擎 · '+['回款分成','单作许可','年度许可'][c.mode]", "+'引擎 · '+(c.pct16?'混合授权 2%':['回款分成','单作许可','年度许可'][c.mode])")
 r('+"引擎 · 首付 "+money(w.cfg.deal24.fee)', '+"引擎"+(w.cfg.deal24.pct16?" · 混合授权 2%":"")+" · 首付 "+money(w.cfg.deal24.fee)')
 r('const v=S.lab.versions.at(-1),kind=v?.license?(v.kind24??2):0,price=kind===2?priceOut24(v):0;', 'const lc16=policyPartner16(i,w),{v,kind,price}=lc16;')
 r('const adopt=!own&&kind&&b.cash>=price&&','const adopt=!own&&lc16.available&&kind&&b.cash>=price&&')
 r('(kind===1?0:kind===2?3:6)+((w+i)%7)','(lc16.old?0:lc16.t?3+Math.floor(lc16.t.front/70):kind===1?0:kind===2?3:6)+((w+i)%7)')
 r('ver:adopt?S.lab.versions.length:0};if(adopt){vendor24(i,price);','ver:adopt?lc16.ver:0};if(adopt){const key16=usePartner16(i,w,lc16);if(key16)b.plan.contract16=key16;vendor24(i,price);')
 r('client24:job?{kind:job.kind,ver:job.ver}:null','client24:job?{kind:job.kind,ver:job.ver,...(job.contract16?{contract16:job.contract16,units16:0}:{})}:null')
 r('o.world.games.push(title);if(!initial)signRelease(title);','o.world.games.push(title);if(!initial&&title.client24?.contract16)accruePartner16(title);if(!initial)signRelease(title);')
 r('if(g.client24?.kind===3)vendor24(i,Math.round(g.last*1.2))}', 'if(g.client24?.contract16)accruePartner16(g);else if(g.client24?.kind===3)vendor24(i,Math.round(g.last*1.2))}\n for(const c of licences16())if(c.accrued>c.paid)collectPartner16(c);')
 return s
if __name__=='__main__':
 if len(sys.argv)!=3:sys.exit('usage: python engine_patch16.py input.html output.html')
 src,dst=map(Path,sys.argv[1:])
 dst.write_text(apply(src.read_text(encoding='utf-8')),encoding='utf-8')
