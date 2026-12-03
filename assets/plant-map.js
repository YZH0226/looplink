/* =========================================================
   实际状况模块 · 湖北省持证处理厂（真实公开名录样本）
   -------------------------------------------------
   数据：assets/hubei-real-plants.js
   来源：湖北省生态环境厅《湖北省危险废物经营许可证》单位名录
        （截至 2025-06-05）
   真实字段：企业 / 许可证 / 地址 / 经营方式 / 核准规模
   参考字段：处理成本 / 处理效率（公开名录不含逐厂运行数据）
   ========================================================= */
(function(){
  'use strict';

  const GEO = window.HUBEI_GEO;
  const META = window.HUBEI_PLANTS_META || {};
  const DATA = window.HUBEI_REAL_PLANTS || [];

  const METHOD_COLORS = {
    '综合处置':'#7c6bd6', '焚烧处置':'#d8525a', '资源化利用':'#12a37e',
    '填埋处置':'#9a7b4f', '物化处置':'#3f8fd2'
  };
  const FLOW_METHODS = ['焚烧','填埋','物化','利用'];

  const ui = { method:'all', city:'all', q:'', selected:null };
  let bound = false;
  let centered = false;

  const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
  const methodColor = p => METHOD_COLORS[p.method] || '#7c6bd6';

  function featureFor(city){
    if (!GEO) return null;
    return GEO.features.find(f =>
      f.short === city ||
      f.name === city ||
      String(f.name || '').replace(/市|自治州|林区/g,'') === city
    ) || null;
  }

  function buildPlants(){
    const list = DATA.map(p => {
      const cap = Math.max(1, Number(p.capacity) || 1);
      const capMonth = cap / 12;
      const costRef = Number(p.costRef) || 0;
      return {
        ...p,
        cap, capMonth, costRef,
        r: 7 + Math.sqrt(cap) / 40,
        feature: featureFor(p.city),
        xy: null
      };
    });
    const groups = {};
    list.forEach(p => { (groups[p.city] = groups[p.city] || []).push(p); });
    Object.values(groups).forEach(arr => {
      arr.sort((a,b) => String(a.id).localeCompare(String(b.id)));
      const f = arr[0].feature;
      const cx = f ? f.center[0] : 500;
      const cy = f ? f.center[1] : 340;
      if (arr.length === 1){
        arr[0].xy = [cx, cy];
      } else {
        const rad = arr.length === 2 ? 18 : arr.length === 3 ? 25 : 30;
        arr.forEach((p,i) => {
          const a = -Math.PI/2 + i * Math.PI * 2 / arr.length;
          p.xy = [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
        });
      }
    });
    for (let pass=0; pass<8; pass++){
      let moved = false;
      for (let i=0; i<list.length; i++){
        for (let j=i+1; j<list.length; j++){
          const a = list[i], b = list[j];
          let dx = b.xy[0]-a.xy[0], dy = b.xy[1]-a.xy[1];
          let d = Math.hypot(dx,dy);
          const min = a.r + b.r + 5;
          if (d >= min) continue;
          if (d < .01){ const ang = (i*2.3+j*1.7) % (Math.PI*2); dx = Math.cos(ang); dy = Math.sin(ang); d = 1; }
          const push = (min-d)/2 + .4;
          const ux = dx/d, uy = dy/d;
          a.xy[0] -= ux*push; a.xy[1] -= uy*push;
          b.xy[0] += ux*push; b.xy[1] += uy*push;
          moved = true;
        }
      }
      list.forEach(p => { p.xy[0]=clamp(p.xy[0],55,945); p.xy[1]=clamp(p.xy[1],55,625); });
      if (!moved) break;
    }
    return list;
  }

  function methodsOf(plants){
    const set = [];
    plants.forEach(p => (p.methods||[]).forEach(m => { if (!set.includes(m)) set.push(m); }));
    return FLOW_METHODS.filter(m => set.includes(m));
  }

  function filtered(plants){
    const q = ui.q.trim().toLowerCase();
    return plants.filter(p => {
      if (ui.method !== 'all' && !(p.methods||[]).includes(ui.method)) return false;
      if (ui.city !== 'all' && p.city !== ui.city) return false;
      if (!q) return true;
      return [p.name,p.city,p.license,p.method,p.accepts,...(p.methods||[]),...(p.outputs||[])]
        .join(' ').toLowerCase().includes(q);
    });
  }

  function selectedPlant(plants){ return plants.find(p => p.id === ui.selected) || null; }

  function fmtCap(cap){ return (cap/10000).toFixed(2) + ' 万吨/年'; }
  function fmtMonth(cap){ return Math.round(cap/12).toLocaleString('zh-CN') + ' 吨/月'; }
  function fmtMoney(n){ return '¥' + Math.round(n).toLocaleString('zh-CN'); }

  /* ---------- KPI ---------- */
  function renderKpis(plants){
    const box = document.querySelector('#pp-kpis');
    if (!box) return;
    const total = plants.reduce((a,p)=>a+p.cap,0);
    const avgCost = total ? plants.reduce((a,p)=>a+p.costRef*p.cap,0)/total : 0;
    const avgEff = total ? plants.reduce((a,p)=>a+p.eff*p.cap,0)/total : 0;
    const kpis = [
      { label:'持证处理厂', val:String(plants.length), unit:'家',
        ico:'<path d="M3 20h18M5 20V9l4 2V9l4 2V8l4 2v10"/><path d="M9 20v-4h6v4"/>',
        bg:'var(--green-soft)', cl:'var(--green-2)',
        foot:`湖北省 ${META.total||285} 家持证单位中的 ${META.sample||plants.length} 家样本` },
      { label:'核准处理能力', val:(total/10000).toFixed(2), unit:'万吨/年',
        ico:'<path d="M3 9l9-5 9 5-9 5-9-5z"/><path d="M3 9v6l9 5 9-5V9"/>',
        bg:'var(--blue-soft)', cl:'#3778c9',
        foot:`约 ${Math.round(total/12).toLocaleString('zh-CN')} 吨/月 · 许可证核准规模` },
      { label:'处理成本参考', val:fmtMoney(avgCost), unit:'/吨',
        ico:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
        bg:'var(--amber-soft)', cl:'var(--amber)',
        foot:'按焚烧 / 填埋 / 资源化方式行业参考，不是企业报价' },
      { label:'处理效率参考', val:Math.round(avgEff), unit:'%',
        ico:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>',
        bg:'var(--lime-soft)', cl:'#5d9b1f',
        foot:'按处置方式工艺参考；实际负荷 / 运行效率未公开' }
    ];
    box.innerHTML = kpis.map(k => `
      <div class="card kpi pp-kpi">
        <div class="kpi-top"><div class="kpi-ico" style="background:${k.bg}">
          <svg viewBox="0 0 24 24" style="stroke:${k.cl}">${k.ico}</svg></div>
          <div class="kpi-label">${k.label}</div></div>
        <div class="kpi-val num">${k.val}${k.unit?`<small>${k.unit}</small>`:''}</div>
        <div class="kpi-foot">${k.foot}</div>
      </div>`).join('');
  }

  /* ---------- 筛选 ---------- */
  function renderFilters(plants){
    const typesBox = document.querySelector('#pp-types');
    const citySel = document.querySelector('#pp-city');
    const count = document.querySelector('#pp-count');
    if (!typesBox || !citySel) return;
    const ms = methodsOf(plants);
    typesBox.innerHTML = `
      <button type="button" class="pp-chip ${ui.method==='all'?'on':''}" data-pp-method="all">全部方式</button>
      ${ms.map(m => `<button type="button" class="pp-chip ${ui.method===m?'on':''}" data-pp-method="${esc(m)}">${esc(m)}</button>`).join('')}`;
    const cities = [...new Set(plants.map(p=>p.city))].sort((a,b)=>a.localeCompare(b,'zh'));
    citySel.innerHTML = `<option value="all">全部城市</option>` +
      cities.map(c => `<option value="${esc(c)}"${ui.city===c?' selected':''}>${esc(c)}</option>`).join('');
    const list = filtered(plants);
    if (count) count.textContent = `${list.length} / ${plants.length} 家`;
  }

  /* ---------- 地图 ---------- */
  function renderMap(plants){
    const svg = document.querySelector('#pp-map');
    if (!svg || !GEO) return;
    const list = filtered(plants);
    const ids = new Set(list.map(p=>p.id));
    const cityGroups = {};
    plants.forEach(p => { (cityGroups[p.city] = cityGroups[p.city] || []).push(p); });

    const cityPaths = GEO.features.map(f => {
      const has = !!cityGroups[f.short] || !!cityGroups[f.name.replace(/市|自治州|林区/g,'')];
      return `<path class="pp-city${has?' has':''}${ui.city===f.short?' sel':''}" data-pp-city="${esc(f.short)}" d="${f.d}"/>`;
    }).join('');

    const cityLabels = GEO.features.map(f => {
      const arr = cityGroups[f.short] || cityGroups[f.name.replace(/市|自治州|林区/g,'')] || [];
      const y = f.center[1] - (arr.length > 1 ? 48 : 17);
      return `<text class="pp-city-label" x="${f.center[0]}" y="${y}" text-anchor="middle">${esc(f.short)}</text>`;
    }).join('');

    const dots = plants.map(p => {
      const color = methodColor(p);
      const dim = !ids.has(p.id);
      const sel = p.id === ui.selected;
      const r = p.r, ringR = r + 4;
      const lx = p.xy[0] > 800 ? p.xy[0]-r-4 : p.xy[0]+r+4;
      const anchor = p.xy[0] > 800 ? 'end' : 'start';
      return `<g class="pp-plant${dim?' dim':''}${sel?' sel':''}" data-pp-plant="${esc(p.id)}"
          tabindex="${dim?'-1':'0'}" role="button" aria-label="${esc(p.name)}，${esc(p.city)}，核准能力 ${fmtCap(p.cap)}">
        ${sel?`<circle class="pp-sel-halo" cx="${p.xy[0]}" cy="${p.xy[1]}" r="${r+8}"/>`:''}
        <circle class="pp-load-ring" cx="${p.xy[0]}" cy="${p.xy[1]}" r="${ringR}" stroke="${color}" stroke-opacity=".28"/>
        <circle class="pp-dot" cx="${p.xy[0]}" cy="${p.xy[1]}" r="${r}" fill="${color}"/>
        <circle class="pp-dot-in" cx="${p.xy[0]}" cy="${p.xy[1]}" r="${Math.max(2.2,r*.26)}" fill="#fff" opacity=".9"/>
        ${sel?`<text class="pp-plant-name" x="${lx}" y="${p.xy[1]+3}" text-anchor="${anchor}">${esc(p.name)}</text>`:''}
        <title>${esc(p.name)} · ${esc(p.city)} · ${fmtCap(p.cap)}</title>
      </g>`;
    }).join('');

    svg.innerHTML = `<defs>
      <filter id="pp-shadow" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="1.8" flood-color="#17362b" flood-opacity=".22"/>
      </filter>
    </defs>
    <g class="pp-cities">${cityPaths}</g>
    <g class="pp-city-labels">${cityLabels}</g>
    <g class="pp-dots">${dots}</g>`;
    centerStage();
  }

  function centerStage(){
    if (centered) return;
    setTimeout(() => {
      const stage = document.querySelector('#pp-stage');
      if (stage && stage.scrollWidth > stage.clientWidth + 4){
        stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) * .72;
      }
      centered = true;
    }, 80);
  }

  function showTip(html, ev){
    const stage = document.querySelector('#pp-stage'), tip = document.querySelector('#pp-tooltip');
    if (!stage || !tip) return;
    tip.innerHTML = html; tip.hidden = false;
    const r = stage.getBoundingClientRect();
    let x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14;
    x = Math.min(Math.max(8, x), r.width - tip.offsetWidth - 8);
    y = Math.min(Math.max(8, y), r.height - tip.offsetHeight - 8);
    tip.style.left = x+'px'; tip.style.top = y+'px';
  }
  function hideTip(){ const t = document.querySelector('#pp-tooltip'); if (t) t.hidden = true; }

  function renderLegend(){
    const box = document.querySelector('#pp-legend');
    if (!box) return;
    box.innerHTML = `
      <div class="pp-legend-row">
        ${Object.entries(METHOD_COLORS).map(([m,c]) => `<span class="pp-lg"><i style="background:${c}"></i>${esc(m)}</span>`).join('')}
      </div>
      <div class="pp-legend-row">
        <span class="pp-lg"><i class="size1"></i><i class="size2"></i>圆越大核准能力越大</span>
        <span class="pp-lg"><i class="ring"></i>持证经营单位</span>
        <span class="pp-lg pp-source">数据：${esc(META.source||'湖北省生态环境厅')} · 截至 ${esc(META.asOf||'2025-06-05')}</span>
        <span class="pp-legend-note">成本 / 效率为行业参考，实际运行数据未公开</span>
      </div>`;
  }

  /* ---------- 侧栏 ---------- */
  function renderSide(plants){
    const box = document.querySelector('#pp-side');
    if (!box) return;
    const p = selectedPlant(plants);
    if (p){
      const methods = (p.methods||[]).map(m=>`<span class="tag tag-soft">${esc(m)}</span>`).join('');
      box.innerHTML = `
        <div class="pp-side-head">
          <div class="pp-eyebrow">Actual Status · 湖北省</div>
          <div class="pp-title">${esc(p.name)}<small>· ${esc(p.city)}</small></div>
          <div class="pp-tags">
            <span class="pp-status"><i></i>持证经营</span>
            <span class="tag tag-soft">${esc(p.license)}</span>
            ${methods}
            <button type="button" class="pp-back" data-pp-back>返回列表</button>
          </div>
        </div>
        <div class="pp-side-body">
          <div class="pp-sec" style="margin-top:0">
            <div class="pp-sec-head"><span class="pp-sec-title">核准能力 · 废物 → 去向</span><span class="pp-sec-sub">${fmtCap(p.cap)}</span></div>
            <div class="pp-flow">
              <div class="pp-flow-col">
                <div class="pp-flow-lbl">接收废物</div>
                <div class="pp-flow-chip">危险废物</div>
                <div class="pp-flow-chip" style="font-size:9px;color:#70877e">${esc(p.accepts)}</div>
              </div>
              <div class="pp-flow-arrow">→</div>
              <div class="pp-flow-col">
                <div class="pp-flow-lbl">处置去向</div>
                ${(p.outputs||[]).map(o => `<div class="pp-flow-chip">${esc(o)}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="pp-metric-grid">
            <div class="pp-metric"><div class="l"><span>核准能力</span><span>许可证</span></div>
              <div class="v">${(p.cap/10000).toFixed(2)}<small>万吨/年</small></div>
              <div class="s">约 ${fmtMonth(p.cap)}</div>
            </div>
            <div class="pp-metric"><div class="l"><span>经营方式</span><span>公开名录</span></div>
              <div class="v" style="font-size:13px;line-height:1.4">${esc(p.method)}</div>
              <div class="s">${esc((p.methods||[]).join(' / '))}</div>
            </div>
            <div class="pp-metric"><div class="l"><span>处理成本参考</span><span>行业参考</span></div>
              <div class="v">¥${p.costMin}–${p.costMax}<small>/吨</small></div>
              <div class="s">实际合同价未公开</div>
            </div>
            <div class="pp-metric"><div class="l"><span>处理效率参考</span><span>工艺参考</span></div>
              <div class="v">${p.eff}<small>%</small></div>
              <div class="pp-bar"><i style="width:${p.eff}%"></i></div>
              <div class="s">实际负荷 / 运行效率未公开</div>
            </div>
          </div>
          <div class="pp-sec">
            <div class="pp-sec-head"><span class="pp-sec-title">许可证信息</span><span class="pp-sec-sub">公开名录</span></div>
            <div class="pp-row" style="cursor:default"><span class="nm">许可证编号</span><span class="cap">${esc(p.license)}</span></div>
            <div class="pp-row" style="cursor:default"><span class="nm">设施地址</span><span class="eff" style="max-width:60%;white-space:normal;text-align:right">${esc(p.address)}</span></div>
            <div class="pp-row" style="cursor:default"><span class="nm">名录日期</span><span class="cap">${esc(META.asOf||'2025-06-05')}</span></div>
          </div>
          <div class="pp-note">
            企业名称、许可证编号、经营方式、核准规模、地址来自湖北省生态环境厅公开名录；处理成本与效率为按处置方式的行业参考，企业实际运行数据未公开。
            <a href="${esc(META.url||'#')}" target="_blank" rel="noopener">查看名录原文</a>
          </div>
        </div>`;
      return;
    }

    const list = filtered(plants);
    const total = plants.reduce((a,x)=>a+x.cap,0);
    box.innerHTML = `
      <div class="pp-side-head">
        <div class="pp-eyebrow">Actual Status · 湖北省</div>
        <div class="pp-title">实际状况<small>· 持证处理厂</small></div>
        <div class="pp-tags">
          <span class="tag tag-green">${plants.length} 家样本</span>
          <span class="tag tag-soft">${new Set(plants.map(p=>p.city)).size} 个市州</span>
          <span class="tag tag-amber">${(total/10000).toFixed(2)} 万吨/年</span>
        </div>
      </div>
      <div class="pp-side-body">
        <div class="pp-stat-grid">
          <div class="pp-stat"><div class="l">核准处理能力</div><div class="v">${(total/10000).toFixed(2)}<small>万吨/年</small></div></div>
          <div class="pp-stat"><div class="l">折合月能力</div><div class="v">${Math.round(total/12/1000)}<small>千吨/月</small></div></div>
          <div class="pp-stat"><div class="l">许可证样本</div><div class="v">${plants.length}<small>家</small></div></div>
          <div class="pp-stat"><div class="l">公开名录</div><div class="v" style="font-size:12px">${esc(META.asOf||'2025-06-05')}</div></div>
        </div>
        <div class="pp-sec">
          <div class="pp-sec-head"><span class="pp-sec-title">处理厂列表</span><span class="pp-sec-sub">${list.length} 家 · 按能力</span></div>
          <div class="pp-list">
            ${list.slice().sort((a,b)=>b.cap-a.cap).map(p=>`
              <button type="button" class="pp-row" data-pp-select="${esc(p.id)}">
                <span class="dot" style="background:${methodColor(p)}"></span>
                <span class="nm">${esc(p.name)}</span>
                <span class="ct">${esc(p.city)}</span>
                <span class="cap">${(p.cap/10000).toFixed(1)} 万吨</span>
              </button>`).join('') || `<div class="pp-empty">没有符合条件的处理厂</div>`}
          </div>
        </div>
        <div class="pp-note">
          点击地图圆圈或列表查看许可证、经营方式、核准能力、处置去向与成本 / 效率参考。
          本页是公开持证名录样本，不是平台撮合用的演示加工厂；实际负荷与合同价未公开。
          <a href="${esc(META.url||'#')}" target="_blank" rel="noopener">查看名录原文</a>
        </div>
      </div>`;
  }

  /* ---------- 台账 ---------- */
  function renderTable(plants){
    const tbody = document.querySelector('#pp-tbody');
    if (!tbody) return;
    const list = filtered(plants).slice().sort((a,b)=>b.cap-a.cap);
    tbody.innerHTML = list.map(p => `
      <tr data-pp-select="${esc(p.id)}" tabindex="0" class="${p.id===ui.selected?'sel':''}">
        <td><div class="nm">${esc(p.name)}</div><div class="sub">${esc(p.city)} · ${esc(p.license)}</div></td>
        <td>${esc(p.city)}</td>
        <td>${esc(p.license)}</td>
        <td><span class="tag" style="background:${methodColor(p)}18;color:${methodColor(p)}">${esc(p.method)}</span></td>
        <td class="num">${(p.cap/10000).toFixed(2)} 万吨/年</td>
        <td class="num">¥${p.costMin}–${p.costMax}/t</td>
        <td class="num">${p.eff}%（参考）</td>
      </tr>`).join('') || `<tr><td colspan="7" class="pp-empty">没有符合条件的处理厂</td></tr>`;
  }

  function renderAll(){
    const plants = buildPlants();
    if (ui.selected && !plants.some(p=>p.id===ui.selected)) ui.selected = null;
    const ms = methodsOf(plants);
    if (ui.method !== 'all' && !ms.includes(ui.method)) ui.method = 'all';
    const cities = new Set(plants.map(p=>p.city));
    if (ui.city !== 'all' && !cities.has(ui.city)) ui.city = 'all';
    renderKpis(plants);
    renderFilters(plants);
    renderMap(plants);
    renderSide(plants);
    renderTable(plants);
  }

  function select(id){
    ui.selected = id;
    hideTip();
    const plants = buildPlants();
    renderMap(plants); renderSide(plants); renderTable(plants);
    const side = document.querySelector('#pp-side'); if (side) side.scrollTop = 0;
  }

  function bind(){
    if (bound) return;
    const svg = document.querySelector('#pp-map');
    if (!svg) return;
    bound = true;

    svg.addEventListener('click', e => {
      const dot = e.target.closest('.pp-plant');
      if (dot && !dot.classList.contains('dim')){ select(dot.dataset.ppPlant); return; }
      const city = e.target.closest('.pp-city');
      if (city){
        ui.city = ui.city === city.dataset.ppCity ? 'all' : city.dataset.ppCity;
        ui.selected = null; renderAll(); return;
      }
      ui.selected = null;
      const p = buildPlants(); renderMap(p); renderSide(p); renderTable(p);
    });
    svg.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const dot = e.target.closest('.pp-plant');
      if (dot){ e.preventDefault(); select(dot.dataset.ppPlant); }
    });
    svg.addEventListener('mousemove', e => {
      const dot = e.target.closest('.pp-plant');
      if (dot && !dot.classList.contains('dim')){
        const p = buildPlants().find(x=>x.id===dot.dataset.ppPlant);
        if (p){
          showTip(`<div class="tt-title">${esc(p.name)}<small>${esc(p.city)}</small></div>
            <div class="tt-row"><span>许可证</span><b>${esc(p.license)}</b></div>
            <div class="tt-row"><span>核准能力</span><b>${fmtCap(p.cap)}</b></div>
            <div class="tt-row"><span>经营方式</span><b>${esc(p.method)}</b></div>
            <div class="tt-row"><span>成本参考</span><b>¥${p.costMin}–${p.costMax}/吨</b></div>`, e);
        }
        return;
      }
      const city = e.target.closest('.pp-city');
      if (city){
        const arr = buildPlants().filter(p=>p.city===city.dataset.ppCity);
        if (arr.length){
          showTip(`<div class="tt-title">${esc(city.dataset.ppCity)}<small>${arr.length} 家持证单位</small></div>
            <div class="tt-row"><span>合计能力</span><b>${(arr.reduce((a,p)=>a+p.cap,0)/10000).toFixed(2)} 万吨/年</b></div>
            <div class="tt-row"><span>点击筛选</span><b>只显示该市</b></div>`, e);
          return;
        }
      }
      hideTip();
    });
    svg.addEventListener('mouseleave', hideTip);

    document.querySelector('#pp-types')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-pp-method]');
      if (!btn) return;
      ui.method = btn.dataset.ppMethod; ui.selected = null; renderAll();
    });
    document.querySelector('#pp-city')?.addEventListener('change', e => {
      ui.city = e.target.value; ui.selected = null; renderAll();
    });
    document.querySelector('#pp-search')?.addEventListener('input', e => {
      ui.q = e.target.value;
      const p = buildPlants();
      if (ui.selected && !filtered(p).some(x=>x.id===ui.selected)) ui.selected = null;
      renderFilters(p); renderMap(p); renderSide(p); renderTable(p);
    });
    document.querySelector('#pp-reset-filter')?.addEventListener('click', () => {
      ui.method = 'all'; ui.city = 'all'; ui.q = ''; ui.selected = null;
      const s = document.querySelector('#pp-search'); if (s) s.value = '';
      renderAll();
    });
    const side = document.querySelector('#pp-side');
    side?.addEventListener('click', e => {
      if (e.target.closest('[data-pp-back]')){
        ui.selected = null; const p = buildPlants(); renderMap(p); renderSide(p); renderTable(p); return;
      }
      const row = e.target.closest('[data-pp-select]');
      if (row) select(row.dataset.ppSelect);
    });
    document.querySelector('#pp-tbody')?.addEventListener('click', e => {
      const row = e.target.closest('[data-pp-select]');
      if (row) select(row.dataset.ppSelect);
    });
  }

  window.renderPlantMapView = function(){
    if (!document.querySelector('#pp-map')) return;
    if (!GEO || !DATA.length) return;
    renderLegend();
    renderAll();
  };
  window.bindPlantMapActions = bind;
})();
