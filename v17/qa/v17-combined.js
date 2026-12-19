(()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)};
 const old=JSON.parse(JSON.stringify(S));ok(worldValid(old),'legacy v1.5/v1.6 shape accepted');validate244(old);
 for(const [idx,label] of [[0,'投资组合'],[1,'工作室银行'],[2,'股权与董事会']]){
  cap17Open(idx);ok($('dlg').innerHTML.includes(label),'capital tab '+label);
 }
 S.clock.job='rest';const held=S.cash;const prev=JSON.stringify(S.capital17);
 cap17Open(0);ok($('dlg').innerHTML.includes('请先处理'),'capital event/clock lock shown');
 bn17Borrow(5000,13);eq17Issue(10);stk17Trade(0,'buy',10);
 ok(S.cash===held&&JSON.stringify(S.capital17)===prev,'locked week closes all money events');S.clock.job='';
 bn17Borrow(5000,13);ok(S.capital17.banking.loan.left===5000,'bank loan originated');
 S.cash=80000;const w=S.week;tick();
 ok(S.week===w+1,'native weekly clock advanced');
 ok(S.capital17.stocks.week===S.week&&S.capital17.banking.loan.left<5000,'native tick updates quotes and deducts installment');
 const round=JSON.parse(JSON.stringify(S));ok(worldValid(round),'combined capital save reloads');
 round.capital17.stocks.week=S.week+1;ok(!worldValid(round),'future quotations rejected');
 return 'Finance hub tab routing, transaction lock, native weekly settlement and v1.6/combined saves passed.';
})()
