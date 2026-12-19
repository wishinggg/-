(()=>{
 const check=(cond,label)=>{if(!cond)throw Error('Studio95 engine: '+label)};
 const baseline=S;try{
 S=JSON.parse(JSON.stringify(baseline));init24(S);S.week=42;
 const i=0,b=S.biz24[i],firm=S.emp.firms[i];
 firm.owned=false;b.cash=200000000;b.tech=1;b.until=0;b.next=42;b.plan=null;
 S.lab.versions=[{name:'Test V1',lv:Array(paths.length).fill(2),license:true,kind24:3,offer16:1}];
 check(validLic16(S),'old save without tech16 accepted');
 const offer=quoteHybrid16(i),full=offer24(i,1);
 check(offer.mode===0&&offer.pct16===2&&offer.fee===Math.round(full.fee*.45),'hybrid upfront');
 const extraFee=Math.round(offer.fee/5),q=Object.assign({},spec(0,0,0),{deal24:offer,platform:0,budget:0,tech:0,style:0,genre:0,theme:0}),std=Object.assign({},q,{deal24:Object.assign({},offer,{pct16:undefined})});
 check(platformFee16(q)===extraFee&&platformFee16(std)===0,'contract scope: first platform included, only hybrid adds platform fee');
 check(portTerms13(q,0,true).cost-portTerms13(std,0,true).cost===extraFee,'port quote adds exact engine scope charge');
 check(prep13({...q,sync13:[0,1]}).fee-prep13({...std,sync13:[0,1]}).fee===2*extraFee,'each sync target billed once');
 check(keep24({deal24:offer})===.98,'hybrid forecast');
 const cfg={deal24:offer};check(royalty24(cfg,1000)===980&&cfg.royalties24===20,'hybrid realized 2%');
 check(royalty24({deal24:offer24(i,0)},1000)===950,'v1.5 share still 5%');
 check(reprice16(offer).pct16===2,'hybrid survives specification edits');
 b.until=43;check(reprice16(offer).mode===2,'active annual entitlement wins');b.until=0;
 const prevCash=S.cash,quote=policyPartner16(i,42);
 campaign24(i);
 const c=licences16()[0];
 check(c&&c.firm===i&&c.used===1&&c.tier===1&&c.upfront===quote.price&&S.cash-prevCash===quote.price,'actual AI signed and transferred upfront');
 check(b.plan.contract16===c.id&&b.plan.ver===1,'actual campaign references contract');
 S.lab.versions.push({name:'Test V2',lv:Array(paths.length).fill(3),license:false});
 const old=policyPartner16(i,43);check(old.ver===1&&old.price===0&&old.old===c,'unused rights survive upgrade');
 check(usePartner16(i,43,old)===c.id&&policyPartner16(i,43).available,'second title entitlement');
 usePartner16(i,44,policyPartner16(i,44));check(!policyPartner16(i,45).available,'project cap');
 check(activePartner16(i,c.end-1)===c&&!activePartner16(i,c.end),'exclusive expiry');
 check(policyPartner16(i,c.end).kind===0,'no new grant after licence expires on withdrawn engine');
 const cash=S.cash;const title={client24:{kind:3,ver:1,contract16:c.id,units16:0},owner:i,sales:100};
 accruePartner16(title);check(S.cash-cash===72&&c.accrued===72&&c.paid===72,'3% of 24 per copy');
 accruePartner16(title);check(S.cash-cash===72,'no duplicate payout');
 S.week=c.end+8;b.cash=0;title.sales+=50;accruePartner16(title);check(c.accrued===108&&c.paid===72,'post-expiry long tail accrues without cash');
 b.cash=12;collectPartner16(c);check(c.paid===84&&b.cash===0,'arrears collection bounded');
 b.cash=100;collectPartner16(c);check(c.paid===108&&S.cash===cash+108,'deferred royalty transferred once');
 S.world.games.push(title);
 check(validLic16(JSON.parse(JSON.stringify(S))),'new fields round-trip');
 title.client24.units16=title.sales+1;check(!validLic16(S),'reject impossible cumulative receipt');
 return 'v1.6 engine integration passed: legacy rules, hybrid quote/forecast, AI signing, contract lock, caps, expiry, royalties and arrears, save validation.';
 }finally{S=baseline}
})()
