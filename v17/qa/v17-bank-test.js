(()=>{
  const check=(x,msg)=>{if(!x)throw Error(msg)}, bal=()=>S.capital17?.banking?.loan;
  check(bn17Valid(S)&&!bal(),'legacy');check(bn17Limit()===15000,'opening limit');
  check(bn17Panel().includes('签约并放款'),'origin panel');
  const cash=S.cash;bn17Borrow(16000,13);bn17Borrow(-5000,13);bn17Borrow(5000,5);check(S.cash===cash,'invalid offers');
  bn17Borrow(15000,13);check(S.cash===cash+15000&&bn17Valid(S),'open loan');
  bn17Borrow(5000,13);check(S.cash===cash+15000,'one active');
  bn17Week();check(S.cash===cash+15000,'no opening charge');
  const first=S.cash;S.week++;bn17Week();
  const scheduled=Math.floor(15000/13),dueInterest=Math.ceil(15000*800/520000);
  check(first-S.cash===scheduled+dueInterest&&bal().left===15000-scheduled&&bn17Valid(S),'contract payment');
  const held=S.cash;bn17Week();check(S.cash===held,'weekly idempotence');
  S.cash=100;S.week++;bn17Week();check(bal().late&&bal().interest>0&&S.cash===100&&bn17Valid(S),'delinquency/reserve');
  const debt=bal().left,accrual=bal().interest;bn17Repay(true);check(debt===bal().left&&S.cash===100,'no forced overdraft');
  bn17Repay(false);check(S.cash===0&&bal().left===debt-(100-accrual)&&bn17Valid(S),'partial arrears');
  const restored=JSON.parse(JSON.stringify(S));check(bn17Valid(restored),'load');restored.capital17.banking.loan.term=14;check(!bn17Valid(restored),'reject corrupt');
  S.week+=60;bn17Week();let interest=bal().interest;S.week++;bn17Week();check(interest===bal().interest&&bn17Valid(S),'no extra interest after maturity');
  S.cash=100000;const closing=bal().left+bal().interest;bn17Repay(true);check(!bal()&&S.cash===100000-closing&&bn17Valid(S),'close delinquent loan');
  bn17Borrow(5000,52);check(!bal(),'credit freeze');S.week+=4;bn17Borrow(5000,52);
  check(bal()&&bal().bp===1200&&bn17Valid(S),'credit resumed');bn17Repay(true);check(!bal()&&bn17Valid(S),'early payoff');
  bn17Borrow(5000,26);const open=S.week;for(let w=1;w<=26;w++){S.week=open+w;bn17Week();check(bn17Valid(S),'normal roll week '+w)}
  check(!bal()&&S.capital17.banking.blockedUntil===S.week,'normal maturity');
  return 'banking: limits, all 3 terms, fixed APR, no-free-money, idempotence, arrears, partials, maturity, freeze, payoff, save checks passed';
})()
