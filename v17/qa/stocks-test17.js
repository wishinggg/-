(()=>{
 const original=S;
 const ok=(b,s)=>{if(!b)throw Error('stock test: '+s)};
 try{
  S=JSON.parse(JSON.stringify(S));S.cash=100000000;S.clock.job=null;S.world.event=-1;
  delete S.capital17;
  ok(stk17Value()===0&&S.capital17===undefined,'read-only empty value');
  const panel=stk17Panel(),b=stk17Book(),r=b.rows[0],p=r.p;
  ok(panel.includes(firms[0])&&panel.includes('stk17Order')&&stk17Valid(b),'panel+initial save');
  const initial=S.cash;
  ok(stk17Trade(0,'buy',100)&&r.qty===100&&initial-S.cash===100*p+stk17Fee(100*p),'purchase');
  const basis=r.basis;ok(stk17Value()===100*p&&r.basis===basis,'market value separate from cash');
  ok(!stk17Trade(0,'sell',110)&&!stk17Trade(0,'buy',1)&&!stk17Trade(0,'buy',NaN),'no short or fractional lot');
  ok(stk17Trade(0,'sell',30)&&r.qty===70&&r.basis===basis-Math.floor(.3*basis),'pro-rata cost');
  ok(stk17Trade(0,'sell',70)&&r.qty===0&&r.basis===0&&S.cash===initial+r.pnl&&r.pnl<0,'round trip net of fees');
  const c=S.cash;S.cash=0;ok(!stk17Trade(0,'buy',10)&&r.qty===0,'cash limit');S.cash=c;
  ok(stk17Trade(0,'buy',49900)&&!stk17Trade(0,'buy',10),'position cap');
  S.emp.firms[0].owned=true;
  const old=r.p;S.week++;stk17Week();ok(old===r.p&&!stk17Trade(0,'buy',10)&&stk17Trade(0,'sell',49900),'delisted unwind');
  const a=b.rows[1],prev=a.p;S.week++;stk17Week();const saved=JSON.stringify(b);stk17Week();
  ok(JSON.stringify(b)===saved&&a.prev===prev&&Math.abs(a.p-a.prev)<=Math.max(1,Math.floor(.12*prev)),'single bounded settlement');
  for(let i=0;i<15;i++){S.week++;stk17Week()}ok(a.trail.length===8&&stk17Valid(JSON.parse(JSON.stringify(b))),'history bound and valid save');
  S.world.event=0;ok(!stk17Trade(1,'buy',10),'locked during event');S.world.event=-1;
  const bad=JSON.parse(JSON.stringify(b));bad.rows[0].basis=-10;ok(!stk17Valid(bad),'reject corrupt basis');
  return '股票：买卖、成本、费用、市值、持仓上限、并购退出、周行情、存档校验与事件锁均通过。'
 }finally{S=original}
})()
