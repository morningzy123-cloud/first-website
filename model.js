
/* Display policy shared by the briefing, market, comparison and model pages. */
const DB=window.MB_DATA,RAD=window.MB_RADAR_DATA;
const src=new Map(DB.sources.map(s=>[s.id,s]));
const markets=[
 {code:'MX',name:'墨西哥',en:'Mexico',xy:[-102.22,23.9]},
 {code:'SA',name:'沙特阿拉伯',en:'Saudi Arabia',xy:[44.64,24.09]},
 {code:'AE',name:'阿联酋',en:'UAE',xy:[54.3,23.7]},
 {code:'KZ',name:'哈萨克斯坦',en:'Kazakhstan',xy:[68.7,49.05]}
];
const market=k=>markets.find(m=>m.code===k);
const byId=id=>DB.vehicles.find(v=>v.id===id);
const fleet=k=>DB.competitorPools.find(p=>p.marketCode===k).entries.map(e=>({...byId(e.vehicleId),suggested:e.decisionStatus==='suggested'}));
const fullName=v=>v.model.startsWith(v.brand)?v.model:v.brand+' '+v.model;
function core(k){
 const card=DB.globalOverview.countryCards.find(c=>c.marketCode===k);
 return [card.importantMarketNews,DB.markets.find(m=>m.code===k).basics.taxImportAndPolicy,card.importantCompetitorAction];
}
const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
const today=()=>calendar.format(new Date());
const day=x=>x?String(x).slice(0,10):'';
const age=x=>x?(Date.parse(today())-Date.parse(day(x)))/86400000:Infinity;
const dateOf=x=>day(x?.observedAt||x?.verifiedAt||x?.eventDate||x?.activityDate||x?.date);
const recent=(x,days=30)=>age(x)>=0&&age(x)<=days;
const evidence=x=>!!x?.sourceIds?.length&&x.sourceIds.every(id=>/^https?:\/\//i.test(src.get(id)?.url||''));
const verified=x=>x?.status==='confirmed'&&evidence(x);
function endDate(x){
 if(x?.validTo)return x.validTo;
 const mentioned=x?.conclusion?.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*日截止/);
 if(mentioned&&x.verifiedAt&&Number(mentioned[1])===Number(day(x.verifiedAt).slice(5,7)))return day(x.verifiedAt).slice(0,8)+mentioned[2].padStart(2,'0');
 const s=[x?.condition,x?.conditions,x?.description,x?.note].join(' ');
 const m=s.match(/(?:活动至|截至|至)\s*(\d{4}-\d\d-\d\d)/);
 if(m)return m[1];
 const n=s.match(/活动至\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
 return n&&x.eventDate?x.eventDate.slice(0,4)+'-'+n[1].padStart(2,'0')+'-'+n[2].padStart(2,'0'):'';
}
const expired=x=>!!endDate(x)&&age(endDate(x))>0;
const active=x=>verified(x)&&!x.scopeUnclear&&!!x.validTo&&age(x.validTo)<=0&&(!x.validFrom||age(x.validFrom)>=0)&&recent(dateOf(x));
const timed=x=>expired(x)?'已结束':age(x.validFrom)<0?'未开始':active(x)?'有效期内':!x.validTo?'有效期待核实':'待复核';
const qualified=f=>/未列明具体车型|未给出明确活动|未说明适用车型/.test([f.value,f.note].join(' '));
const factState=x=>expired(x)?'已结束':!recent(x?.verifiedAt)?'待复核':!verified(x)||qualified(x)?'范围待核实':'已核验';
const priceTypes={
 manufacturer_list_price:'厂商指导价',manufacturer_msrp:'厂商建议价',official_retail_price_incl_shipping:'官方零售价（含运费）',
 official_list_price:'官方标价',official_configurator_price:'官网配置器价',official_retail_price:'官方零售价',
 brand_website_promotional_price:'官网优惠价',promotion:'经销商活动价',dealer:'经销商报价'
};
const priceLabel=p=>p.requiresCredit||/需.*首付.*信贷审批/.test(p.condition||'')?'金融条件价':priceTypes[p.priceType]||'其他报价';
const regular=p=>Object.hasOwn(priceTypes,p.priceType)&&!['brand_website_promotional_price','promotion','dealer'].includes(p.priceType)&&!p.requiresCredit;
function variant(p){
 const id=p.variantId||'';
 if(/current-base|config-unspecified/.test(id))return '官网起价 · 版本未标明';
 if(/^[a-z0-9-]+-(kz|mx|sa|ae)-/.test(id))return id.replace(/^.+?-(kz|mx|sa|ae)-/,'').replaceAll('-',' ').toUpperCase();
 return id.replace(/– precio especial/i,'').trim()||'版本未标明';
}
const quotes=v=>v.prices.map(i=>i.price).filter(p=>Number.isFinite(p.amount)).sort((a,b)=>dateOf(b).localeCompare(dateOf(a))||a.amount-b.amount);
const baseline=v=>quotes(v).find(p=>regular(p)&&verified(p)&&!expired(p)&&age(dateOf(p))>=0&&(!p.validFrom||age(p.validFrom)>=0));
const priceState=p=>regular(p)||p.priceType==='dealer'?(!verified(p)?'待核实':expired(p)?'已失效':!recent(dateOf(p))?'历史记录':'核验记录'):timed(p);
const sales=v=>(v.salesRecords||[]).map(r=>r.volume).filter(r=>verified(r)&&Number.isFinite(r.value)&&r.period<=today().slice(0,7)).sort((a,b)=>b.period.localeCompare(a.period));
const sale=v=>sales(v)[0];
const allOffers=v=>[...(v.financeOffers||[]),...(v.marketingActivities||[]),...(v.researchV2?.dealerOffers||[]),...quotes(v).filter(p=>!regular(p))];
const validOffer=v=>allOffers(v).find(active);
const promoText=v=>validOffer(v)?'已核验活动':allOffers(v).some(x=>!expired(x))?'有效期待核实':allOffers(v).length?'仅历史活动':'暂无有效记录';
const latest=()=>DB.lastUpdate?.asOf||day(DB.generatedAt);
const todayShanghai=today;
 const activeOffer = item => (!item.validFrom || item.validFrom <= today()) && (!item.validTo || item.validTo >= today());
 function signalCategory(item) {
  const text = `${item.title || ''} ${item.description || ''}`;
  if (/免息|折扣|优惠|奖励|月供|首付|offer|金融|价格/i.test(text)) return '重大营销动作';
  if (/上市|发布|推出|launch|首发|新款/i.test(text)) return '新车 / 上市动作';
  if (/政策|关税|法规|准入|税/i.test(text)) return '国家政策变化';
  return '竞品重大动作';
}


 function highValueSignals() {
  const collected = Array.isArray(DB.globalOverview.highValueSignals) ? [...DB.globalOverview.highValueSignals] : [];
  if (!Array.isArray(DB.globalOverview.highValueSignals)) {
  for (const vehicle of DB.vehicles || []) {
    const events = [...(vehicle.recentEvents || []), ...(vehicle.marketingActivities || [])];
    for (const event of events) collected.push({
      marketCode: vehicle.marketCode,
      brand: vehicle.brand,
      model: vehicle.model,
      category: signalCategory(event),
      title: event.title,
      summary: event.description || event.whyItMatters || event.conditions,
      date: event.eventDate || event.validFrom || event.validTo || '',
      sourceIds: event.sourceIds || []
    });
  }
  }
  const seen = new Set();
  const today = todayShanghai();
  const cutoff = new Date(Date.parse(today) - 30 * 86400000).toISOString().slice(0, 10);
  return collected
    .filter(item => item.title && item.status !== 'unconfirmed' && item.date >= cutoff && item.date <= today && activeOffer(item) && !seen.has(item.title) && seen.add(item.title))
    .sort((a, b) => (b.importance || 3) - (a.importance || 3) || (b.date || '').localeCompare(a.date || ''))
    .slice(0, 4);
}


 const signals=highValueSignals;
 function reportConfidence() {
  const facts = [];
  for (const market of DB.markets || []) {
    const card = DB.globalOverview.countryCards.find(card=>card.marketCode===market.code);
    facts.push(card?.importantMarketNews, card?.importantCompetitorAction, market.basics?.taxImportAndPolicy);
  }
  const valid = facts.filter(fact => fact && fact.status !== 'not_found');
  if (!valid.length) return { score: 0, completeness: 0, tone: 'caution', label: '暂无可评估事实', updatedAt: '待更新' };
  const sources = src;
  const evidenceScore = valid.reduce((sum, fact) => {
    const status = fact.status === 'confirmed' ? .95 : fact.status === 'unconfirmed' ? .45 : .1;
    const sourceQuality = (fact.sourceIds || []).map(id => sources.get(id)?.sourceType).map(type =>
      /^official|government|regulator|customs|statistical/.test(type || '') ? 1
        : /association|carrier/.test(type || '') ? .85
        : /news|industry/.test(type || '') ? .65 : .45);
    const source = sourceQuality.length ? Math.max(...sourceQuality) : .1;
    const ageDays = fact.verifiedAt ? (Date.now() - Date.parse(fact.verifiedAt)) / 86400000 : Infinity;
    const freshness = ageDays <= 7 ? 1 : ageDays <= 30 ? .8 : .55;
    return sum + status * .45 + source * .4 + freshness * .15;
  }, 0) / valid.length;
  const vehicles = DB.vehicles || [];
  const coveredModules = vehicles.reduce((sum, vehicle) => sum
    + Number(Boolean(vehicle.prices?.length))
    + Number(Boolean(vehicle.salesRecords?.length))
    + Number(Boolean(vehicle.researchV2?.officialSpecifications?.length || vehicle.specifications?.length))
    + Number(Boolean(vehicle.researchV2?.dealerOffers?.length || vehicle.financeOffers?.length || vehicle.marketingActivities?.length || vehicle.recentEvents?.length))
    + Number(Boolean(vehicle.researchV2?.consumerFeedback?.sampleSize)), 0);
  const shippingTracks = 3; // 墨西哥、沙特、阿联酋的路线周期均等待研究报告补充。
  const completedShippingTracks = (DB.markets || []).filter(market => market.researchV2?.shippingRoutes?.length).length;
  const completeness = Math.round(((coveredModules + completedShippingTracks) / (vehicles.length * 5 + shippingTracks)) * 100);
  const score = Math.max(0, Math.min(95, Math.round(evidenceScore * 100)));
  const dates = valid.map(fact => fact.verifiedAt).filter(Boolean).sort().reverse();
  return { score, completeness, tone: score > 80 ? 'good' : score >= 60 ? 'standard' : 'caution', label: score > 80 ? '较高可信' : score >= 60 ? '基础可用' : '仍需补强', updatedAt: dates[0]?.slice(0, 10) || '待更新' };
}


 function quality(){
 const facts=markets.flatMap(m=>core(m.code)).filter(x=>x&&x.status!=='not_found');
 const {score,completeness:complete}=reportConfidence();
 return {score,complete,total:facts.length,old:facts.filter(f=>!recent(f.verifiedAt)).length}
 }
 function routeFor(k){
 const c=RAD.countries.find(x=>x.code===k),r=RAD.routes.find(x=>x.id===c.defaultRouteId);
 return {c,r,...MB_RADAR.stageSummary(r)};
}

