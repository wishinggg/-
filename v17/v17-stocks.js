// Studio95 1.7 · 虚构市场。股价与数量均用整数；买入费用计入持仓成本。
function stk17Mark(i){return Math.max(5,Math.min(50000,Math.round(valuation(i)/1000000)))}
function stk17New(){
 const rows=firms.map((_,i)=>{const p=stk17Mark(i);return {p,prev:p,qty:0,basis:0,pnl:0,trail:[p]}});
 return {week:S.week,rows}
}
function stk17Book(){S.capital17??={};return S.capital17.stocks??=stk17New()}
function stk17Valid(x){
 if(x===undefined)return true;
 const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
 return !!x&&int(x.week,1,Number.MAX_SAFE_INTEGER)&&Array.isArray(x.rows)&&x.rows.length===6&&Array.from(x.rows).every(r=>r&&int(r.p,5,50000)&&int(r.prev,5,50000)&&int(r.qty,0,49900)&&r.qty%10===0&&int(r.basis,0,r.qty*50501)&&(r.qty?r.basis>=5*r.qty:r.basis===0)&&Number.isSafeInteger(r.pnl)&&Array.isArray(r.trail)&&r.trail.length>=1&&r.trail.length<=8&&Array.from(r.trail).every(n=>int(n,5,50000))&&r.trail.at(-1)===r.p)
}
function stk17Value(state=S){return state.capital17?.stocks?.rows?.reduce((v,r)=>v+r.qty*r.p,0)||0}
function stk17Closed(i){return !!S.emp.firms[i]?.owned||(S.field15?.rows[i]?.parent??-1)>=0}
function stk17Week(){
 const x=stk17Book();if(x.week>=S.week)return;
 x.week=S.week;
 x.rows.forEach((r,i)=>{
  r.prev=r.p;
  if(!stk17Closed(i)){
   const target=stk17Mark(i),b=S.biz24[i],k=S.week*(i+11)+37*i;
   const cycle=Math.sin(k*1.79)*.052+Math.sin(k*.61+i)*.021;
   const trend=Number.isFinite(b.profit)?Math.tanh(b.profit/Math.max(200000,Math.abs(b.cash)))*.019:0;
   const move=Math.max(-.12,Math.min(.12,(target-r.p)/r.p*.22+trend+cycle));
   const lim=Math.max(1,Math.floor(r.p*.12));
   const delta=Math.max(-lim,Math.min(lim,Math.round(r.p*move)));
   r.p=Math.max(5,Math.min(50000,r.p+delta));
  }
  r.trail.push(r.p);if(r.trail.length>8)r.trail.shift()
 })
}
function stk17Fee(gross){return Math.max(1,Math.ceil(gross/200))}
function stk17Locked(){return !!S.clock?.job||S.world?.event>=0||!!S.bankrupt||!!S.capital17?.bankrupt}
function stk17Trade(i,side,n){
 if(!Number.isInteger(i)||i<0||i>=firms.length||(side!=='buy'&&side!=='sell')||!Number.isSafeInteger(n)||n<10||n>49900||n%10!==0)return false;
 if(stk17Locked()){toast('结算或事件处理中，暂时不能交易。');return false}
 const r=stk17Book().rows[i],buy=side==='buy',gross=r.p*n,fee=stk17Fee(gross),net=gross-fee;
 if(buy){
  if(stk17Closed(i)||r.qty+n>49900||S.cash<gross+fee){toast(stk17Closed(i)?'该公司已停止公开交易。':r.qty+n>49900?'已超过单家公司持仓上限。':'现金不足以支付股款和手续费。');return false}
  S.cash-=gross+fee;r.qty+=n;r.basis+=gross+fee
 }else{
  if(n>r.qty){toast('持仓不足，不能卖空。');return false}
  const oldCost=n===r.qty?r.basis:Math.floor(r.basis*n/r.qty);
  S.cash+=net;r.qty-=n;r.basis-=oldCost;r.pnl+=net-oldCost
 }
 log((buy?'股票买入 · ':'股票卖出 · ')+firms[i]+' '+fmt(n)+' 股 · 成交价 '+money(r.p)+' · 手续费 '+money(fee));
 commit();const mount=document.getElementById('stk17Quotes');if(mount){if(typeof cap17Open==='function'&&document.getElementById('dlg')?.open)cap17Open(0);else mount.innerHTML=stk17Body()}
 toast((buy?'买入':'卖出')+'成功 · '+firms[i]+' '+fmt(n)+' 股');return true
}
function stk17Order(i,side){const el=document.getElementById('stk17Qty'+i);if(el)stk17Trade(i,side,Number(el.value))}
function stk17Body(){
 const x=stk17Book(),pos=stk17Value(),cost=x.rows.reduce((a,r)=>a+r.basis,0),real=x.rows.reduce((a,r)=>a+r.pnl,0);
 const sign=v=>(v>0?'+':'')+money(v);
 return '<div class="deal"><b>投资组合</b><div>市值 '+money(pos)+'　｜　成本 '+money(cost)+'</div><small>浮动盈亏 '+sign(pos-cost)+'　·　已实现盈亏 '+sign(real)+'</small></div>'+tip('六家同行按周报价，经营表现会影响走势。每家公司发行 100 万股，最多持有 49,900 股。按 10 股的倍数下单，买卖每笔各收 0.5% 手续费，向上取整。')+x.rows.map((r,i)=>{
  const ch=r.p-r.prev,closed=stk17Closed(i),info=closed?'停止公开交易，仅可按最后报价退出':status24(i);
  return '<div class="deal"><div class="between"><b>'+firms[i]+'</b><strong>'+money(r.p)+' / 股</strong></div><small>'+info+'　·　周变动 '+sign(ch)+' ('+(ch>0?'+':'')+(100*ch/r.prev).toFixed(1)+'%)</small><div>近周报价：'+r.trail.join(' → ')+'</div><small>持仓 '+fmt(r.qty)+' 股　·　均价 '+(r.qty?'¥'+(r.basis/r.qty).toFixed(2):'—')+'　·　浮盈亏 '+sign(r.qty*r.p-r.basis)+'</small><div class="row"><label>股数 <input style="width:6em" id="stk17Qty'+i+'" type="number" min="10" max="49900" step="10" value="10" inputmode="numeric"></label>'+btn('买入','stk17Order('+i+',\'buy\')','sub',closed||stk17Locked()||r.qty>=49900||S.cash<10*r.p+stk17Fee(10*r.p))+btn('卖出','stk17Order('+i+',\'sell\')','sub',stk17Locked()||r.qty===0)+'</div></div>'
 }).join('')
}
function stk17Panel(){return '<div id="stk17Quotes">'+stk17Body()+'</div>'}

