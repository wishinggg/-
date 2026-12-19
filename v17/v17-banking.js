// V1.7 游戏内银行。金额单位为整元；合同固定利率；还款通过原有现金流水记账。
function bn17Data(){
  S.capital17??={};return S.capital17.banking??={schema:1,loan:null,blockedUntil:0,lastClosed:0};
}
function bn17Valid(o){
  if(!o||typeof o!=='object')return false;
  const c=o.capital17;if(c===undefined)return true;
  if(c===null||typeof c!=='object'||Array.isArray(c))return false;
  const b=c.banking;if(b===undefined)return true;
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  if(!b||typeof b!=='object'||Array.isArray(b)||b.schema!==1||!nat(b.lastClosed)||b.lastClosed>o.week||!nat(b.blockedUntil)||b.blockedUntil>b.lastClosed+4||(!b.lastClosed&&b.blockedUntil!==0))return false;
  const l=b.loan;if(l===null)return true;
  if(!l||typeof l!=='object'||Array.isArray(l)||![13,26,52].includes(l.term)||![800,1000,1200].includes(l.bp)||l.bp!==bn17Rate(l.term))return false;
  if(!nat(l.start)||l.start<1||l.start<b.lastClosed||l.start<b.blockedUntil||!nat(l.last)||l.last<l.start||l.last>o.week||!nat(l.amount)||l.amount<5000||l.amount>2000000||l.amount%1000!==0)return false;
  if(!nat(l.left)||l.left===0||l.left>l.amount||!nat(l.interest)||typeof l.late!=='boolean')return false;
  const periods=Math.min(l.term,l.last-l.start),scheduled=Math.floor(l.amount*periods/l.term);
  return l.left>=l.amount-scheduled&&l.interest<=periods*Math.ceil(l.amount*l.bp/520000);
}
function bn17Rate(n){return n===13?800:n===26?1000:1200}
function bn17Limit(){
  // Loan proceeds, dividends and equity sales do not increase this limit.
  const works=Math.min(100,S.works.length),fans=Math.min(1000000,Math.max(0,S.fans));
  return Math.min(2000000,15000+works*10000+Math.floor(fans/1000)*1000+S.room*20000);
}
function bn17Due(l,w){return Math.max(0,l.left-l.amount+Math.floor(l.amount*Math.min(l.term,Math.max(0,w-l.start))/l.term))}
function bn17Charge(l,k){return k*Math.ceil(l.left*l.bp/520000)}
function bn17Close(b,l){b.lastClosed=S.week;b.blockedUntil=S.week+(l.late?4:0);b.loan=null;log('银行贷款已结清'+(l.late?'；有逾期记录，4 周后恢复授信。':'。'))}
function bn17Pay(b,p,i,available){
  const l=b.loan,paidI=Math.min(i,available),paidP=Math.min(p,available-paidI),total=paidI+paidP;
  if(total){S.cash-=total;l.interest-=paidI;l.left-=paidP}
  if(!l.left&&!l.interest)bn17Close(b,l);
  return total;
}
function bn17Week(){
  const b=S.capital17?.banking,l=b?.loan;if(!l||S.week<=l.last)return;
  const periods=Math.max(0,Math.min(S.week,l.start+l.term)-Math.min(l.last,l.start+l.term));
  l.interest+=bn17Charge(l,periods);l.last=S.week;
  const p=bn17Due(l,S.week),sum=p+l.interest,available=Math.max(0,Math.floor(S.cash-cost()));
  if(available<sum&&!l.late){l.late=true;log('银行还款不足：欠款顺延、不计罚息；结清后暂停授信 4 周。')}
  const paid=bn17Pay(b,p,l.interest,available);if(paid)log('银行自动还款 '+money(paid));
}
function bn17Refresh(){commit();const el=document.getElementById('bn17-bank');if(el)el.outerHTML=bn17Panel()}
function bn17Borrow(amount,term){
 if(typeof cap17Why==='function'&&cap17Why()){toast(cap17Why());return;}
  if(!Number.isSafeInteger(amount)||amount<5000||amount>bn17Limit()||amount%1000||![13,26,52].includes(term))return;
  const b=bn17Data();if(b.loan||S.week<b.blockedUntil)return;
  b.loan={amount,left:amount,term,bp:bn17Rate(term),start:S.week,last:S.week,interest:0,late:false};
  S.cash+=amount;log('银行放款 '+money(amount)+' · '+term+' 周 · 固定年利率 '+(b.loan.bp/100)+'%');bn17Refresh();
}
function bn17Repay(full){
 if(typeof cap17Why==='function'&&cap17Why()){toast(cap17Why());return;}
  const b=S.capital17?.banking,l=b?.loan;if(!l)return;
  const p=full?l.left:bn17Due(l,S.week),sum=p+l.interest,avail=Math.max(0,Math.floor(S.cash));
  if(!sum||!avail||(full&&avail<sum))return;
  const paid=bn17Pay(b,p,l.interest,avail);if(paid)log('银行主动还款 '+money(paid));bn17Refresh();
}
function bn17Panel(){
  const b=S.capital17?.banking||{blockedUntil:0},l=b.loan,limit=bn17Limit();let ui;
  if(!l){
    const cap=limit,amts=[...new Set([5000,Math.max(5000,Math.floor(cap/2000)*1000),cap])],wait=Math.max(0,b.blockedUntil-S.week);
    ui=rows18([['信用额度',money(cap)],['当前状态',wait?'暂停授信 · 剩余 '+wait+' 周':'可申请 · 最多一笔在贷']])+tip('初始额度 ¥15,000。发行作品、积累粉丝或升级办公场地可提高额度，借款本身不会提高额度。')+
    '<label>借款金额 <select id="bn17-amount">'+amts.map(a=>'<option value="'+a+'">'+money(a)+'</option>').join('')+'</select></label> <label>还款期 <select id="bn17-term">'+[13,26,52].map(t=>'<option value="'+t+'">'+t+' 周 · 年利率 '+(bn17Rate(t)/100)+'%</option>').join('')+'</select></label>'+
    btn('签约并放款',"bn17Borrow(+document.getElementById('bn17-amount').value,+document.getElementById('bn17-term').value)",'cta',!!wait);
  }else{
    const p=bn17Due(l,S.week),over=p+l.interest,close=l.left+l.interest,age=S.week-l.start;
    const next=bn17Due(l,S.week+1)+l.interest+(age<l.term?bn17Charge(l,1):0);
    ui=rows18([['合同金额 / 期限',money(l.amount)+' / '+l.term+' 周'],['固定年利率',(l.bp/100)+'%'],['剩余本金',money(l.left)],['本周未付（含息）',money(over)],['下周应付（含欠款）',money(next)],['剩余期限',Math.max(0,l.term-age)+' 周'],['还款记录',l.late?'曾逾期 · 结清后暂停授信 4 周':'正常']])+
    btn('补缴欠款',"bn17Repay(false)",'alt',!over||S.cash<1)+btn('提前结清 '+money(close),"bn17Repay(true)",'cta',S.cash<close);
  }
  return '<section id="bn17-bank"><h3>工作室银行</h3>'+ui+tip('每周等额本金，利息按剩余本金 × 年利率 ÷ 52 向上取整。自动扣款保留一周房租和工资，先息后本；未付顺延，不收复利或罚金。到期停止计息。可随时提前结清，不收未来利息。')+'</section>';
}
