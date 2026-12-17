/* Marketing Buddy export radar. Public references and explicit planning estimates. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const day = 86400000;
  const isoDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(value)) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
  const total = route => route.segments.reduce((sum, stage) => ({ min: sum.min + stage.min, max: sum.max + stage.max }), { min: 0, max: 0 });
  const stale = (date, days = 7) => !isoDay(date) || Date.parse(today()) - Date.parse(date) > days * day;
  const riskState = risk => risk.expiresAt && today() > risk.expiresAt ? 'expired' : stale(risk.checkedAt) ? 'stale' : 'current';
  const activeRisks = (data, code, routeId) => data.risks.filter(r => (!code || r.countryCodes.includes(code)) && (!routeId || !r.routeIds.length || r.routeIds.includes(routeId)) && riskState(r) !== 'expired');
  const range = span => `${span.min}–${span.max}`;
  const url = (code = '', route = '') => `#/radar${code ? '/' + encodeURIComponent(code) : ''}${route ? '/' + encodeURIComponent(route) : ''}`;
  const sourceLinks = (data, ids, label = '依据') => (ids || []).map(id => data.sources.find(s => s.id === id)).filter(Boolean).map(s => `<a class="rr-source" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title)}">${esc(label)} · ${esc(s.publisher)} ↗</a>`).join('');
  const levelText = risk => riskState(risk) === 'stale' ? '待复核' : risk.level === 'high' ? '高关注' : '需关注';
  const countryLevel = (data, code) => {
    const list = activeRisks(data, code);
    return list.some(r => riskState(r) === 'current' && r.level === 'high') ? ['high', '高关注'] : list.some(r => riskState(r) === 'stale') ? ['stale', '待复核'] : ['watch', '需关注'];
  };
  function impact(data, base, risk) {
    const names = (base.vehicles || []).filter(v => risk.countryCodes.includes(v.marketCode)).map(v => `${v.brand} ${v.model}`);
    return names.length ? `可能涉及：${[...new Set(names)].join(' / ')}。按目的地匹配，仍需逐车型、税号及批次核定。` : '涉及该目的地的新车进口与上市计划；本站尚未登记当地车型或具体项目。';
  }
  function mapPoint(point) {
    const [lon, lat] = point;
    return [(((lon + 30) % 360 + 360) % 360) / 360 * 1000, (85 - lat) / 150 * 470];
  }
  function linePath(points, close = false) {
    let previous;
    let output = '';
    for (const point of points) {
      const xy = mapPoint(point);
      const jump = previous && Math.abs(xy[0] - previous[0]) > 500;
      output += `${!previous || jump ? 'M' : 'L'}${xy[0].toFixed(1)},${xy[1].toFixed(1)} `;
      previous = xy;
    }
    return output + (close ? 'Z' : '');
  }
  const land = () => (window.MB_RADAR_LAND || []).map(ring => `<path d="${linePath(ring, true)}"/>`).join('');
  function riskCard(data, base, risk) {
    const state = riskState(risk);
    return `<article class="rr-risk-card ${state === 'stale' ? 'stale' : risk.level}"><header><span class="rr-pill ${state === 'stale' ? 'stale' : risk.level}">${levelText(risk)}</span><span>${esc(risk.category === 'policy' ? '准入 / 关税' : '运输 / 港口')}</span>${risk.evidenceStatus==='pending'?'<span class="rr-pill stale">部分原文待核对</span>':''}<time>核查 ${esc(risk.checkedAt)}</time></header><h3>${esc(risk.title)}</h3><p>${esc(risk.summary)}</p>${state === 'stale' ? '<p class="rr-stale-note">超过 7 天未复核，以下为历史风险提示，当前状态需重新确认。</p>' : ''}<div class="rr-risk-impact">${esc(impact(data, base, risk))}</div><div class="rr-risk-action"><strong>建议行动</strong><span>${esc(risk.action)}</span></div><footer>${sourceLinks(data, risk.sourceIds)}<small>${esc(risk.legalStatus || '承运限制按具体航次确认')}</small></footer></article>`;
  }

  const countryShape = code => (window.MB_COUNTRY_SHAPES || []).find(f => f.code === code);
  const shapePath = f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat().map(ring => linePath(ring, true)).join(' ');
  const pointFor = (data, c) => countryShape(c.code)?.label || data.routes.find(r => r.id === c.defaultRouteId).waypoints.at(-1).coords;
  function routeLegs(route) {
    if (!route) return [];
    const points = route.waypoints;
    const port = points.findIndex(p => p.type === 'port');
    const groups = [];
    for (let i = 0; i < points.length - 1; i++) {
      let kind = route.mode === 'rail_container' ? 'rail' : 'sea';
      if (kind !== 'rail' && port >= 0 && i >= port) kind = route.id === 'QA-KF-FEEDER' && i > port ? 'sea' : 'road';
      if (points[i].coords.join(',') === points[i+1].coords.join(',')) continue;
      const last = groups.at(-1);
      if (last?.kind === kind) last.points.push(points[i+1].coords);
      else groups.push({kind, points:[points[i].coords, points[i+1].coords]});
    }
    return groups;
  }
  function atlasMap(data, route, selected) {
    let viewBox = '0 0 1000 470';
    if (route) {
      const points=route.waypoints.map(p=>mapPoint(p.coords)),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const width=Math.min(1000,Math.max(430,Math.max(...xs)-Math.min(...xs)+160,(Math.max(...ys)-Math.min(...ys)+100)/.47)),height=width*.47;
      const x=Math.max(0,Math.min(1000-width,(Math.max(...xs)+Math.min(...xs)-width)/2)),y=Math.max(0,Math.min(470-height,(Math.max(...ys)+Math.min(...ys)-height)/2));
      viewBox=[x,y,width,height].map(n=>n.toFixed(2)).join(' ');
    }
    const offset = {SA:[-20,27,'end'],AE:[23,27,'start'],QA:[-8,-24,'end'],UZ:[15,-12,'start'],KZ:[15,-15,'start']};
    const countryAreas = data.countries.map(c => {
      const shape = countryShape(c.code);
      return shape ? '<a class="rr-country-region '+(selected===c.code?'active':'')+'" href="'+url(c.code)+'" aria-label="选择'+esc(c.name)+'"><path d="'+shapePath(shape)+'" fill-rule="evenodd"/><title>'+esc(c.name)+'</title></a>' : '';
    }).join('');
    const markers = data.countries.map(c => {
      const [x,y]=mapPoint(pointFor(data,c));
      const [dx,dy,anchor]=offset[c.code] || [x>840?-12:12,-11,x>840?'end':'start'];
      const active = selected === c.code;
      return '<a class="rr-market-marker '+(active?'active':'')+'" data-code="'+c.code+'" href="'+url(c.code)+'" aria-label="查看'+esc(c.name)+'详情" tabindex="0">'
        +'<circle class="rr-pin-hit" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="13" fill="transparent"/>'
        +'<circle class="rr-pin-halo" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+(active?10:7)+'"/>'
        +'<circle class="rr-pin-core" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+(active?4:3.1)+'"/>'
        +'<path class="rr-label-leader" d="M'+x.toFixed(2)+','+y.toFixed(2)+'L'+(x+dx*.7).toFixed(2)+','+(y+dy*.7).toFixed(2)+'"/>'
        +'<text class="rr-market-label" x="'+(x+dx).toFixed(2)+'" y="'+(y+dy).toFixed(2)+'" text-anchor="'+anchor+'">'+esc(c.name)+'</text><title>'+esc(c.name)+' · 点击查看路线与依据</title></a>';
    }).join('');
    const [ox,oy]=mapPoint(data.origin.coords);
    const legs=routeLegs(route);
    const routes=legs.map(g=>'<path class="rr-selected-route '+g.kind+'" data-route-id="'+esc(route.id)+'" d="'+linePath(g.points)+'"/>').join('');
    const stops=route ? route.waypoints.filter(p=>['port','border','destination'].includes(p.type)).map(p=>{
      const [x,y]=mapPoint(p.coords), label=p.shortName || p.name.replace(/（.*?）/g,'');
      return '<g class="rr-route-stop"><circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="2.4"/><title>'+esc(p.name)+'</title>'
        +(p.type==='port'||p.type==='border'?'<text x="'+(x+5).toFixed(2)+'" y="'+(y-7).toFixed(2)+'">'+esc(label)+'</text>':'')+'</g>';
    }).join('') : '';
    return '<div class="rr-atlas-map"><svg class="rr-atlas-svg" viewBox="'+viewBox+'" role="img" aria-label="八国目的市场地图；点击市场查看所选路线" preserveAspectRatio="xMidYMid meet">'
      +'<defs><radialGradient id="rr-ocean"><stop stop-color="#193441"/><stop offset="1" stop-color="#0c1c2a"/></radialGradient><linearGradient id="rr-land-shade" x2=".6" y2="1"><stop stop-color="#405665"/><stop offset="1" stop-color="#203746"/></linearGradient><pattern id="rr-atlas-grid" width="50" height="47" patternUnits="userSpaceOnUse"><path d="M50 0H0V47" fill="none" stroke="#adc7d7" stroke-opacity=".10" stroke-width=".6"/></pattern><filter id="rr-land-depth"><feDropShadow dx="0" dy="1.5" stdDeviation="1.1" flood-color="#000" flood-opacity=".35"/></filter></defs>'
      +'<rect width="1000" height="470" fill="url(#rr-ocean)"/><rect width="1000" height="470" fill="url(#rr-atlas-grid)"/>'
      +'<g class="rr-atlas-land" fill="url(#rr-land-shade)" stroke="#617785" stroke-opacity=".45" stroke-width=".45" filter="url(#rr-land-depth)">'+land()+'</g>'
      +'<g class="rr-atlas-countries">'+countryAreas+'</g><g class="rr-atlas-routes" pointer-events="none">'+routes+stops+'</g>'
      +'<g class="rr-market-pins">'+markers+'</g><g class="rr-origin" pointer-events="none"><circle cx="'+ox.toFixed(2)+'" cy="'+oy.toFixed(2)+'" r="10" fill="#548bff" opacity=".19"/><circle cx="'+ox.toFixed(2)+'" cy="'+oy.toFixed(2)+'" r="4.3" fill="#fff" stroke="#6fa6ff" stroke-width="2.5"/><text x="'+(ox+12).toFixed(2)+'" y="'+(oy-7).toFixed(2)+'">天津 · 起运地</text></g></svg>'
      +'<div class="rr-atlas-controls"><button type="button" data-map-action="in" aria-label="放大地图">＋</button><button type="button" data-map-action="out" aria-label="缩小地图">−</button><button type="button" data-map-action="reset" aria-label="复位地图">⌖</button></div>'
      +'<div class="rr-atlas-legend"><span><i class="origin"></i>天津</span><span><i></i>目的市场</span>'
      +(route?'<span><b></b>海运</span><span><b class="road"></b>陆路接驳</span><span><b class="rail"></b>铁路</span>':'<span class="rr-map-hint">点击国家展开详情</span>')+'</div>'
      +'<div class="rr-map-credit">底图与国家轮廓：<a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">Natural Earth</a> · 规划示意，非实时船位</div></div>';
  }
  function stageSummary(route) {
    return {
      release:total({segments:route.segments.filter(s=>s.id!=='local')}),
      local:route.segments.find(s=>s.id==='local'),
      stages:route.segments.map(s=>({id:s.id,label:s.label,min:s.min,max:s.max,sourceIds:s.sourceIds,basisNote:s.basisNote}))
    };
  }
  function staticStages(data, route) {
    return '<section class="rr-static-stages"><h2>关键时间节点</h2><p class="rr-panel-note">阶段区间仅为现有研究的规划估算；不推算到港日期或上市日。</p>'
      +route.segments.map((s,i)=>'<article class="'+(s.id==='local'?'local':'')+'"><span class="rr-stage-dot">'+(i+1)+'</span><div><h3>'+esc(s.label)+'</h3><strong>'+s.min+'–'+s.max+' <small>天</small></strong><p>'+esc(s.basisNote)+'</p>'+sourceLinks(data,s.sourceIds,'阶段依据')+'</div></article>').join('')+'</section>';
  }
  function countryPanel(data,base,c,route) {
    const routes=data.routes.filter(r=>r.countryCode===c.code),risks=activeRisks(data,c.code,route.id),span=stageSummary(route);
    const hasMarket=(base.markets||[]).some(m=>m.code===c.code);
    return '<aside class="rr-country-panel" aria-label="'+esc(c.name)+'运输与政策详情" tabindex="-1">'
      +'<div class="rr-panel-head"><div><span>'+esc(c.flag)+' '+c.code+'</span><h2>'+esc(c.name)+'</h2></div><div class="rr-panel-actions"><button class="rr-sheet-expand" type="button" aria-expanded="false">展开详情</button><a class="rr-panel-close" href="#/radar" aria-label="关闭国家详情">×</a></div></div>'
      +'<p class="rr-panel-summary">'+esc(c.summary)+'</p>'
      +'<label class="rr-route-label" for="rr-route-choice">运输方案</label><select id="rr-route-choice">'+routes.map(r=>'<option value="'+esc(r.id)+'" '+(r.id===route.id?'selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select>'
      +'<p class="rr-panel-status">'+(route.availability==='reference_only'?'常态参考 · 承运条件未确认':'候选方案 · 需逐票确认')+'</p>'
      +'<div class="rr-panel-metrics"><div><span>启运 → 当地清关放行</span><strong>'+range(span.release)+'<small> 天</small></strong><p>历史规划区间 · 非有效船期</p></div><div class="rr-local-metric"><span>配送 / PDI / 上市准备参考</span><b>+'+span.local.min+'–'+span.local.max+' 天</b><p>单独列示，不计入进口放行区间</p></div></div>'
      +'<div class="rr-panel-conclusion"><b>先看结论</b><p>'+esc(route.conclusion)+'</p>'+sourceLinks(data,route.sourceIds,'航线依据')+'</div>'
      +'<details class="rr-panel-waypoints"><summary>查看路线节点</summary><ol>'+route.waypoints.filter(p=>p.type!=='transit').map(p=>'<li>'+esc(p.name)+'</li>').join('')+'</ol></details>'
      +staticStages(data,route)
      +'<section class="rr-panel-risks"><h2>运输与政策关注 <small>'+risks.length+' 项</small></h2>'+risks.map(r=>riskCard(data,base,r)).join('')+'</section>'
      +'<details class="rr-panel-evidence"><summary>完整来源与估算边界</summary><p>'+esc(c.planningNote)+'</p><p>'+esc(route.assumptions)+'</p>'
      +route.sourceIds.map(id=>data.sources.find(s=>s.id===id)).filter(Boolean).map(s=>'<article><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.title)+' ↗</a><small>'+esc(s.publisher)+' · 核查 '+esc(s.checkedAt)+'</small><p>'+esc(s.supports)+'</p></article>').join('')+'</details>'
      +(hasMarket?'<a class="rr-market-report-link" href="#/market/'+c.code+'">进入'+esc(c.name)+'市场报告 →</a>':'<p class="rr-panel-note">本站尚未登记当地车型或具体项目。</p>')+'</aside>';
  }
  function bindAtlas(container, code) {
    const countrySelect=container.querySelector?.('#rr-market-choice');
    countrySelect?.addEventListener('change',event=>{location.hash=url(event.target.value);});
    const routeSelect=container.querySelector?.('#rr-route-choice');
    routeSelect?.addEventListener('change',event=>{location.hash=url(code,event.target.value);});
    const expand=container.querySelector?.('.rr-sheet-expand');
    expand?.addEventListener('click',()=>{const panel=container.querySelector('.rr-country-panel'),expanded=panel.classList.toggle('is-expanded');expand.setAttribute('aria-expanded',String(expanded));expand.textContent=expanded?'收起详情':'展开详情';});
    const svg=container.querySelector?.('.rr-atlas-svg');
    if (!svg) return;
    let box=svg.getAttribute('viewBox').split(/\s+/).map(Number),drag=null;
    const apply=()=>svg.setAttribute('viewBox',box.map(n=>n.toFixed(2)).join(' '));
    for(const button of container.querySelectorAll?.('[data-map-action]') || [])button.addEventListener('click',()=>{
      const action=button.dataset.mapAction;
      if(action==='reset')box=[0,0,1000,470];
      else{
        const factor=action==='in' ? .78 : 1/.78,w=Math.min(1000,Math.max(320,box[2]*factor)),h=w*.47;
        box=[Math.max(0,Math.min(1000-w,box[0]+(box[2]-w)/2)),Math.max(0,Math.min(470-h,box[1]+(box[3]-h)/2)),w,h];
      }
      apply();
    });
    svg.addEventListener('pointerdown',event=>{
      if(event.button!==0||event.target.closest('a'))return;
      drag={x:event.clientX,y:event.clientY,box:[...box]};svg.setPointerCapture?.(event.pointerId);
    });
    svg.addEventListener('pointermove',event=>{
      if(!drag||box[2]>=1000)return;
      const rect=svg.getBoundingClientRect(),dx=(event.clientX-drag.x)*box[2]/rect.width,dy=(event.clientY-drag.y)*box[3]/rect.height;
      box=[Math.max(0,Math.min(1000-box[2],drag.box[0]-dx)),Math.max(0,Math.min(470-box[3],drag.box[1]-dy)),box[2],box[3]];apply();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(event,()=>{drag=null;});
    container.onkeydown=event=>{if(event.key==='Escape'&&code){event.preventDefault();location.hash=url();}};
    if(code)container.querySelector('.rr-panel-close')?.focus({preventScroll:true});
  }
  function atlasView(container,crumb,base,data,code,selectedId) {
    const c=code?data.countries.find(c=>c.code===code):null;
    if(code&&!c){container.innerHTML='<div class="rr-empty"><h1>没有找到这个雷达目的地</h1><a href="#/radar">返回地图</a></div>';return;}
    const routes=c?data.routes.filter(r=>r.countryCode===code):[];
    const route=c?(routes.find(r=>r.id===selectedId)||routes.find(r=>r.id===c.defaultRouteId)):null;
    crumb.textContent='Marketing Buddy / 出口风险雷达'+(c?' / '+c.name:'');
    container.innerHTML='<div class="rr-shell rr-atlas-shell"><div class="rr-atlas-heading"><div><span class="rr-kicker">EXPORT INTELLIGENCE</span><h1>出口风险雷达</h1><p>选择目的市场，查看航线、运输阶段与政策依据。</p></div><div class="rr-atlas-snapshot"><span class="rr-pill stale">'+(stale(data.asOf)?'快照待复核':'研究快照')+'</span><strong>'+esc(data.asOf)+'</strong><small>非实时监控</small></div></div>'
      +'<div class="rr-atlas-toolbar"><label for="rr-market-choice">八国目的地</label><select id="rr-market-choice"><option value="">选择目的市场</option>'+data.countries.map(item=>'<option value="'+item.code+'" '+(item.code===code?'selected':'')+'>'+esc(item.name)+'</option>').join('')+'</select><span>天津出发 · 路线及时间为规划参考</span></div>'
      +'<div class="rr-atlas-stage '+(c?'has-selection':'')+'">'+atlasMap(data,route,code)+(c?countryPanel(data,base,c,route):'')+'</div>'
      +'<details class="rr-method"><summary>来源与估算说明</summary><p>'+esc(data.methodology)+'</p><p>点击目的市场后，只显示当前所选运输方案。区间不代表已取得订舱、车辆接载或法规许可；超期证据保留待复核提示。配送与上市准备单列。本页不提供上市日期计算。</p></details></div>';
    bindAtlas(container,code);
  }
  window.MB_RADAR = {
    total, stageSummary, routeLegs, riskState, activeRisks, isoDay, mapPoint,
    render(container,crumb,base,code,routeId) {
      const data=window.MB_RADAR_DATA;
      if(!data){container.innerHTML='<div class="rr-empty"><h1>雷达数据暂不可用</h1><a href="#/overview">返回情报总览</a></div>';return;}
      atlasView(container,crumb,base,data,code,routeId);
    }
  };
})();

