
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const app=$('#app'),panel=$('#panel'),esc=x=>String(x??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 arrow:'M4 12h16m-7-7 7 7-7 7',external:'M5 19 19 5M6 5h13v13',down:'M5 9l7 7 7-7',back:'M20 12H4m7-7-7 7 7 7',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',pause:'M9 5v14M15 5v14',play:'M7 4v16l13-8Z',
 reset:'M4 11a8 8 0 1 1 2 7M3 4v7h7',compare:'M9 4H4v16h5M15 4h5v16h-5M12 2v20',shield:'M12 2 3.5 5.6V12q0 5.7 8.5 10 8.5-4.3 8.5-10V5.6ZM8.7 11.4l2.2 2.3 4.6-4.8',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',close:'m6 6 12 12M18 6 6 18',up:'M12 20V4M5 11l7-7 7 7',
 car:'M4 10l2.1-5h11.8l2.1 5M2 16v-4l2-2h16l2 2v4H2ZM5 16v3m14-3v3M5 13h2m10 0h2',
 pin:'M19 10q0 4-7 12-7-8-7-12a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 pulse:'M2 12h5l3-9 4 18 3-9h5',ship:'m2 14 10-4 10 4-3 5H5ZM6 12V6h12v6M9 6V3h6v3M2 22h20',
 paper:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
 plus:'M4 12h16M12 4v16',bars:'M4 19V9m6 10V4m6 15v-7m5 7H2',minus:'M4 12h16'
};
function icon(n,size=18){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n==='pause'?3:1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`}
const fmt=x=>Number.isFinite(x)?x.toLocaleString('en-US',{maximumFractionDigits:2}):'—';
const money=p=>p&&Number.isFinite(p.amount)?(p.currency==='MXN'?'MX$':esc(p.currency)+' ')+fmt(p.amount):'待核实';
const dotted=d=>esc(day(d).replaceAll('-','.'));
const tag=(label,tone='')=>`<span class="tag ${tone}">${esc(label)}</span>`;
const badge=s=>tag(s,['已核验','核验记录','有效期内'].includes(s)?'ok':/待/.test(s)?'warn':'');
function links(x,label='来源'){
 const ids=[...new Set(x?.sourceIds||[])].filter(id=>/^https?:\/\//.test(src.get(id)?.url||''));
 if(!ids.length)return '';
 return `<span class="refs">${ids.map((id,i)=>{const s=src.get(id);return `<a target="_blank" rel="noreferrer noopener" href="${esc(s.url)}" title="${esc(s.publisher+' · '+s.title)}" aria-label="${esc(s.publisher+' '+s.title)}">${i?i+1:esc(label)+(ids.length>1?' 1':'')} ${icon('external',12)}</a>`}).join('')}</span>`
}
function heading(t,aside='',id=''){return `<div class="sectionhead" id="${id}"><h2>${t}</h2>${aside}</div>`}
function roundMap(k){
 const g=MB_COUNTRY_SHAPES.find(c=>c.code===k).geometry,rings=g.type==='Polygon'?g.coordinates:g.coordinates.flat(),pts=rings.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs),y=Math.max(...ys),c=Math.cos((y+Math.min(...ys))*Math.PI/360);
 const w=(Math.max(...xs)-x)*c,h=y-Math.min(...ys),r=Math.min(139/w,83/h),id='mini'+k;
 const d=rings.map(ring=>'M'+ring.map(([u,v])=>[(77+((u-x)*c-w/2)*r).toFixed(1),(47+(y-v-h/2)*r*.83).toFixed(1)].join(',')).join('L')+'Z').join('');
 return `<svg class="miniMap" viewBox="0 0 154 104" aria-hidden="true"><defs><linearGradient id="g${k}" x1=".26" y1="0" x2=".74" y2="1"><stop stop-color="#ecf6ff"/><stop offset=".55" stop-color="#bddaff"/><stop offset="1" stop-color="#7aafff"/></linearGradient><path id="${id}" d="${d}"/></defs>
 <g transform="rotate(-9 77 50)">${[7,6,5,4,3,2,1].map(i=>`<use href="#${id}" y="${i}" fill="${i>4?'#5d91e4':'#8ebaff'}"/>`).join('')}<use href="#${id}" fill="url(#g${k})" stroke="white" stroke-width="1"/></g></svg>`
}
function card(m){
 const f=core(m.code)[0],list=fleet(m.code);
 return `<article class="mcard" data-placecode="${m.code}">
 ${roundMap(m.code)}<small>${m.code} &nbsp; / &nbsp; ${m.en.toUpperCase()}</small>
 <h3><a class="stretch" href="#/market/${m.code}">${m.name}</a></h3>
 <p>${esc(f.conclusion)}</p>
 <div class="mcfoot"><span>${icon('car',16)} ${list.length} 款${list.every(v=>v.suggested)?'建议':''}竞品</span>${links(f)}<b>${icon('arrow',17)}</b></div>
 </article>`
}
function findings(filter='全部'){
 const news=signals().map(x=>({...x,kind:'重大情报',link:'#/market/'+x.marketCode}));
 const rows=markets.flatMap(m=>core(m.code).map((f,i)=>({...f,marketCode:m.code,kind:['市场变化','政策环境','竞品动作'][i],date:day(f.verifiedAt),title:qualified(f)?f.value:f.conclusion,summary:f.value,link:'#/market/'+m.code}))).sort((a,b)=>b.date.localeCompare(a.date));
 const data=[...news,...rows].filter(x=>filter==='全部'||x.kind===filter);
 return `<div class="briefnote">${icon('clock',15)} ${!signals().length?'近 30 天暂无仍在有效期内的已核验重大情报。':''}以下按核验日期回看，未更新的项目仍需复核。</div>`+data.map(x=>`<article class="brrow">
 <div class="brmeta"><b>${market(x.marketCode)?.name||esc(x.marketCode)}</b><span>${esc(x.kind)}</span></div>
 <div><a class="brtitle" href="${x.link}">${esc(x.title)} ${icon('arrow',15)}</a>${x.kind==="重大情报"?"<p>"+esc(x.summary)+"</p>":""}<div class="meta">${dotted(x.date)} ${badge(factState(x))} ${links(x,'依据')}</div></div></article>`).join('');
}
function overview(){
 const q=quality();
 app.innerHTML=`<section id="air"><div class="wrap airbody">
 <div class="world" aria-label="拖动地球，点击国家进入市场。连线仅示意市场位置。"><canvas class="layer sky"></canvas><canvas class="earth"></canvas><canvas class="layer light"></canvas><div class="places"></div></div>
 <div class="cover">
 <div class="cap"><i></i> C-CLASS SEDAN <em>/</em> INTELLIGENCE</div>
 <h1>全球市场情报<span>.</span></h1>
 <div class="stamp">${icon('clock',16)} 数据更新于 ${dotted(latest())} ${!recent(latest(),7)?tag('待周更复核','warn'):''}</div>
 <div class="numbers">${[[markets.length,'重点市场','market/MX'],[DB.vehicles.length,'竞品档案','compare/MX'],[RAD.countries.length,'出口目的地','radar']].map(([n,label,url])=>`<a href="#/${url}"><strong>${String(n).padStart(2,'0')}</strong><span>${label}</span></a>`).join('')}</div>
 <div class="actions"><button class="primary" data-jump="brief">查看情报简报 ${icon('arrow')}</button><a class="secondary" href="#/compare/MX">${icon('compare')} 竞品对比</a></div>
 </div><div class="geoctrl"><span>拖动地球 · 点击市场</span><button id="oc-play"></button><button id="oc-reset" title="复位地球" aria-label="复位地球">${icon('reset',17)}</button></div>
 </div></section>
 <div class="wrap landing">${heading('重点市场',`<a class="textlink" href="#/radar">${icon('ship',17)} 出口风险雷达 ${icon('arrow',17)}</a>`)}
 <div class="mcgrid">${markets.map(card).join('')}</div>
 <div class="below"><section>${heading('情报简报',`<div class="filters">${['全部','竞品动作','政策环境','市场变化'].map((x,i)=>`<button aria-pressed="${!i}" data-filter="${x}">${x}</button>`).join('')}</div>`,'brief')}
 <div class="briefs panel">${findings()}</div></section>
 <aside>${heading('研究质量',`<button class="textlink" data-quality>评分依据 ${icon('external',14)}</button>`)}<div class="panel scorebox">${scores(q)}
 <div class="minor">最近一次更新　${dotted(latest())}</div></div>
 <a class="report" href="reports/sunny-benchmark-mx.html" data-report><small>BENCHMARK &nbsp; / &nbsp; MX</small><h3>SUNNY 专项对标 ${icon('external')}</h3><span>查看墨西哥市场专项报告</span><em>概念车示意</em></a></aside></div>
 </div>`;
 globe=startGlobe($('#air'),[...markets,{code:'CN',name:'天津',xy:RAD.origin.coords}],k=>location.hash=k==='CN'?'#/radar':'#/market/'+k);
 for(const c of $$('.mcard')){let timer;c.onpointerenter=e=>{if(e.pointerType==='mouse')timer=setTimeout(()=>globe?.focus(c.dataset.placecode),200)};c.onpointerleave=()=>{clearTimeout(timer);globe?.resume()}}
}
function scores(q){
 return [[q.score,'核心摘要可信度'],[q.complete,'竞品资料完整度']].map(([v,s],i)=>`<div class="meter"><div>${s} <b>${v}%</b></div><div><i style="width:${v}%;background:${!i&&v>80?'#0b9874':'#316df5'}"></i></div></div>`).join('')+`<div class="agebox">${icon('clock',17)} <span>${q.total} 条摘要中，${q.old} 条超过 30 天未复核</span></div>`
}


function tabs(code,where){
 return `<div class="subnav"><div class="tabs">${markets.map(m=>`<a href="#/${where}/${m.code}" aria-current="${code===m.code?'page':'false'}">${m.name}</a>`).join('')}</div><a class="textlink" href="#/${where==='compare'?'market':'compare'}/${code}">${icon(where==='compare'?'globe':'compare',16)} ${where==='compare'?'市场报告':'对比竞品'}</a></div>`;
}
function infoCard(f,i){
 return `<article class="panel fact"><div class="facthead"><span>${icon(['bars','shield','pulse'][i])}${['市场变化','政策环境','竞品动作'][i]}</span>${badge(factState(f))}</div>
 <h3>${esc(qualified(f)?f.value:f.conclusion)}</h3>${qualified(f)?'':'<p>'+esc(f.value)+'</p>'}${f.note?`<div class="note">${esc(f.note)}</div>`:''}
 <div class="factfoot"><span>${dotted(f.verifiedAt)} 核验</span> ${links(f,'原文')}</div></article>`;
}
function routeCard(k){
 const {c,r,release,local}=routeFor(k);
 return `<section class="panel routecard"><div><span class="cap">${icon('ship',18)} 天津出发 · ${dotted(RAD.asOf)} 快照</span><h3>${esc(r.name)}</h3><p>规划估算 · ${recent(RAD.asOf,7)?'需核实承运条件':'历史区间待复核'}　${RAD.sources.filter(s=>r.sourceIds.includes(s.id)).map(s=>`<a class="ref" target="_blank" rel="noopener noreferrer" href="${esc(s.url)}">${esc(s.publisher)} ↗</a>`).join(' ')}</p></div>
 <div>启运至清关放行<strong>${release.min}–${release.max} 天</strong></div><div>配送及上市准备另计<strong>+${local.min}–${local.max} 天</strong></div><a class="secondary" href="#/radar/${k}">查看路线 ${icon('arrow')}</a></section>`;
}
function headlinePrice(v){
 const p=baseline(v);
 if(!p)return `<b>暂无核验标价</b><small>参见报价线索</small>`;
 return `<b class="figure">${money(p)}</b><small>${priceLabel(p)} · ${esc(variant(p))}</small><div class="meta">${dotted(dateOf(p))} ${badge(priceState(p))} ${links(p,'报价')}</div>`
}
function volume(v){
 const s=sale(v);
 return s?`<b class="figure">${fmt(s.value)} 辆</b><div class="meta">${esc(s.period)} ${links(s,'统计')}</div>`:'<small>暂无可靠销量</small>'
}
function nameCell(v){
 return `<a class="modelname" href="#/vehicle/${v.id}">${esc(fullName(v))} ${icon('external',15)}</a><small>${esc(v.modelYear)} ${v.suggested?tag('AI 建议'):''}</small>`
}
function offerCell(v){
 const x=validOffer(v);
 return x?`<b>${esc(x.title||x.variant||variant(x))}</b><div class="meta">至 ${esc(x.validTo)} ${links(x)}</div>`:`<span class="muted">${promoText(v)}</span>`;
}
function country(k){
 const m=market(k),fs=core(k),vs=fleet(k),summary=DB.markets.find(x=>x.code===k).basics.summary;
 app.innerHTML=`<div class="wrap inner">${tabs(k,'market')}
 <section class="countryhead"><div>
 <span class="cap"><i></i> ${m.code} &nbsp; / &nbsp; ${m.en.toUpperCase()}</span>
 <h1>${m.name}<small>C 级 Sedan</small></h1>
 <p>${esc(summary?.value||fs[0].value)}</p>
 <div class="meta">${dotted(summary?.verifiedAt||fs[0].verifiedAt)} 核验 ${badge(factState(summary||fs[0]))} ${links(summary?.sourceIds?.length?summary:fs[0],'市场数据')}</div>
 </div><figure><img src="assets/country-relief/${k}.svg" alt="${m.name}及周边国家立体轮廓"><figcaption><a target="_blank" rel="noopener noreferrer" href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth ↗</a> · 轮廓示意</figcaption></figure></section>
 <section class="facts">${fs.map(infoCard).join('')}</section>
 ${heading('重点竞品',`<a class="textlink" href="#/compare/${k}">横向对比 ${vs.length} 款车型 ${icon('arrow',16)}</a>`)}
 <div class="panel modeltable"><div class="tr labels"><span>车型 / 年款</span><span>入门版本公开标价</span><span>最近销量</span><span>优惠与金融</span></div>
 ${vs.map(v=>`<div class="tr"><div>${nameCell(v)}</div><div>${headlinePrice(v)}</div><div>${volume(v)}</div><div>${offerCell(v)}</div></div>`).join('')}</div>
 <p class="minor">取最近一次记录的最低常规标价。配置、税费与统计期可能不同，不能直接比较落地价。${vs.every(v=>v.suggested)?'本市场四款车型均为 AI 建议竞品。':''}</p>
 ${heading('发运周期参考')}${routeCard(k)}${otherRoutes(k)}</div>`;
}
const simple=(x,field,label='来源')=>x?`<div>${esc(x[field])} ${links(x,label)}</div>`:'<span class="muted">暂无资料</span>';
function comparison(k){
 const vs=fleet(k);
 app.innerHTML=`<div class="wrap inner">${tabs(k,'compare')}
 <div class="cmphead"><div><span class="cap"><i></i> MODEL COMPARISON</span><h1>竞品对比<small>${market(k).name}</small></h1></div>
 <div class="choices">${vs.map(v=>`<label><input type="checkbox" value="${v.id}" checked>${esc(fullName(v))}</label>`).join('')}</div></div>
 <div class="briefnote">${icon('compare',16)} <span>选择 2 至 4 款车型对照。各列保留原始版本、时间与计价方式，金融特价单列。<span class="narrowonly">左右滑动查看全部车型。</span></span></div>
 <div class="panel matrix" tabindex="0" aria-label="竞品横向对比表"></div></div>`;
 function update(){
 const selected=$$('.choices input:checked').map(i=>vs.find(v=>v.id===i.value));
 for(const el of $$('.choices input'))el.disabled=el.checked&&selected.length<=2;
 const rows=[
 ['车型',nameCell],['常规标价',headlinePrice],['最近销量',volume],['有效优惠',offerCell],
 ['金融记录',v=>{const x=v.financeOffers?.[0];return x?`${badge(timed(x))} ${simple(x,'title','条款')}<small>${esc(x.validTo?'截至 '+x.validTo:'暂无确定有效期')}</small>`:'暂无记录'}],
 ['原厂保障',v=>simple(v.aftersales?.[0]?.detail,'value','政策')],
 ['官网卖点',v=>simple(v.researchV2?.officialSellingPoints?.[0],'chineseSummary','官网')],
 ['消费者反馈',v=>{const f=v.researchV2?.consumerFeedback;return f?.sampleSize?`<small>${f.sampleSize} 条样本 · 仅供参考</small>${[f.positiveThemes?.[0],f.negativeThemes?.[0]].filter(Boolean).map(x=>simple(x,'theme','讨论')).join('')}`:'样本不足'}],
 ['配置摘录',v=>{const item=v.researchV2?.officialSpecifications?.[0];return item?.translationNote?simple(item,'translationNote','原文'):simple(item,'chineseTranslation','文件')}],
 ['完整资料',v=>`<a class="textlink" href="#/vehicle/${v.id}">进入档案 ${icon('arrow',15)}</a>`]];
 $('.matrix').innerHTML=`<table style="--cols:${selected.length};min-width:${96+selected.length*212}px">${rows.map(([title,render],j)=>`<tr><th scope="row">${title}</th>${selected.map(v=>`<td>${render(v)}</td>`).join('')}</tr>`).join('')}</table>`
 }
 $('.choices').onchange=update;update();
}
function priceRows(v){
 return quotes(v).sort((a,b)=>Number(regular(b))-Number(regular(a))).map(p=>`<div class="pricerow"><div><strong>${esc(variant(p))}</strong><small>${priceLabel(p)} · ${dotted(dateOf(p))||'记录日待核实'}</small></div>
 <b>${money(p)}</b><div>${badge(priceState(p))} ${links(p,'价格')}</div>
 ${p.condition||p.validTo?`<p>${endDate(p)?'截至 '+esc(endDate(p))+'　':''}${esc(p.condition)}</p>`:''}</div>`).join('');
}
function trends(v){
 return '<div class="note">不同版本的价格不能说明涨跌。需同版本、同一口径的历史记录才能比较。</div>';
}
function performanceTable(v){
 const ss=sales(v),extra=v.researchV2?.priceNotes||[];
 return `<div class="performance"><div><h3>各版本报价</h3>${priceRows(v)}${trends(v)}</div>
 <div><h3>销量记录</h3>${ss.length?ss.map(s=>`<div class="saleline"><span>${esc(s.period)}</span><b>${fmt(s.value)} 辆</b>${links(s)}</div>`).join(''):'<p>暂无可靠的车型销量。</p>'}
 ${ss.length===1?'<p>仅有一个统计期，暂无趋势。</p>':''}
 ${extra.length?`<h3 class="subtopic">其他价格线索</h3>${extra.map(n=>`<div class="altprice">${esc(n.variant)}<br><strong>${money(n)}</strong> ${links(n)}<small>${expired(n)?'已结束':'待复核'} · ${esc(n.note)}</small></div>`).join('')}`:''}</div></div>`
}
function itemBlock(title,body,x,label,meta='',note=''){
 return `<div class="item">${meta?`<div class="meta">${meta}</div>`:''}<strong>${esc(title)}</strong> ${links(x,label)}${body?`<p>${esc(body)}</p>`:''}${note?`<small>${esc(note)}</small>`:''}</div>`
}
function offerList(v){
 const channels=v.researchV2?.dealerOffers||[],regularOffers=channels.filter(x=>x.dealerName||!/品牌官网/.test(x.channel));
 const hints=channels.filter(x=>!regularOffers.includes(x)&&!quotes(v).some(p=>p.amount===x.offerPrice&&variant(p)===x.variant));
 const offers=[...(v.financeOffers||[]),...(v.marketingActivities||[])].filter((x,i,a)=>a.findIndex(y=>y.title===x.title)===i);
 const w=(v.aftersales||[]).map(x=>x.detail);
 const salesClues=quotes(v).filter(x=>x.priceType==='dealer');
 return `<div class="offergrid"><div><h3>门店报价与渠道</h3>
 ${[...regularOffers,...hints].map(x=>itemBlock((x.dealerName||x.channel)+' · '+x.variant+(x.offerPrice?'　'+money({...x,amount:x.offerPrice}):''),x.conditions,x,'报价',badge(timed(x))+' '+esc(x.city||''))).join('')}
 ${salesClues.map(x=>itemBlock(variant(x)+' · '+money(x),x.condition,x,'渠道',badge(priceState(x))+' '+dotted(dateOf(x)))).join('')}
 ${!regularOffers.length?'<p class="note">暂无注明城市和门店的实报。官网活动与第三方线索分开记录。</p>':''}
 <h3 class="subtopic">金融与营销活动</h3>${offers.map(x=>itemBlock(x.title,x.conditions||x.description,x,'活动条款',badge(timed(x))+' '+esc([x.validFrom||x.activityDate,x.validTo].filter(Boolean).join(' 至 ')),x.provider)).join('')||'<p>暂无可确认的金融或促销方案。</p>'}
 </div><div><h3>保修与服务</h3>${w.map(x=>itemBlock(x.value,'',x,'政策',badge(factState(x))+' '+dotted(x.verifiedAt))).join('')||'<p>暂无已核验的当地保修资料。</p>'}
 ${v.recentEvents?.length?`<h3 class="subtopic">历史动态</h3>${v.recentEvents.map(x=>itemBlock(x.title,x.description,x,'原文',dotted(x.eventDate)+' '+(expired(x)?badge('已结束'):''))).join('')}`:''}
 </div></div>`;
}


function otherRoutes(k){
 const routes=DB.markets.find(x=>x.code===k).researchV2?.shippingRoutes||[];
 if(!routes.length)return '';
 return `<details class="extras"><summary>其他起运港参考 · 计时范围不同</summary>${routes.map(r=>itemBlock(r.originPort+' → '+r.destinationPort,[r.lowCaseDays,r.highCaseDays].join('–')+' 天，包含配送与上市准备。'+r.note,r,'来源')).join('')}</details>`
}
function vehicle(v){
 const k=v.marketCode,r=v.researchV2||{},feedback=r.consumerFeedback||{},sections=['销量与价格','优惠与服务','官网卖点','消费者反馈','用户画像','配置与译文'];
 const group=(n,body)=>`<section class="panel chapter" id="sec${n}"><h2><span>0${n}</span>${sections[n-1]}</h2>${body}</section>`;
 const items=(list,render,empty)=>list?.length?`<div class="items">${list.map(render).join('')}</div>`:`<p class="empty">${empty}</p>`;
 const feedbackPair=(title,arr)=>`<div><h3>${title}</h3>${items(arr,x=>itemBlock(x.theme,'',x,'原帖',esc(x.threads||1)+' 条讨论'),'暂无相关样本')}</div>`;
 const translated=r.officialSpecifications;
 const specs=translated?.length?items(translated,x=>itemBlock(x.chineseTranslation,x.originalText,x,'官方文件',esc(x.variant||x.modelYear),x.reference)):items(v.specifications,x=>itemBlock(x.label||x.key,[x.fact?.value,x.fact?.unit].join(' '),x.fact,'原文'),'暂无官方配置资料');
 app.innerHTML=`<div class="wrap inner"><div class="subnav"><a href="#/market/${k}" class="textlink">${icon('back',16)} ${market(k).name}市场</a><a class="textlink" href="#/compare/${k}">${icon('compare',16)} 对比同市场竞品</a></div>
 <section class="vehiclehead"><div><span class="cap"><i></i> ${k} / ${esc(v.modelYear)}　${v.suggested?'AI 建议':'重点竞品'}</span><h1>${esc(fullName(v))}</h1></div>
 <div><div class="muted">常规标价</div>${headlinePrice(v)}</div><div><div class="muted">最近销量</div>${volume(v)}</div></section>
 <div class="jump">${sections.map((s,i)=>`<button data-jump="sec${i+1}">${s}</button>`).join('')}</div>
 ${group(1,performanceTable(v))}
 ${group(2,offerList(v))}
 ${group(3,items(r.officialSellingPoints,x=>itemBlock(x.chineseSummary,x.localText,x,'官网','',x.relatedSpec),'尚未收录当地官网卖点。'))}
 ${group(4,feedback.sampleSize?`<p class="note">${feedback.sampleSize} 条样本 · ${esc(feedback.platforms?.join('、'))}　${esc(feedback.limitations)}</p><div class="twins">${feedbackPair('正面反馈',feedback.positiveThemes)}${feedbackPair('顾虑与争议',feedback.negativeThemes)}</div>`:'<p>当前没有可核实的消费者样本。</p>')}
 ${group(5,items(r.audienceProfile,x=>itemBlock(x.claim,x.validationNeed,x,'依据',tag('研究假设 · 待验证','warn')),'暂缺可验证的用户画像。'))}
 <details id="sec6" class="panel chapter"><summary><h2><span>06</span>官方配置表与中文译文</h2>${icon('plus',22)}</summary>${specs}</details></div>`
}
function openDialog(title,content){
 panel.innerHTML=`<div class="dialoghead"><h2 id="diaLabel">${title}</h2><button aria-label="关闭" data-close>${icon('close',21)}</button></div>${content}`;
 panel.setAttribute('aria-labelledby','diaLabel');panel.showModal();
}
function showQuality(){
 openDialog('研究质量',`<div class="scorebox">${scores(quality())}</div>
 <h3>可信度如何计算</h3><p>沿用正式版规则，核验状态占 45%，来源级别占 40%，更新时效占 15%。仅评估四国市场、政策和竞品的核心摘要，得分不代表全站准确率。</p>
 <h3>资料完整度</h3><p>按价格、销量、配置、活动、消费者反馈和发运参考的收录情况计算，只衡量资料是否齐全。</p>
 <h3>时间范围</h3><p>市场数据更新于 ${dotted(latest())}，运输快照为 ${dotted(RAD.asOf)}。优惠请复查官方条款。地球上的连线仅示意市场位置，航线请查看出口风险雷达。</p>`)
}
function search(){
 openDialog('快速查找',`<input id="lookup" aria-label="搜索" type="search" placeholder="搜索国家、车型或出口目的地" autocomplete="off"><div id="results"></div>`);
 const list=[...markets.map(m=>[m.name,'国家市场','market/'+m.code,m.en+' '+m.code]),...DB.vehicles.map(v=>[fullName(v),market(v.marketCode).name,'vehicle/'+v.id,v.id]),...RAD.countries.map(c=>[c.name,'出口风险雷达','radar/'+c.code,c.code])];
 const input=$('#lookup');input.focus();
 input.oninput=()=>{const q=input.value.trim().toLowerCase().split(/\s+/);$('#results').innerHTML=list.filter(a=>q.every(w=>a.join(' ').toLowerCase().includes(w))).map(([n,l,path])=>`<a href="#/${esc(path)}"><b>${esc(n)}</b><span>${esc(l)} ${icon('arrow',15)}</span></a>`).join('')||'<p>未找到匹配项</p>'};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results a')?.click()};input.oninput();
}
let globe=null,sectionObserver;
const preferReduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function router(){
 const [page='overview',id,sub]=location.hash.replace(/^#\/?/,'').split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}});
 const k=market(id)?.code||byId(id)?.marketCode||'MX';
 globe?.stop();globe=null;sectionObserver?.disconnect();app.onkeydown=null;panel.close();app.className='';
 const active=page==='vehicle'?'market':page||'overview';
 for(const n of $$('[data-nav]')){
 n.setAttribute('aria-current',n.dataset.nav===active?'page':'false');
 if(['market','compare'].includes(n.dataset.nav)&&market(k))n.href='#/'+n.dataset.nav+'/'+k
 }
 if(!page||page==='overview')overview();
 else if(page==='market')country(k);
 else if(page==='compare')comparison(k);
 else if(page==='vehicle'&&byId(id)){
 vehicle(fleet(k).find(v=>v.id===id));
 const setActive=id=>{document.querySelectorAll('.jump button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jump===id)));
 const el=document.querySelector('.jump button[aria-pressed=true]');if(el&&el.offsetParent===el.parentElement)el.parentElement.scrollLeft=el.offsetLeft-12};
 sectionObserver=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)setActive(e.target.id)},{rootMargin:'-18% 0px -65% 0px'});
 $$('.chapter').forEach(e=>sectionObserver.observe(e));setActive('sec1');
 }else if(page==='radar'){app.className='wrap atlas';MB_RADAR.render(app,document.createElement('div'),DB,id,sub)}
 else app.innerHTML='<h1 class="wrap">页面未找到</h1>';
 document.title=($('#app h1')?.innerText||'情报总览')+' · Marketing Buddy';
 window.scrollTo(0,0);
 const nav=$('nav [aria-current="page"]');if(nav&&nav.parentNode.scrollWidth>nav.parentNode.clientWidth)nav.parentNode.scrollLeft=nav.offsetLeft-40;
 if(!preferReduced&&!app.classList.contains('atlas'))app.animate([{opacity:.33,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
}
$('#search').innerHTML=icon('search',21);$('#search').onclick=search;
$('#quality').classList.toggle('high',quality().score>80);$('#quality').innerHTML=icon('shield',18)+'<span>摘要可信度</span><b>'+quality().score+'%</b>';$('#quality').onclick=showQuality;
$('#up').innerHTML=icon('up');$('#up').onclick=()=>window.scrollTo({top:0,behavior:preferReduced?'auto':'smooth'});
window.addEventListener('scroll',()=>$('#up').hidden=scrollY<600,{passive:true});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');
 if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}
 if(!b)return;
 if(b.closest('dialog')&&(b.matches('a')||b.hasAttribute('data-close')))panel.close();
 if(b.hasAttribute('data-quality'))showQuality();
 if(b.dataset.jump){const target=document.getElementById(b.dataset.jump);if(target.tagName==='DETAILS')target.open=true;target.scrollIntoView({behavior:preferReduced?'instant':'smooth'})}
 if(b.dataset.filter){$$('[data-filter]').forEach(f=>f.setAttribute('aria-pressed',String(f===b)));$('.briefs').innerHTML=findings(b.dataset.filter)}
 if(b.getAttribute('href')===location.hash)window.scrollTo(0,0);
});
window.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'&&!panel.open){e.preventDefault();search()}});
window.addEventListener('hashchange',router);
router();


