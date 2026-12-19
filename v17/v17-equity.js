// Studio95 v1.7 · 自家公司的股权、治理和股息。所有金额均为游戏币。
const eq17Founder=10000, eq17Rates=[10,20,30], eq17PayoutRates=[25,50,100], eq17Names=['青芽天使','像素创投','远岸资本','星桥基金','长川投资','鲸港成长','北站基金','晨星联合'];
function eq17New(){return {rounds:[],paid:0,founderPaid:0,lastDiv:0,lastGross:0,lastFounder:0}}
function eq17State(s=S,write=false){
 const e=s.capital17?.equity;if(e)return e;
 if(write){s.capital17??={};return s.capital17.equity=eq17New()}return eq17New()
}
function eq17Nat(n){return Number.isSafeInteger(n)&&n>=0}
function eq17Valid(o){
 const e=o.capital17?.equity;if(e===undefined)return true;
 if(!e||typeof e!=='object'||!Array.isArray(e.rounds)||e.rounds.length>eq17Names.length)return false;
 if(![e.paid,e.founderPaid,e.lastDiv,e.lastGross,e.lastFounder].every(eq17Nat)||e.lastDiv>o.week||e.founderPaid>e.paid||e.lastFounder>e.lastGross||e.lastFounder>e.founderPaid||e.lastGross>e.paid||e.lastGross-e.lastFounder>e.paid-e.founderPaid)return false;
 if((e.lastDiv===0)!==(e.paid===0)||(e.paid>0&&e.lastGross===0))return false;
 let total=eq17Founder,last=-20;
 for(const r of e.rounds){
  if(!r||!eq17Nat(r.week)||r.week<1||r.week>o.week||r.week-last<13||!eq17Rates.includes(r.rate)||eq17Founder*2<=total&&r.rate!==10||!eq17Nat(r.raised)||!r.raised||r.raised>2000000000||r.shares!==Math.ceil(total*r.rate/(100-r.rate)))return false;
  total+=r.shares;last=r.week;
 }return true
}
function eq17Shares(e){return eq17Founder+e.rounds.reduce((n,r)=>n+r.shares,0)}
function eq17Pct(n,d){return (100*n/d).toFixed(2)+'%'}
function eq17Controlled(s=S){return eq17Founder*2>eq17Shares(eq17State(s))}
function eq17Profit(s=S){return Math.floor((s.works||[]).reduce((n,w)=>n+(Number(w.rev)||0)-(Number(w.spent)||0),0))}
function eq17Reserve(s=S){return Math.max(30000,Math.round((s===S && typeof cost==='function'?Math.max(0,cost()):0)*(eq17Controlled(s)?8:13)))}
function eq17AcquisitionOK(price,s=S){return eq17Controlled(s)||price<=Math.floor(Math.max(0,s.cash-eq17Reserve(s))/2)}
function eq17Quote(s,rate){
 const e=eq17State(s),total=eq17Shares(e),idx=e.rounds.length,listed=s.works?.length||0;
 const raisedBefore=e.rounds.reduce((n,r)=>n+r.raised,0);
 // Deliberately not tied to cash: borrowed/invested funds cannot inflate the next quote.
 const pre=Math.min(1000000000,Math.round(100000+listed*35000+Math.max(0,eq17Profit(s))*.65+Math.max(0,Number(s.fans)||0)*7+raisedBefore*.40));
 const shares=Math.ceil(total*rate/(100-rate)),raised=Math.floor(pre*shares/total),left=idx?Math.max(0,13-(s.week-e.rounds[idx-1].week)):0;
 const reason=!eq17Rates.includes(rate)?'无效融资比例。':idx>=eq17Names.length?'八轮融资已全部完成。':left?'下一轮融资还需 '+left+' 周。':!listed&&rate!==10?'首款作品上市前，投资人只接受 10% 的种子轮。':!eq17Controlled(s)&&rate!==10?'投资人董事会只批准小额增发（10%）。':!Number.isSafeInteger(s.cash+raised)?'交易金额超出结算范围。':'';
 return {idx,pre,shares,raised,total,reason,after:eq17Pct(eq17Founder,total+shares)}
}
function eq17Issue(rate){
 if(typeof cap17Why==='function'&&cap17Why()){toast(cap17Why());return;}
 if(!eq17Rates.includes(rate))return;const q=eq17Quote(S,rate);
 if(q.reason){toast(q.reason);return}
 const warning=eq17Controlled(S)&&eq17Founder*2<=q.total+q.shares?' 本轮将失去创始人过半表决权，并受董事会限制。':'';
 if(!confirm('向'+eq17Names[q.idx]+'发行 '+fmt(q.shares)+' 股，工作室收到 '+money(q.raised)+'。创始人持股降至 '+q.after+'。'+warning+' 确认融资？'))return;
 const e=eq17State(S,true);e.rounds.push({week:S.week,rate,shares:q.shares,raised:q.raised});S.cash+=q.raised;
 log('股权融资 · '+eq17Names[q.idx]+' 注资 '+money(q.raised)+'；创始人持股 '+q.after);commit();if(typeof eq17Refresh==='function')eq17Refresh()
}
function eq17Dividend(s,rate){
 const e=eq17State(s),base=Math.max(0,Math.floor(Math.min(eq17Profit(s)-e.paid,s.cash-eq17Reserve(s),1000000000))),gross=Math.floor(base*rate/100),total=eq17Shares(e);
 const founder=Math.floor(gross*eq17Founder/total),wait=e.lastDiv?Math.max(0,13-(s.week-e.lastDiv)):0;
 const reason=!eq17PayoutRates.includes(rate)?'无效派息档位。':wait?'下一次分红还需 '+wait+' 周。':!eq17Controlled(s)&&rate>25?'投资人董事会只批准 25% 档分红。':!gross?'暂无可分红的作品利润，或现金未超过运营准备金。':!Number.isSafeInteger(e.paid+gross)?'交易金额超出结算范围。':'';
 return {base,gross,founder,others:gross-founder,reason}
}
function eq17Pay(rate){
 if(typeof cap17Why==='function'&&cap17Why()){toast(cap17Why());return;}
 if(!eq17PayoutRates.includes(rate))return;const d=eq17Dividend(S,rate);if(d.reason){toast(d.reason);return}
 if(!confirm('从公司现金派发 '+money(d.gross)+'：创始人个人获得 '+money(d.founder)+'，其他股东合计 '+money(d.others)+'。这笔钱将离开公司账户。确认分红？'))return;
 const e=eq17State(S,true);S.cash-=d.gross;e.paid+=d.gross;e.founderPaid+=d.founder;e.lastDiv=S.week;e.lastGross=d.gross;e.lastFounder=d.founder;
 log('公司分红 · 共 '+money(d.gross)+'；创始人实收 '+money(d.founder));commit();if(typeof eq17Refresh==='function')eq17Refresh()
}
function eq17Week(){} // Calendar-based cooldowns: no automatic transfers on reload/tick.
function eq17Panel(){
 const e=eq17State(),total=eq17Shares(e),controlled=eq17Controlled(),reserve=eq17Reserve(),base=eq17Dividend(S,25).base;
 let rows=e.rounds.map((r,i)=>'<div class="between"><span>'+eq17Names[i]+' · 第 '+r.week+' 周</span><b>'+fmt(r.shares)+' 股 / '+eq17Pct(r.shares,total)+'</b></div>').join('');
 let issue=eq17Rates.map(x=>{let q=eq17Quote(S,x);return '<div class="panel17"><b>出让约 '+x+'% · '+money(q.raised)+'</b><p>增发 '+fmt(q.shares)+' 股，创始人剩 '+q.after+'。</p>'+btn('确认方案','eq17Issue('+x+')','cta',!!q.reason)+(q.reason?tip(q.reason):'')+'</div>'}).join('');
 let payout=eq17PayoutRates.map(x=>{let d=eq17Dividend(S,x);return '<div class="panel17"><b>'+x+'% 档 · 共 '+money(d.gross)+'</b><p>创始人 '+money(d.founder)+' / 其他股东 '+money(d.others)+'</p>'+btn('派发股息','eq17Pay('+x+')','cta',!!d.reason)+(d.reason?tip(d.reason):'')+'</div>'}).join('');
 return '<h3>股权与董事会</h3><div class="between"><b>创始人 '+eq17Pct(eq17Founder,total)+'</b><span>'+fmt(eq17Founder)+' / '+fmt(total)+' 股</span></div>'+rows+tip(controlled?'创始人持股过半，保有经营控制权。':'创始人未过半：投资人董事会仅允许 10% 增发、25% 档分红；并购最多可动用超出周转金后现金的一半。')+
 '<h3>发行新股</h3>'+tip('融资直接增加公司现金，不必还本，但所有原股东会被稀释。每轮至少间隔 13 周；本轮投前估值 '+money(eq17Quote(S,10).pre)+'。')+issue+
 '<h3>现金分红</h3>'+tip('可分配 '+money(base)+'：只按已上市作品的累计回款减作品投入、减历次分红计算，且至少留下 '+money(reserve)+' 公司周转金。贷款或融资不计作作品利润；单次最多按十亿游戏币为基数。')+payout+
 '<h3>股东分配记录</h3><p>累计分红 '+money(e.paid)+' · 创始人个人累计实收 '+money(e.founderPaid)+' · 外部股东合计 '+money(e.paid-e.founderPaid)+'</p>'+tip(e.lastDiv?'最近一次：第 '+e.lastDiv+' 周派发 '+money(e.lastGross)+'，其中创始人 '+money(e.lastFounder)+'。':'尚未派息。个人股息单独记录，不会回流为公司资金。')
}
