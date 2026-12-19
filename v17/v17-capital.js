/* Studio95 v1.7 native capital center; main game owns persistence and game time. */
let cap17Tab=0;
function cap17Why(o=S){
 if(o.clock?.job||o.world?.event>=0)return '请先处理正在进行的周事务或行业邀请。';
 return '';
}
function cap17Open(tab=cap17Tab){
 cap17Tab=[0,1,2].includes(tab)?tab:0;
 const labels=['股票交易','银行贷款','股权融资'];
 const view=[stk17Panel,bn17Panel,eq17Panel][cap17Tab];
 const locked=cap17Why();
 modal('资本中心', '<section class="biz cap17"><div class="opts">'+labels.map((label,i)=>btn(label,'cap17Open('+i+')',i===cap17Tab?'on':'')).join('')+'</div>'+
 '<div class="between"><b id="cap17Cash" class="gold">现金 '+money(S.cash)+'</b><small>第 '+fmt(S.week)+' 周 · 游戏内模拟</small></div>'+
 (locked?tip(locked):view())+'</section>');
 $('dlg').classList.add('lab');
}
function eq17Refresh(){if(cap17Tab===2&&$('dlg').open)cap17Open(2)}
function cap17Valid(o){
 const t=o.capital17;if(t==null)return true;
 return typeof t==='object'&&!Array.isArray(t)&&stk17Valid(t.stocks)&&(!t.stocks||t.stocks.week<=o.week)&&bn17Valid(o)&&eq17Valid(o);
}
(function hookCapital17(){
 const tickBase=tick;
 tick=function(job){
    const ret=tickBase(job);
    stk17Week();bn17Week();eq17Week();
    return ret;
 };
 const worldValidBase=worldValid;
 worldValid=function(o){return worldValidBase(o)&&cap17Valid(o)};
 const baseGuide=guideRail;
 guideRail=function(){return baseGuide()+'<div class="map8">'+btn(pixel21('chart')+'资本中心','cap17Open(0)','stats8')+'</div>'};
 const baseRender=render;
 render=function(){const result=baseRender();const cash=document.getElementById('cap17Cash');if(cash)cash.textContent='现金 '+money(S.cash);$('tools').insertAdjacentHTML('beforeend',tool('cup','资本中心','cap17Open(0)'));return result};
 const exchangeBase=exchange;
 exchange=function(tab){const result=exchangeBase(tab);const box=$('dlg').querySelector('.publish14');
   if(box)box.insertAdjacentHTML('beforeend',btn('打开资本中心','cap17Open(0)','sub'));
   return result;
 };
})();
