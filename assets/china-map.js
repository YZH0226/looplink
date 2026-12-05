/* =========================================================
   全国处理厂地图：全国省份 → 省级城市 → 处理厂圆点
   数据：assets/demo-plants-map.js（100 家演示处理厂）
   底图：assets/geo-china.js（DataV 行政区划简化，离线）
   ========================================================= */
(function(){
  'use strict';

  const GEO = window.CHINA_GEO;
  const DATA = window.DEMO_PLANTS_MAP;
  if (!GEO || !DATA) return;

  const BASE_PLANTS = DATA.plants || [];
  const PLANTS = BASE_PLANTS.slice();
  const PROVINCES = GEO.provinces || [];
  const MAPS = GEO.provinceMaps || {};
  const PJ = GEO.projection || {};
  const TYPE_COLOR = { '综合型':'#0f8b6c', '单类型':'#c58a32' };

  const byShort = {};
  PROVINCES.forEach(p => { byShort[p.short] = p; });

  const WASTE_ORDER = ['废纸','废塑料','废金属','电子废弃物','废纺织品','废橡胶','餐厨垃圾','废旧锂电池','废木材','废玻璃'];
  const plantProv = {};
  const wasteCounts = {};
  function rebuildPlantIndexes(){
    Object.keys(plantProv).forEach(k=>delete plantProv[k]);
    Object.keys(wasteCounts).forEach(k=>delete wasteCounts[k]);
    PLANTS.forEach(p => {
      plantProv[p.id] = byShort[p.province] || PROVINCES.find(x=>x.name===p.province) || null;
      (p.accepts||[]).forEach(t => { wasteCounts[t] = (wasteCounts[t]||0)+1; });
    });
  }
  rebuildPlantIndexes();

  let userPlantsLoaded = false;
  function loadUserPlants(){
    if (userPlantsLoaded) return;
    userPlantsLoaded = true;
    let raw = {};
    try{ raw = JSON.parse(localStorage.getItem('looplink.state.v1') || '{}') || {}; }catch(e){ return; }
    const cityMap = window.LOOPLINK_CITY || {};
    (raw.processors || []).forEach((p, idx) => {
      if (!p || p.source !== 'user' || p.status !== 'published') return;
      if (PLANTS.some(x=>x.id===p.id)) return;
      const prov = PROVINCES.find(x=>x.short===p.province || x.name===p.province);
      if (!prov) return;
      let ll = null;
      const cityKey = String(p.city||'').replace(/市$/,'');
      if (Number.isFinite(p.lat) && Number.isFinite(p.lng)) ll = {lat:p.lat, lng:p.lng};
      else if (cityMap[cityKey]) ll = {lat:cityMap[cityKey][0], lng:cityMap[cityKey][1]};
      else { const c = unproject(prov.center[0], prov.center[1]); ll = {lat:c.lat, lng:c.lng}; }
      const off = ((idx % 7) - 3) * 0.035;
      const accepts = (p.accepts || []).filter(t=>WASTE_ORDER.includes(t));
      if (!accepts.length) return;
      PLANTS.push({
        id:p.id, name:p.name, province:p.province, city:p.city,
        lat:ll.lat + off, lng:ll.lng + off * 0.8,
        type: accepts.length > 1 ? '综合型' : '单类型',
        accepts, outputs: p.outputs || [],
        cap: Number(p.cap)||0, load: Number(p.load)||0,
        rating: Number(p.rating)||4.5,
        address: p.address || `本地登记 · ${p.province}${p.city}`,
        source:'user', status:'published', isUser:true
      });
    });
    rebuildPlantIndexes();
  }

  const ui = { province:null, selected:null, waste:'all', coverage:false, region:null, coverageData:null, nearby:null, zoom:1, panX:0, panY:0 };
  const MAP_STATE_KEY = 'looplink.map.v1';

  function readMapUrl(){
    let saved = {};
    try{ saved = JSON.parse(localStorage.getItem(MAP_STATE_KEY) || '{}') || {}; }catch(e){}
    const p = new URLSearchParams(location.search);
    const type = p.get('type') || saved.type;
    if (type && WASTE_ORDER.includes(type)) ui.waste = type;
    const prov = p.get('province') || saved.province;
    if (prov && MAPS[String(prov)]) ui.province = String(prov);
    const cov = p.get('coverage') || (saved.coverage ? '1' : '');
    if (ui.waste !== 'all' && cov === '1') ui.coverage = true;
    const z = Number(p.get('zoom') || saved.zoom || 1);
    if (Number.isFinite(z)) ui.zoom = Math.max(1, Math.min(5, z));
    const plant = p.get('plant') || saved.plant;
    if (plant && plantById(plant)) ui.selected = plant;
  }
  function syncMapUrl(){
    try{
      localStorage.setItem(MAP_STATE_KEY, JSON.stringify({
        type:ui.waste, province:ui.province, coverage:ui.coverage ? 1 : 0, zoom:ui.zoom, plant:ui.selected
      }));
    }catch(e){}
    const u = new URL(location.href);
    if (ui.waste !== 'all') u.searchParams.set('type', ui.waste); else u.searchParams.delete('type');
    if (ui.province) u.searchParams.set('province', ui.province); else u.searchParams.delete('province');
    if (ui.coverage && ui.waste !== 'all') u.searchParams.set('coverage','1'); else u.searchParams.delete('coverage');
    if (ui.zoom > 1) u.searchParams.set('zoom', ui.zoom.toFixed(1)); else u.searchParams.delete('zoom');
    if (ui.selected) u.searchParams.set('plant', ui.selected); else u.searchParams.delete('plant');
    history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
  }

  function applyZoomTransform(svg){
    if (!svg) return;
    const g = svg.querySelector('.cm-zoom-layer');
    const vb = svg.viewBox.baseVal;
    if (!g || !vb || !vb.width) return;
    const z = ui.zoom;
    const tx = (vb.x + vb.width / 2) * (1 - z) + ui.panX;
    const ty = (vb.y + vb.height / 2) * (1 - z) + ui.panY;
    g.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${z.toFixed(3)})`);
    const val = document.querySelector('#cm-zoom-val');
    if (val) val.textContent = z.toFixed(1) + '×';
  }
  function wrapZoom(html, svg){
    const vb = svg.viewBox.baseVal;
    const z = ui.zoom;
    const tx = (vb.x + vb.width / 2) * (1 - z) + ui.panX;
    const ty = (vb.y + vb.height / 2) * (1 - z) + ui.panY;
    return `<g class="cm-zoom-layer" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${z.toFixed(3)})">${html}</g>`;
  }
  function setZoom(z, sync){
    ui.zoom = Math.max(1, Math.min(5, Math.round(z * 10) / 10));
    if (ui.zoom === 1){ ui.panX = 0; ui.panY = 0; }
    const svg = document.querySelector('#cm-map');
    applyZoomTransform(svg);
    if (svg) svg.style.cursor = ui.zoom > 1 ? 'grab' : 'default';
    if (sync !== false) syncMapUrl();
  }
  function resetZoom(){ ui.panX = 0; ui.panY = 0; setZoom(1); }

  function bindZoom(){
    const stage = document.querySelector('#cm-stage');
    const svg = document.querySelector('#cm-map');
    if (!stage || !svg) return;
    stage.querySelectorAll('[data-zoom]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const a = btn.dataset.zoom;
        if (a === 'in') setZoom(ui.zoom + 0.5);
        else if (a === 'out') setZoom(ui.zoom - 0.5);
        else resetZoom();
      });
    });
    stage.addEventListener('wheel', e=>{
      if (!e.target.closest('#cm-map')) return;
      e.preventDefault();
      setZoom(ui.zoom + (e.deltaY < 0 ? 0.5 : -0.5));
    }, {passive:false});

    let dragging = false, moved = false, sx=0, sy=0, px=0, py=0;
    svg.addEventListener('pointerdown', e=>{
      if (ui.zoom <= 1) return;
      dragging = true; moved = false; sx=e.clientX; sy=e.clientY; px=ui.panX; py=ui.panY;
      svg.style.cursor = 'grabbing';
    });
    svg.addEventListener('pointermove', e=>{
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      const vb = svg.viewBox.baseVal;
      const rect = svg.getBoundingClientRect();
      ui.panX = px + dx * vb.width / Math.max(rect.width,1);
      ui.panY = py + dy * vb.height / Math.max(rect.height,1);
      applyZoomTransform(svg);
    });
    svg.addEventListener('pointerup', ()=>{
      dragging = false; svg.style.cursor = ui.zoom > 1 ? 'grab' : 'default';
      if (moved) setTimeout(()=>{ moved = false; }, 0);
    });
    svg.addEventListener('pointerleave', ()=>{
      dragging = false; svg.style.cursor = ui.zoom > 1 ? 'grab' : 'default';
    });
    svg.addEventListener('click', e=>{
      if (moved){ e.stopPropagation(); e.preventDefault(); }
    }, true);
    svg.style.cursor = ui.zoom > 1 ? 'grab' : 'default';
    applyZoomTransform(svg);
  }
  let bound = false;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
  const typeColor = p => TYPE_COLOR[p.type] || '#0f8b6c';

  /* ---------- 投影：与离线 GeoJSON 生成脚本一致 ---------- */
  const merc = lat => Math.log(Math.tan(Math.PI/4 + Math.max(-85, Math.min(85, lat))*Math.PI/360))*180/Math.PI;
  const MY_MAX = merc(PJ.latMax || 53.6), MY_MIN = merc(PJ.latMin || 17.5);
  function project(lng, lat){
    const x = (PJ.pad||10) + (lng - (PJ.lonMin||73.5)) / (((PJ.lonMax||135) - (PJ.lonMin||73.5))) * ((PJ.w||1000) - 2*(PJ.pad||10));
    const y = (PJ.pad||10) + (MY_MAX - merc(lat)) / (MY_MAX - MY_MIN) * ((PJ.h||760) - 2*(PJ.pad||10));
    return [x,y];
  }

  function provinceByAdcode(ad){ return PROVINCES.find(p => String(p.adcode) === String(ad)) || null; }
  function plantById(id){ return PLANTS.find(p => p.id === id) || null; }
  function filteredPlants(){
    return ui.waste === 'all' ? PLANTS : PLANTS.filter(p => (p.accepts||[]).includes(ui.waste));
  }
  function provincePlants(ad, list){
    return (list || filteredPlants()).filter(p => {
      const prov = plantProv[p.id];
      return prov && String(prov.adcode) === String(ad);
    });
  }
  function provinceCounts(list){
    const arr = list || filteredPlants();
    const pset = new Set(arr.map(p=>p.province));
    const cset = new Set(arr.map(p=>p.province+'|'+p.city));
    const comp = arr.filter(p=>p.type==='综合型').length;
    return { plants:arr.length, provinces:pset.size, cities:cset.size, comp };
  }

  /* ---------- 覆盖范围：区域 → 唯一处理厂 ---------- */
  const COST_BASE = { '废纸':220,'废塑料':380,'废金属':300,'电子废弃物':680,'废纺织品':340,
                      '废橡胶':400,'餐厨垃圾':260,'废旧锂电池':760,'废木材':200,'废玻璃':180 };
  function unproject(x,y){
    const lon = (PJ.lonMin||73.5) + ((x-(PJ.pad||10)) / (((PJ.w||1000)-2*(PJ.pad||10)))) * ((PJ.lonMax||135)-(PJ.lonMin||73.5));
    const my = MY_MAX - ((y-(PJ.pad||10)) / (((PJ.h||760)-2*(PJ.pad||10)))) * (MY_MAX-MY_MIN);
    const lat = (2*Math.atan(Math.exp(my*Math.PI/180)) - Math.PI/2) * 180/Math.PI;
    return { lat, lng:lon };
  }
  function plantCost(p){
    const base = COST_BASE[(p.accepts||[])[0]] || 300;
    const load = (p.load||0) / Math.max(1,p.cap||1);
    return Math.round(base * (1 + load*.15) * (1 + (1-(p.rating||4.5)/5)*.25));
  }
  function plantEff(p){
    return clamp((p.outputs||[]).reduce((a,o)=>a+(Number(o.ratio)||0),0), .25, .98);
  }
  function plantColor(p){
    let h=0; for (const ch of String(p.id)) h=(h*31 + ch.charCodeAt(0))%360;
    return `hsl(${h} 56% 70%)`;
  }
  function haversineKm(aLat,aLng,bLat,bLng){
    const R=6371.0088, p1=aLat*Math.PI/180, p2=bLat*Math.PI/180;
    const dp=(bLat-aLat)*Math.PI/180, dl=(bLng-aLng)*Math.PI/180;
    const h=Math.sin(dp/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2;
    return 2*R*Math.asin(Math.sqrt(h));
  }
  function allCityRegions(){
    const out=[];
    Object.entries(MAPS).forEach(([ad,pm]) => {
      const prov = provinceByAdcode(ad);
      (pm.cities||[]).forEach((c,i) => {
        const ll = unproject(c.center[0], c.center[1]);
        out.push({
          id:`c:${ad}:${i}`, adcode:c.adcode, name:c.name, short:c.short,
          center:c.center, path:c.d, kind:'city',
          provinceAdcode:String(ad), provinceShort:prov ? prov.short : '', ll
        });
      });
    });
    return out;
  }

  function allocateCaps(candidates,total){
    const free = candidates.map(p => Math.max(0, (p.cap||0)-(p.load||0)));
    const sum = free.reduce((a,b)=>a+b,0);
    if (!sum) {
      const base=Math.floor(total/Math.max(1,candidates.length));
      const caps=candidates.map(()=>base);
      for (let k=0;k<total-base*caps.length;k++) caps[k%caps.length]++;
      return caps;
    }
    const raw = free.map(v => total*v/sum);
    const caps = raw.map(v => Math.floor(v));
    let rem = total - caps.reduce((a,b)=>a+b,0);
    raw.map((v,i)=>({i,frac:v-Math.floor(v)})).sort((a,b)=>b.frac-a.frac).forEach(x => {
      if (rem-- > 0) caps[x.i]++;
    });
    return caps;
  }

  function generalCost(p, region){
    const km = haversineKm(p.lat,p.lng,region.ll.lat,region.ll.lng);
    const transport = Math.round(km*0.35 + 25);       // 公路运费，元/吨
    const cost = plantCost(p);                         // 演示处理成本，元/吨
    const eff = plantEff(p);
    return {
      km, transport, cost, eff,
      score: transport + Math.round(cost*.60) + Math.round((1-eff)*350) + Math.round((5-(p.rating||4.5))*25)
    };
  }

  /* 容量约束的最小费用分配（source→区域→处理厂→sink） */
  function minCostAssign(regions, candidates, caps){
    const R=regions.length, P=candidates.length;
    const S=0, RB=1, PB=1+R, T=1+R+P, N=T+1;
    const g=Array.from({length:N},()=>[]);
    const add=(u,v,cap,cost)=>{
      const a={to:v, rev:g[v].length, cap, cost};
      const b={to:u, rev:g[u].length, cap:0, cost:-cost};
      g[u].push(a); g[v].push(b); return a;
    };
    regions.forEach((r,i)=>add(S,RB+i,1,0));
    const edges=[];
    for (let i=0;i<R;i++){
      for (let j=0;j<P;j++){
        const c=generalCost(candidates[j], regions[i]);
        edges.push({i,j,c,e:add(RB+i,PB+j,1,c.score)});
      }
    }
    candidates.forEach((p,j)=>add(PB+j,T,caps[j],0));
    let flow=0;
    while (flow<R){
      const dist=Array(N).fill(1e15), prevV=Array(N).fill(-1), prevE=Array(N).fill(-1);
      const inq=Array(N).fill(false), q=[S];
      dist[S]=0; inq[S]=true;
      while (q.length){
        const u=q.shift(); inq[u]=false;
        const adj=g[u];
        for (let k=0;k<adj.length;k++){
          const e=adj[k];
          if (e.cap>0 && dist[e.to] > dist[u]+e.cost + 1e-9){
            dist[e.to]=dist[u]+e.cost; prevV[e.to]=u; prevE[e.to]=k;
            if (!inq[e.to]){ inq[e.to]=true; q.push(e.to); }
          }
        }
      }
      if (prevV[T]===-1) break;
      let addf=R-flow;
      for (let v=T; v!==S; v=prevV[v]) addf=Math.min(addf, g[prevV[v]][prevE[v]].cap);
      for (let v=T; v!==S; v=prevV[v]){
        const u=prevV[v], e=g[u][prevE[v]];
        e.cap-=addf; g[v][e.rev].cap+=addf;
      }
      flow+=addf;
    }
    const assign=Array(R).fill(-1);
    edges.forEach(({i,j,e}) => { if (e.cap===0) assign[i]=j; });
    const result=regions.map((r,i) => {
      let j=assign[i];
      if (j<0){
        // 理论上容量总和=区域数；兜底选最近厂
        let best=0, bd=Infinity;
        candidates.forEach((p,k)=>{ const d=haversineKm(p.lat,p.lng,r.ll.lat,r.ll.lng); if(d<bd){bd=d;best=k;} });
        j=best;
      }
      const info=generalCost(candidates[j], r);
      return {region:r, p:candidates[j], ...info};
    });
    return result;
  }

  let coverageCache={key:null,data:null};
  function buildNationalCoverage(list){
    const regions=allCityRegions();
    const candidates=list;
    const caps=allocateCaps(candidates,regions.length);
    const assigned=minCostAssign(regions,candidates,caps);
    const byPlant={};
    assigned.forEach(a => { (byPlant[a.p.id]=byPlant[a.p.id]||{p:a.p,regions:[],cap:caps[candidates.indexOf(a.p)]}).regions.push(a); });
    const colors={}; candidates.forEach(p=>colors[p.id]=plantColor(p));
    return {level:'national', assigned, byPlant, colors, candidates, caps};
  }
  function getNationalCoverage(list){
    const key=ui.waste;
    if (coverageCache.key!==key || !coverageCache.data){
      coverageCache={key, data:buildNationalCoverage(list)};
    }
    return coverageCache.data;
  }
  function scopeCoverage(data,ad){
    const assigned=data.assigned.filter(a=>a.region.provinceAdcode===String(ad));
    const byPlant={};
    assigned.forEach(a=>{ (byPlant[a.p.id]=byPlant[a.p.id]||{p:a.p,regions:[],cap:data.byPlant[a.p.id]?.cap||0}).regions.push(a); });
    return {...data, level:'province', assigned, byPlant};
  }
  function renderCoverage(svg, list){
    const base=getNationalCoverage(list);
    const data=ui.province ? scopeCoverage(base, ui.province) : base;
    ui.coverageData=data;
    const national=!ui.province;
    const vb=national ? [0,0,1000,760] : ((MAPS[String(ui.province)]||{}).viewBox||[0,0,1000,760]);
    svg.setAttribute('viewBox', vb.join(' '));
    const labels=national
      ? PROVINCES.map(p=>`<text class="cm-province-label has" x="${p.center[0]}" y="${p.center[1]}">${esc(p.short)}</text>`).join('')
      : (MAPS[String(ui.province)]?.cities||[]).map(c=>{
          const fs=clamp(vb[2]/80,.55,3.2);
          return `<text class="cm-city-label has" x="${c.center[0]}" y="${c.center[1]}" font-size="${fs.toFixed(2)}">${esc(c.short)}</text>`;
        }).join('');
    const paths=data.assigned.map(a=>{
      if (!a.region || !a.p) return '';
      const sel=a.region.id===ui.region ? ' sel' : '';
      return `<path class="cm-region${sel}" data-cm-region="${esc(a.region.id)}" d="${a.region.path}"
        fill="${data.colors[a.p.id]}" fill-opacity=".82"><title>${esc(a.region.name)} · ${esc(a.p.name)}</title></path>`;
    }).join('');
    const dots=data.candidates.map(p=>{
      const [x,y]=project(p.lng,p.lat);
      const r=national ? 2.3 : clamp(vb[2]/260,.32,1.4);
      return `<g><circle class="cm-cover-dot" cx="${x}" cy="${y}" r="${r}"/><circle class="cm-cover-dot-core" cx="${x}" cy="${y}" r="${Math.max(.16,r*.35)}"/></g>`;
    }).join('');
    const inner = national
      ? `<g class="cm-regions">${paths}</g><g class="cm-province-labels">${labels}</g><g>${dots}</g>`
      : `<g class="cm-regions">${paths}</g><g class="cm-city-labels">${labels}</g><g>${dots}</g>`;
    svg.innerHTML = wrapZoom(inner, svg);
    applyZoomTransform(svg);
  }
  /* ---------- 附近处理厂查询 ---------- */
  function nearbyResults(type, lat, lng){
    const nearest = PLANTS
      .filter(p => (p.accepts||[]).includes(type))
      .map(p => ({ p, km:haversineKm(lat,lng,p.lat,p.lng) }))
      .sort((a,b) => a.km-b.km || a.p.id.localeCompare(b.p.id))
      .slice(0,5)
      .map((r,i) => ({
        ...r,
        distanceRank: i+1,
        eval: window.PlantEval ? window.PlantEval.evaluatePlant(r.p, type, lat, lng, 20) : null
      }));

    const timeVals = nearest.map(x => x.eval && x.eval.time ? x.eval.time.costPerT : 0);
    const netVals = nearest.map(x => x.eval && x.eval.econ ? x.eval.econ.netPerT : 0);
    const minT = Math.min(...timeVals), maxT = Math.max(...timeVals);
    const minN = Math.min(...netVals), maxN = Math.max(...netVals);
    const timeSpan = maxT-minT, netSpan = maxN-minN;

    const scored = nearest.map(x => {
      const env = x.eval && x.eval.env && x.eval.env.feasible ? x.eval.env.score : 0;
      const t = x.eval && x.eval.time ? x.eval.time.costPerT : 0;
      const net = x.eval && x.eval.econ ? x.eval.econ.netPerT : 0;
      const timeScore = timeSpan > 1e-9 ? 100*(maxT-t)/timeSpan : 50;
      const econScore = netSpan > 1e-9 ? 100*(net-minN)/netSpan : 50;
      const composite = 0.45*env + 0.20*timeScore + 0.35*econScore;
      return { ...x, envScore:Math.round(env*10)/10, timeScore:Math.round(timeScore*10)/10,
               econScore:Math.round(econScore*10)/10, composite:Math.round(composite*10)/10,
               timePerT:t, netPerT:net };
    });
    scored.sort((a,b) => b.composite-a.composite || b.envScore-a.envScore || b.netPerT-a.netPerT);
    scored.forEach((x,i) => x.rank = i+1);
    return scored;
  }
  function nearbyOverlay(){
    if (!ui.nearby) return '';
    const loc = project(ui.nearby.lng, ui.nearby.lat);
    const results = ui.nearby.results || [];
    const lines = results.slice(0,3).map(r => {
      const [x,y] = project(r.p.lng,r.p.lat);
      return `<line class="cm-nearby-line" x1="${loc[0]}" y1="${loc[1]}" x2="${x}" y2="${y}"/>`;
    }).join('');
    const ranks = results.map((r,i) => {
      const [x,y] = project(r.p.lng,r.p.lat);
      return `<circle class="cm-nearby-ring" cx="${x}" cy="${y}" r="${i<3?8:6}"/>
        <text class="cm-nearby-rank" x="${x+8}" y="${y-7}">${i+1}</text>`;
    }).join('');
    return `<g class="cm-nearby-layer">
      ${lines}${ranks}
      <circle class="cm-nearby-pulse" cx="${loc[0]}" cy="${loc[1]}" r="9"/>
      <circle class="cm-nearby-pin" cx="${loc[0]}" cy="${loc[1]}" r="4.5"/>
      <circle class="cm-nearby-pin-core" cx="${loc[0]}" cy="${loc[1]}" r="1.5"/>
      <text class="cm-nearby-label" x="${loc[0]+8}" y="${loc[1]-8}">查询位置</text>
    </g>`;
  }
  function renderNearbySide(){
    const box=document.querySelector('#cm-side'); if(!box || !ui.nearby) return;
    const n=ui.nearby;
    const results=n.results||[];
    box.innerHTML = `
      <div class="cm-side-head">
        <div class="cm-eyebrow">NEARBY · 附近处理厂</div>
        <div class="cm-side-title">附近处理厂<small>· ${esc(n.type)}</small></div>
        <div class="cm-side-tags">
          <span class="tag tag-green">${results.length} 家</span>
          <span class="tag tag-soft">按综合排序</span>
          <span class="tag tag-amber">20 吨/车测算</span>
        </div>
      </div>
      <div class="cm-side-body">
        <div class="cm-nearby-loc">查询位置：${n.lat.toFixed(4)}, ${n.lng.toFixed(4)}<br>类型：${esc(n.type)} · 先取最近 5 家，再按三指标综合排序</div>
        <div class="cm-sec">
          <div class="cm-sec-head"><span class="cm-sec-title">最近 5 家 · 综合排序</span><span class="cm-sec-sub">点击查看详情</span></div>
          <div class="cm-nearby-list">
            ${results.map((r,i)=>`
              <button type="button" class="cm-nearby-item" data-cm-plant="${esc(r.p.id)}">
                <span class="rank">${r.rank || i+1}</span>
                <span class="cm-nearby-main">
                  <span class="nm">${esc(r.p.name)}</span>
                  <span class="meta">${esc(r.p.city)} · 距离 ${r.km.toFixed(1)} km · 时间 ¥${r.timePerT}/t · 净收益 ¥${r.netPerT}/t</span>
                  <span class="cm-nearby-scores">
                    <span class="s-env">环保 ${r.envScore}</span>
                    <span class="s-time">时间 ${r.timeScore}</span>
                    <span class="s-econ">经济 ${r.econScore}</span>
                  </span>
                </span>
                <span class="cm-nearby-total">${r.composite}<small>综合</small></span>
              </button>`).join('')}
          </div>
        </div>
        <div class="cm-detail-actions"><button type="button" class="cm-back-inline" data-cm-nearby-clear>清除查询</button></div>
        <div class="cm-note">综合分 = 环保指数 45% + 时间分 20% + 经济分 35%（时间权重已从 30% 下调）。时间分和经济分在最近 5 家内做相对归一化；环保指数为 0–100 绝对分。距离为直线距离，三指标内部按 ×1.3 估算公路里程、按 20 吨/车测算。</div>
      </div>`;
  }

  function renderKpis(list){
    const box = document.querySelector('#cm-kpis');
    if (!box) return;
    const c = provinceCounts(list);
    const localCount = (list || filteredPlants()).filter(p=>p.isUser).length;
    const typeName = ui.waste === 'all' ? '处理厂' : `可处理${ui.waste}`;
    const kpis = [
      { label:typeName, val:c.plants, unit:'家', icon:'<path d="M3 20h18M5 20V9l4 2V9l4 2V8l4 2v10"/><path d="M9 20v-4h6v4"/>', bg:'var(--green-soft)', cl:'var(--green-2)', foot:`${c.plants} 家处理厂${localCount?` · 本地登记 ${localCount}`:' · 演示种子'}` },
      { label:'覆盖省份', val:c.provinces, unit:'个', icon:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>', bg:'var(--blue-soft)', cl:'#3778c9', foot:`全国 34 个省级行政区中的 ${c.provinces} 个` },
      { label:'覆盖城市', val:c.cities, unit:'个', icon:'<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.4v3.2"/><path d="M10.3 11.7 6.4 16.7"/><path d="M13.7 11.7l3.9 5"/>', bg:'var(--amber-soft)', cl:'var(--amber)', foot:'处理厂所在城市' },
      { label:'综合型处理厂', val:c.comp, unit:'家', icon:'<path d="M4 7h16M4 12h16M4 17h10"/><circle cx="19" cy="17" r="2"/>', bg:'var(--lime-soft)', cl:'#5d9b1f', foot:`占 ${c.plants || 0} 家的 ${c.plants ? Math.round(c.comp/c.plants*100) : 0}%` }
    ];
    box.innerHTML = kpis.map(k => `
      <div class="card kpi cm-kpi">
        <div class="kpi-top"><div class="kpi-ico" style="background:${k.bg}">
          <svg viewBox="0 0 24 24" style="stroke:${k.cl}">${k.icon}</svg></div>
          <div class="kpi-label">${k.label}</div></div>
        <div class="kpi-val num">${k.val}<small>${k.unit}</small></div>
        <div class="kpi-foot">${k.foot}</div>
      </div>`).join('');
  }

  /* ---------- 全国圆点：碰撞推开，保持城市级位置 ---------- */
  function nationalMarkers(list){
    const arr = (list || filteredPlants()).map(p => {
      const [x,y] = project(p.lng, p.lat);
      return { p, x, y, r: 3.4 + Math.min(2.4, Math.sqrt(p.cap || 0)/38) };
    });
    for (let pass=0; pass<10; pass++){
      let moved = false;
      for (let i=0; i<arr.length; i++){
        for (let j=i+1; j<arr.length; j++){
          const a=arr[i], b=arr[j];
          let dx=b.x-a.x, dy=b.y-a.y; let d=Math.hypot(dx,dy);
          const min=a.r+b.r+2.2;
          if (d>=min) continue;
          if (d<.01){ const ang=(i*2.1+j*1.7)%(Math.PI*2); dx=Math.cos(ang); dy=Math.sin(ang); d=1; }
          const push=(min-d)/2+.3, ux=dx/d, uy=dy/d;
          a.x-=ux*push; a.y-=uy*push; b.x+=ux*push; b.y+=uy*push; moved=true;
        }
      }
      arr.forEach(a => { a.x=clamp(a.x,12,988); a.y=clamp(a.y,12,748); });
      if (!moved) break;
    }
    return arr;
  }

  /* ---------- 全国视图 ---------- */
  function renderNational(svg, list){
    svg.setAttribute('viewBox', '0 0 1000 760');
    const pcounts = {};
    (list || filteredPlants()).forEach(p => { pcounts[p.province] = (pcounts[p.province]||0)+1; });

    const paths = PROVINCES.map(p => {
      const has = !!pcounts[p.short];
      return `<path class="cm-province${has?' has':''}" data-cm-province="${p.adcode}" d="${p.d}"><title>${esc(p.name)}${has?` · ${pcounts[p.short]} 家处理厂`:' · 暂无匹配处理厂'}</title></path>`;
    }).join('');
    const labels = PROVINCES.map(p => {
      const has = !!pcounts[p.short];
      return `<text class="cm-province-label${has?' has':''}" x="${p.center[0]}" y="${p.center[1]}">${esc(p.short)}</text>`;
    }).join('');
    const dots = nationalMarkers(list).map(m => {
      const p=m.p, col=typeColor(p);
      return `<g class="cm-plant${p.id===ui.selected?' sel':''}${p.isUser?' user':''}" data-cm-plant="${esc(p.id)}" tabindex="0" role="button"
          aria-label="${esc(p.name)}，${esc(p.province)}${esc(p.city)}，${esc(p.type)}">
        ${p.isUser?`<circle class="cm-user-halo" cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="${(m.r+3.6).toFixed(1)}"/>`:''}
        <circle class="cm-hit" cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="${(m.r+4).toFixed(1)}"/>
        <circle class="cm-dot" cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="${m.r.toFixed(1)}" fill="${col}"/>
        <circle class="cm-dot-core" cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="${Math.max(1, m.r*.22).toFixed(1)}"/>
      </g>`;
    }).join('');
    svg.innerHTML = wrapZoom(`<g class="cm-provinces">${paths}</g><g class="cm-province-labels">${labels}</g><g class="cm-dots">${dots}</g>${nearbyOverlay()}`, svg);
    applyZoomTransform(svg);
  }

  /* ---------- 省级标签布局：优先右侧/左侧，冲突时向外找空位 ---------- */
  function layoutLabels(markers, vb, r, fs){
    const x0=vb[0], y0=vb[1], x1=vb[0]+vb[2], y1=vb[1]+vb[3];
    const occupied = markers.map(m => [m.x-r-.5,m.y-r-.5,2*r+1,2*r+1]);
    const placed = [];
    const overlap = (a,b) => Math.max(0, Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])) *
                            Math.max(0, Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
    for (const m of markers){
      const chars = Array.from(m.p.name || '').length;
      const w = chars * fs * 0.98 + fs*.55;
      const h = fs * 1.22;
      const gap = r + fs*1.05;
      const cands = [];
      const add = (x,y,anchor) => {
        if (x < x0+1 || y < y0+1 || x+w > x1-1 || y+h > y1-1) return;
        cands.push({box:[x,y,w,h], anchor, x: anchor==='start'?x : anchor==='end'?x+w : x+w/2});
      };
      add(m.x+gap, m.y-h/2, 'start');
      add(m.x-gap-w, m.y-h/2, 'end');
      add(m.x-w/2, m.y-gap-h, 'middle');
      add(m.x-w/2, m.y+gap, 'middle');
      for (const dist of [gap+fs*2.0, gap+fs*4.2, gap+fs*6.6]){
        for (const ang of [-90,-60,-30,0,30,60,90,120,150,180,210,240]){
          const rad=ang*Math.PI/180;
          const cx=m.x+Math.cos(rad)*dist, cy=m.y+Math.sin(rad)*dist;
          add(cx-w/2, cy-h/2, 'middle');
        }
      }
      let best=null, bestScore=Infinity;
      for (const c of cands){
        let score=0;
        for (const o of occupied) score += overlap(c.box,o);
        if (score < bestScore){ best=c; bestScore=score; }
        if (score===0) break;
      }
      if (!best) best={box:[m.x+gap, m.y-h/2, w, h], anchor:'start', x:m.x+gap};
      occupied.push(best.box);
      const box=best.box;
      // 引线：从圆点边缘接最近边框
      const tx=clamp(m.x, box[0], box[0]+box[2]);
      const ty=clamp(m.y, box[1], box[1]+box[3]);
      placed.push({m, box, anchor:best.anchor, x:best.x, tx, ty});
    }
    return placed;
  }

  /* ---------- 省级视图 ---------- */
  function renderProvince(svg, ad, list){
    const pm = MAPS[String(ad)];
    const prov = provinceByAdcode(ad);
    if (!pm){ renderNational(svg, list); return; }
    const vb = pm.viewBox || [0,0,1000,760];
    svg.setAttribute('viewBox', `${vb[0]} ${vb[1]} ${vb[2]} ${vb[3]}`);

    const pPlants = provincePlants(ad, list);
    const cities = pm.cities || [];
    // 标记有处理厂的城市：先按名称，再按最近中心（兼容直辖市）
    const cityHas = new Set();
    pPlants.forEach(p => {
      let hit = cities.find(c => c.short === p.city || c.name === p.city || c.name.startsWith(p.city));
      if (!hit && cities.length){
        const [px,py] = project(p.lng,p.lat);
        let best=null, bd=1e9;
        cities.forEach(c => { const d=Math.hypot(c.center[0]-px,c.center[1]-py); if (d<bd){bd=d;best=c;} });
        if (best) hit=best;
      }
      if (hit) cityHas.add(hit.adcode);
    });

    const showAllCityLabels = cities.length <= 26;
    const cityPaths = cities.map(c => `<path class="cm-city${cityHas.has(c.adcode)?' has':''}" d="${c.d}"><title>${esc(c.name)}</title></path>`).join('');
    const cityFont = clamp(vb[2]/80, .55, 3.2);
    const cityLabels = cities.map(c => {
      const show = showAllCityLabels || cityHas.has(c.adcode);
      if (!show) return '';
      return `<text class="cm-city-label${cityHas.has(c.adcode)?' has':''}" x="${c.center[0]}" y="${c.center[1]}" font-size="${cityFont.toFixed(2)}">${esc(c.short)}</text>`;
    }).join('');

    // 处理厂圆点与名称（带碰撞避让）
    const markers = pPlants.map(p => {
      const [x,y] = project(p.lng,p.lat);
      return { p,x,y };
    }).sort((a,b)=>a.y-b.y);
    const r = clamp(vb[2]/150, .42, 2.6);
    const fs = clamp(vb[2]/72, .62, 3.4);
    const halo = Math.max(.18, fs*.24);
    const placed = layoutLabels(markers, vb, r, fs);
    const dots = placed.map(({m,box,anchor,x,tx,ty}) => {
      const p=m.p, col=typeColor(p);
      const baseline = box[1] + box[3]*.78;
      return `<g class="cm-plant${p.id===ui.selected?' sel':''}${p.isUser?' user':''}" data-cm-plant="${esc(p.id)}" tabindex="0" role="button"
          aria-label="${esc(p.name)}，${esc(p.type)}，核准能力 ${Number(p.cap).toLocaleString('zh-CN')} 吨/月">
        <line class="cm-leader" x1="${m.x}" y1="${m.y}" x2="${tx}" y2="${ty}"/>
        ${p.isUser?`<circle class="cm-user-halo" cx="${m.x}" cy="${m.y}" r="${(r+3).toFixed(2)}"/>`:''}
        <circle class="cm-hit" cx="${m.x}" cy="${m.y}" r="${(r+6).toFixed(2)}"/>
        <circle class="cm-dot" cx="${m.x}" cy="${m.y}" r="${r.toFixed(2)}" fill="${col}"/>
        <circle class="cm-dot-core" cx="${m.x}" cy="${m.y}" r="${Math.max(.22,r*.22).toFixed(2)}"/>
        <text class="cm-plant-name" x="${x.toFixed(2)}" y="${baseline.toFixed(2)}" text-anchor="${anchor}"
          font-size="${fs.toFixed(2)}" style="stroke-width:${halo.toFixed(2)}">${esc(p.name)}</text>
      </g>`;
    }).join('');

    svg.innerHTML = wrapZoom(`<g class="cm-cities">${cityPaths}</g><g class="cm-city-labels">${cityLabels}</g><g class="cm-dots">${dots}</g>`, svg);
    applyZoomTransform(svg);
  }

  /* ---------- 头部 / 侧栏 ---------- */
  function renderHeader(){
    const title = document.querySelector('#cm-title');
    const crumb = document.querySelector('#cm-crumb');
    const back = document.querySelector('#cm-back');
    if (!title || !crumb || !back) return;
    const suffix = ui.waste === 'all' ? '' : ' · ' + ui.waste;
    if (ui.nearby){
      title.textContent = '附近处理厂';
      crumb.textContent = `${ui.nearby.type} · 综合排序 · ${ui.nearby.lat.toFixed(4)}, ${ui.nearby.lng.toFixed(4)}`;
      back.hidden = true;
      return;
    }
    if (ui.coverage){
      if (ui.province){
        const p = provinceByAdcode(ui.province);
        title.textContent = (p ? p.short : '') + ' · ' + ui.waste + '覆盖范围';
        const n = (MAPS[String(ui.province)]?.cities || []).length;
        crumb.textContent = `全国 / ${p ? p.short : ''} · ${n} 个市 / 区`;
      } else {
        title.textContent = '全国处理厂覆盖范围';
        crumb.textContent = `全国 · ${ui.waste} · ${ui.coverageData ? ui.coverageData.assigned.length : 0} 个市 / 区`;
      }
      back.hidden = !ui.province;
      return;
    }
    if (ui.province){
      const p = provinceByAdcode(ui.province);
      title.textContent = (p ? p.short : '') + (ui.waste === 'all' ? ' · 处理厂分布' : ' · ' + ui.waste + '处理厂');
      const n = (MAPS[String(ui.province)]?.cities || []).length;
      crumb.textContent = `全国 / ${p ? p.short : ''} · ${n} 个市 / 区${suffix}`;
      back.hidden = false;
    } else {
      title.textContent = '全国处理厂分布';
      crumb.textContent = `全国 · 34 个省级行政区${suffix}`;
      back.hidden = true;
    }
  }

  function renderSide(list){
    const box = document.querySelector('#cm-side');
    if (!box) return;
    const arrAll = list || filteredPlants();
    const sel = ui.selected ? plantById(ui.selected) : null;
    if (sel){
      const prov = plantProv[sel.id];
      const methods = sel.type === '综合型' ? '综合型' : '单类型';
      const outputs = (sel.outputs||[]).map(o => `<span class="cm-flow-chip">${esc(o.type)} <b>${Math.round(o.ratio*100)}%</b></span>`).join('');
      const accepts = (sel.accepts||[]).map(a => `<span class="cm-flow-chip">${esc(a)}</span>`).join('');
      const near = ui.nearby ? (ui.nearby.results||[]).find(x => x.p.id===sel.id) : null;
      box.innerHTML = `
        <div class="cm-side-head">
          <div class="cm-eyebrow">${sel.isUser?'LOCAL PROCESSOR · 本地登记':'Demo Processor · 演示处理厂'}</div>
          <div class="cm-side-title">${esc(sel.name)}<small>· ${esc(sel.city)}</small></div>
          <div class="cm-side-tags">
            <span class="tag tag-green">${esc(methods)}</span>
            <span class="tag tag-soft">${esc(sel.province)} · ${esc(sel.city)}</span>
            ${sel.isUser?'<span class="tag tag-amber">本地登记</span>':`<span class="tag tag-amber">评分 ${sel.rating || '—'}</span>`}
          </div>
          <div class="cm-detail-addr">${esc(sel.address)}</div>
          ${near ? `<div class="cm-detail-scores">
            <div><span>综合</span><b>${near.composite}</b></div>
            <div><span>环保</span><b>${near.envScore}</b></div>
            <div><span>时间</span><b>${near.timeScore}</b></div>
            <div><span>经济</span><b>${near.econScore}</b></div>
          </div>` : ''}
        </div>
        <div class="cm-side-body">
          <div class="cm-sec" style="margin-top:0">
            <div class="cm-sec-head"><span class="cm-sec-title">接收废物 → 产出物</span><span class="cm-sec-sub">${esc(sel.type)}</span></div>
            <div class="cm-flow">
              <div class="cm-flow-label">接收</div>
              <div class="cm-flow-chips">${accepts}</div>
              <div class="cm-flow-arrow">↓</div>
              <div class="cm-flow-label">产出</div>
              <div class="cm-flow-chips">${outputs}</div>
            </div>
          </div>
          <div class="cm-metrics">
            <div class="cm-metric"><div class="l">处理能力</div><div class="v">${Number(sel.cap).toLocaleString('zh-CN')}<small>吨/月</small></div><div class="s">当前已用 ${Number(sel.load).toLocaleString('zh-CN')} 吨/月</div></div>
            <div class="cm-metric"><div class="l">负荷率</div><div class="v">${Math.round((sel.load/sel.cap)*100)}<small>%</small></div><div class="s">剩余 ${Math.max(0,sel.cap-sel.load).toLocaleString('zh-CN')} 吨/月</div></div>
            <div class="cm-metric"><div class="l">产出物</div><div class="v">${(sel.outputs||[]).length}<small>类</small></div><div class="s">按演示收率</div></div>
            <div class="cm-metric"><div class="l">所在省份</div><div class="v" style="font-size:13px">${esc(prov ? prov.short : sel.province)}</div><div class="s">${esc(sel.city)}</div></div>
          </div>
          <div class="cm-detail-actions">
            <button type="button" class="cm-back-inline" data-cm-backlist>← 返回列表</button>
            ${prov ? `<button type="button" class="cm-back-inline" data-cm-openprov="${prov.adcode}">查看全省地图</button>` : ''}
          </div>
          <div class="cm-note">${sel.isUser ? '本地登记记录，坐标为按城市中心估算，仅用于演示；发布后才能参与地图与撮合。' : '地址为演示选址，不是真实企业厂址；处理能力 / 负荷来自演示数据。'}</div>
        </div>`;
      return;
    }

    if (ui.nearby){ renderNearbySide(); return; }

    if (ui.province){
      const p = provinceByAdcode(ui.province);
      const arr = provincePlants(ui.province, arrAll);
      const cap = arr.reduce((a,x)=>a+(x.cap||0),0);
      const cities = new Set(arr.map(x=>x.city)).size;
      box.innerHTML = `
        <div class="cm-side-head">
          <div class="cm-eyebrow">Province · 省级视图</div>
          <div class="cm-side-title">${esc(p ? p.short : '')}<small>· ${arr.length} 家${ui.waste==='all'?'处理厂':ui.waste+'处理厂'}</small></div>
          <div class="cm-side-tags">
            <span class="tag tag-green">${arr.length} 家</span>
            ${ui.waste!=='all' ? `<span class="tag tag-soft">${esc(ui.waste)}</span>` : ''}
            <span class="tag tag-soft">${cities} 个城市</span>
            <span class="tag tag-amber">${(cap/1000).toFixed(1)} 千吨/月</span>
          </div>
        </div>
        <div class="cm-side-body">
          <div class="cm-stat-grid">
            <div class="cm-stat"><div class="l">处理厂</div><div class="v">${arr.length}<small>家</small></div></div>
            <div class="cm-stat"><div class="l">综合型</div><div class="v">${arr.filter(x=>x.type==='综合型').length}<small>家</small></div></div>
            <div class="cm-stat"><div class="l">核准能力</div><div class="v">${(cap/1000).toFixed(1)}<small>千吨/月</small></div></div>
            <div class="cm-stat"><div class="l">覆盖城市</div><div class="v">${cities}<small>个</small></div></div>
          </div>
          <div class="cm-sec">
            <div class="cm-sec-head"><span class="cm-sec-title">处理厂列表</span><span class="cm-sec-sub">${arr.length} 家</span></div>
            <div class="cm-plant-list">
              ${arr.length ? arr.slice().sort((a,b)=>b.cap-a.cap).map(x=>`
                <button type="button" class="cm-plant-row" data-cm-plant="${esc(x.id)}">
                  <span class="dot" style="background:${typeColor(x)}"></span>
                  <span class="nm">${esc(x.name)}</span>
                  <span class="ct">${esc(x.city)}</span>
                  <span class="cap">${x.isUser ? '本地' : (x.cap/1000).toFixed(1)+'k'}</span>
                </button>`).join('') : `<div class="cm-empty">该省暂无${ui.waste==='all'?'演示处理厂':'可处理「'+esc(ui.waste)+'」的处理厂'}<br>可点击“返回全国”查看其他省份</div>`}
            </div>
          </div>
          <div class="cm-note">省级地图按地级市 / 区划分；圆点为演示处理厂位置，点击查看详情。地址为演示选址。</div>
        </div>`;
      return;
    }

    const c = provinceCounts(arrAll);
    const groups = {};
    arrAll.forEach(p => {
      const prov = plantProv[p.id];
      if (!prov) return;
      if (!groups[prov.adcode]) groups[prov.adcode] = { p: prov, arr: [] };
      groups[prov.adcode].arr.push(p);
    });
    const provList = Object.values(groups).sort((a,b)=>b.arr.length-a.arr.length || a.p.short.localeCompare(b.p.short,'zh'));
    const max = Math.max(1, ...provList.map(x=>x.arr.length));
    box.innerHTML = `
      <div class="cm-side-head">
        <div class="cm-eyebrow">China · 全国分布</div>
        <div class="cm-side-title">${ui.waste==='all'?'全国处理厂':ui.waste+'处理厂'}<small>· ${arrAll.some(p=>p.isUser)?'演示 + 本地登记':'演示数据'}</small></div>
        <div class="cm-side-tags">
          <span class="tag tag-green">${c.plants} 家</span>
          <span class="tag tag-soft">${c.provinces} 省</span>
          <span class="tag tag-amber">${c.comp} 家综合型</span>
        </div>
      </div>
      <div class="cm-side-body">
        <div class="cm-stat-grid">
          <div class="cm-stat"><div class="l">处理厂</div><div class="v">${c.plants}<small>家</small></div></div>
          <div class="cm-stat"><div class="l">覆盖省份</div><div class="v">${c.provinces}<small>个</small></div></div>
          <div class="cm-stat"><div class="l">覆盖城市</div><div class="v">${c.cities}<small>个</small></div></div>
          <div class="cm-stat"><div class="l">综合型</div><div class="v">${c.comp}<small>家</small></div></div>
        </div>
        ${arrAll.some(p=>p.isUser) ? `<div class="cm-sec">
          <div class="cm-sec-head"><span class="cm-sec-title">本地登记处理厂</span><span class="cm-sec-sub">${arrAll.filter(p=>p.isUser).length} 家</span></div>
          <div class="cm-plant-list">
            ${arrAll.filter(p=>p.isUser).sort((a,b)=>a.name.localeCompare(b.name,'zh')).map(x=>`
              <button type="button" class="cm-plant-row" data-cm-plant="${esc(x.id)}">
                <span class="dot" style="background:${typeColor(x)};box-shadow:0 0 0 2px #2563eb"></span>
                <span class="nm">${esc(x.name)}</span>
                <span class="ct">${esc(x.city)}</span>
                <span class="cap">本地</span>
              </button>`).join('')}
          </div>
        </div>` : ''}
        <div class="cm-sec">
          <div class="cm-sec-head"><span class="cm-sec-title">按省份查看</span><span class="cm-sec-sub">点击进入省级地图</span></div>
          <div class="cm-prov-list">
            ${provList.length ? provList.map(({arr,p}) => `
              <button type="button" class="cm-prov-row" data-cm-province="${p.adcode}">
                <span class="nm">${esc(p.short)}</span>
                <span class="bar"><i style="width:${(arr.length/max*100).toFixed(0)}%"></i></span>
                <span class="ct">${arr.length} 家</span>
              </button>`).join('') : `<div class="cm-empty">暂无符合条件的处理厂</div>`}
          </div>
        </div>
        <div class="cm-note">${ui.waste==='all'?'全国视图只显示圆点；点击省份进入省级地图，圆点旁显示处理厂名称。点击任意圆点查看接收废物、产出物、能力与负荷。':'当前仅显示能处理「'+esc(ui.waste)+'」的处理厂；综合型会在其能处理的每个类型下出现。'}</div>
      </div>`;
  }

  function renderCoverageSide(){
    const box = document.querySelector('#cm-side');
    if (!box || !ui.coverageData) return;
    const data = ui.coverageData;
    const cur = ui.region ? data.assigned.find(a => a.region && a.region.id===ui.region) : null;
    if (cur && cur.p){
      const p=cur.p;
      const accepts=(p.accepts||[]).map(x=>`<span class="cm-flow-chip">${esc(x)}</span>`).join('');
      const outputs=(p.outputs||[]).map(o=>`<span class="cm-flow-chip">${esc(o.type)} <b>${Math.round(o.ratio*100)}%</b></span>`).join('');
      box.innerHTML = `
        <div class="cm-side-head">
          <div class="cm-eyebrow">COVERAGE · 区域覆盖</div>
          <div class="cm-side-title">${esc(cur.region.provinceShort ? cur.region.provinceShort+' · ' : '')}${esc(cur.region.name)}</div>
          <div class="cm-side-tags">
            <span class="tag tag-green">仅由 1 家处理厂覆盖</span>
            <span class="tag tag-soft">${esc(ui.waste)}</span>
          </div>
        </div>
        <div class="cm-side-body">
          <div class="cm-cover-plant">
            <span class="cm-cover-swatch" style="background:${data.colors[p.id]}"></span>
            <div><div class="nm">${esc(p.name)}</div><div class="sub">${esc(p.province)} · ${esc(p.city)} · ${esc(p.type)}</div>
            <div class="sub">${esc(p.address)}</div></div>
          </div>
          <div class="cm-flow" style="margin-top:10px">
            <div class="cm-flow-label">接收</div><div class="cm-flow-chips">${accepts}</div>
            <div class="cm-flow-arrow">↓</div>
            <div class="cm-flow-label">产出</div><div class="cm-flow-chips">${outputs}</div>
          </div>
          <div class="cm-cover-metric">
            <div class="cm-metric"><div class="l">到区域中心距离</div><div class="v">${Math.round(cur.km)}<small>km</small></div><div class="s">运输距离越短越低碳</div></div>
            <div class="cm-metric"><div class="l">运输成本</div><div class="v">¥${cur.transport}<small>/吨</small></div><div class="s">按 0.35 元/吨·km</div></div>
            <div class="cm-metric"><div class="l">处理成本</div><div class="v">¥${cur.cost}<small>/吨</small></div><div class="s">演示成本指数</div></div>
            <div class="cm-metric"><div class="l">处理效率</div><div class="v">${Math.round(cur.eff*100)}<small>%</small></div><div class="s">产出收率合计</div></div>
          </div>
          <div class="cm-cover-score"><span>综合广义成本</span><span class="track"><i style="width:${Math.min(100,Math.round(cur.score/12))}%"></i></span><b>¥${Math.round(cur.score)}/吨</b></div>
          <div class="cm-detail-actions">
            ${!ui.province && cur.region.provinceAdcode ? `<button type="button" class="cm-back-inline" data-cm-openprov="${cur.region.provinceAdcode}">查看该省覆盖</button>` : ''}
            <button type="button" class="cm-back-inline" data-cm-backcover>← 返回覆盖总览</button>
          </div>
          <div class="cm-note">广义成本 = 运输成本 + 处理成本×60% + 低效率惩罚 + 低评分惩罚；在容量约束下，该区域被唯一分配给使总成本最低的处理厂。</div>
        </div>`;
      return;
    }

    const used = Object.values(data.byPlant).sort((a,b)=>b.regions.length-a.regions.length || a.p.name.localeCompare(b.p.name,'zh'));
    const avgKm = data.assigned.length ? data.assigned.reduce((a,x)=>a+(x.km||0),0)/data.assigned.length : 0;
    const avgCost = data.assigned.length ? data.assigned.reduce((a,x)=>a+(x.cost||0),0)/data.assigned.length : 0;
    const avgEff = data.assigned.length ? data.assigned.reduce((a,x)=>a+(x.eff||0),0)/data.assigned.length : 0;
    const regionName = '市 / 区';
    box.innerHTML = `
      <div class="cm-side-head">
        <div class="cm-eyebrow">COVERAGE · 覆盖范围</div>
        <div class="cm-side-title">${esc(ui.waste)}<small>· ${data.level==='national'?'全国':'省级'}覆盖</small></div>
        <div class="cm-side-tags">
          <span class="tag tag-green">${data.assigned.length} 个${regionName}</span>
          <span class="tag tag-soft">${used.length} 家处理厂</span>
          <span class="tag tag-amber">每区仅 1 家</span>
        </div>
      </div>
      <div class="cm-side-body">
        <div class="cm-stat-grid">
          <div class="cm-stat"><div class="l">覆盖区域</div><div class="v">${data.assigned.length}<small>个</small></div></div>
          <div class="cm-stat"><div class="l">实际使用处理厂</div><div class="v">${used.length}<small>家</small></div></div>
          <div class="cm-stat"><div class="l">平均距离</div><div class="v">${Math.round(avgKm)}<small>km</small></div></div>
          <div class="cm-stat"><div class="l">平均效率</div><div class="v">${Math.round(avgEff*100)}<small>%</small></div></div>
        </div>
        <div class="cm-sec">
          <div class="cm-sec-head"><span class="cm-sec-title">覆盖处理厂</span><span class="cm-sec-sub">点击地图区域查看</span></div>
          <div class="cm-plant-list">
            ${used.map(({p,regions,cap}) => `
              <div class="cm-plant-row" style="cursor:default">
                <span class="dot" style="background:${data.colors[p.id]}"></span>
                <span class="nm">${esc(p.name)}</span>
                <span class="ct">${regions.length} 区 · 容量 ${cap}</span>
                <span class="cap">¥${plantCost(p)}/t</span>
              </div>`).join('')}
          </div>
        </div>
        <div class="cm-cover-note">以地级市 / 区为最小覆盖单元，每个区域按“运输成本 + 处理成本×60% + 效率/评分惩罚”分配，且受处理厂剩余产能约束；颜色表示覆盖处理厂。平均成本约 ¥${Math.round(avgCost)}/吨。</div>
        <div class="cm-note">容量按处理厂剩余产能比例折算为可覆盖区域数；覆盖范围只在选定废物类型后可用；综合型会在其能处理的每个类型下参与计算。</div>
      </div>`;
  }

  function renderCoverageLegend(){
    const box=document.querySelector('#cm-legend'); if(!box) return;
    box.innerHTML = `
      <span class="lg"><i style="background:#9fcbb8"></i>区域颜色 = 覆盖该区的处理厂</span>
      <span class="lg"><i style="background:#17362b;width:6px;height:6px"></i>处理厂位置</span>
      <span class="lg" style="color:#0f6f59;font-weight:700">${esc(ui.waste)} · ${ui.coverageData ? ui.coverageData.assigned.length : 0} 个区域</span>
      <span class="lg lg-note">点击区域查看唯一覆盖处理厂 · 距离/成本/效率综合评分</span>`;
  }

  function updateCoverageBtn(){
    const btn=document.querySelector('#cm-coverage'); if(!btn) return;
    btn.hidden = ui.waste==='all';
    btn.disabled = ui.waste==='all';
    btn.classList.toggle('cm-cover-on', ui.coverage);
    btn.textContent = ui.coverage ? '退出覆盖' : '查看覆盖范围';
  }

  function showNearbyMsg(text, ok){
    const el=document.querySelector('#cm-nearby-msg'); if(!el) return;
    el.textContent=text; el.hidden=!text; el.classList.toggle('ok',!!ok);
  }
  function clearNearbyUI(){
    const b=document.querySelector('#cm-nearby-clear'); if(b) b.hidden=true;
    showNearbyMsg('',false);
  }
  function setNearbyPanel(open){
    const panel=document.querySelector('#cm-nearby'); if(!panel) return;
    panel.hidden=!open;
    const btn=document.querySelector('#cm-nearby-open');
    if(btn) btn.classList.toggle('cm-nearby-on', open);
    if(open) setTimeout(()=>document.querySelector('#cm-lat')?.focus(),30);
  }
  function initNearbyType(){
    const sel=document.querySelector('#cm-nearby-type'); if(!sel) return;
    sel.innerHTML = WASTE_ORDER.filter(t=>wasteCounts[t]).map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join('');
    sel.value = ui.waste!=='all' && wasteCounts[ui.waste] ? ui.waste : '废塑料';
  }
  function queryNearby(){
    const lat=Number(document.querySelector('#cm-lat')?.value);
    const lng=Number(document.querySelector('#cm-lng')?.value);
    const type=document.querySelector('#cm-nearby-type')?.value || '';
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !document.querySelector('#cm-lat')?.value || !document.querySelector('#cm-lng')?.value){
      showNearbyMsg('请输入有效的纬度和经度（十进制度）。',false); return;
    }
    if (lat<17 || lat>54 || lng<73 || lng>135){
      showNearbyMsg('请把坐标限定在地图范围内：纬度 17–54，经度 73–135。',false); return;
    }
    if (!type){ showNearbyMsg('请选择废物类型。',false); return; }
    const results=nearbyResults(type,lat,lng);
    if (!results.length){ showNearbyMsg('该类型暂无处理厂。',false); return; }
    ui.nearby={lat,lng,type,results};
    ui.waste=type; ui.coverage=false; ui.province=null; ui.selected=null; ui.region=null;
    const filter=document.querySelector('#cm-waste'); if(filter) filter.value=type;
    const clear=document.querySelector('#cm-nearby-clear'); if(clear) clear.hidden=false;
    showNearbyMsg(`已找到 ${results.length} 家能处理「${type}」的处理厂，最近 ${results[0].km.toFixed(1)} km；已按环保/时间/经济三指标综合排序。`,true);
    render();
  }
  function clearNearby(){
    ui.nearby=null; ui.selected=null; clearNearbyUI(); setNearbyPanel(false); render();
  }

  function renderLegend(){
    const box = document.querySelector('#cm-legend');
    if (!box) return;
    if (ui.nearby){
      box.innerHTML = `
        <span class="lg"><i style="background:#d97706"></i>查询位置</span>
        <span class="lg"><i style="background:#fff;border:1px solid #d97706"></i>综合 1–5 名</span>
        <span class="lg" style="color:#a95400;font-weight:700">${esc(ui.nearby.type)} · 直线距离</span>
        <span class="lg lg-note">连线指向最近 3 家 · 点击圆点或列表查看详情</span>`;
      return;
    }
    box.innerHTML = `
      <span class="lg"><i style="background:${TYPE_COLOR['综合型']}"></i>综合型处理厂</span>
      <span class="lg"><i style="background:${TYPE_COLOR['单类型']}"></i>单类型处理厂</span>
      ${PLANTS.some(p=>p.isUser)?'<span class="lg"><i class="lg-local"></i>本地登记（蓝环）</span>':''}
      <span class="lg"><i class="lg-province"></i>有匹配处理厂省份</span>
      ${ui.waste!=='all' ? `<span class="lg" style="color:#0f6f59;font-weight:700">当前筛选：${esc(ui.waste)}</span>` : ''}
      <span class="lg lg-note">底图：DataV 行政区划简化 · 演示地址</span>`;
  }

  function render(){
    const svg = document.querySelector('#cm-map');
    if (!svg) return;
    const list = filteredPlants();
    if (ui.selected && !list.some(p => p.id === ui.selected)) ui.selected = null;
    updateCoverageBtn();
    if (ui.coverage){
      renderCoverage(svg, list);
      renderKpis(list);
      renderHeader();
      renderCoverageSide();
      renderCoverageLegend();
      return;
    }
    if (ui.province) renderProvince(svg, ui.province, list); else renderNational(svg, list);
    renderKpis(list);
    renderHeader();
    renderSide(list);
    renderLegend();
  }

  function openProvince(ad){
    ui.province = String(ad);
    ui.zoom = 1; ui.panX = 0; ui.panY = 0;
    ui.selected = null;
    ui.region = null;
    ui.nearby = null;
    clearNearbyUI();
    setNearbyPanel(false);
    syncMapUrl();
    render();
    const stage = document.querySelector('#cm-stage');
    if (stage) stage.scrollTop = 0;
  }
  function backNational(){
    ui.province = null; ui.selected = null; ui.region = null;
    ui.zoom = 1; ui.panX = 0; ui.panY = 0;
    syncMapUrl(); render();
  }
  function selectPlant(id){
    const p = plantById(id);
    if (!p) return;
    ui.selected = id;
    syncMapUrl();
    render();
    const side = document.querySelector('#cm-side');
    if (side) side.scrollTop = 0;
  }

  /* ---------- tooltip ---------- */
  function showTip(html, ev){
    const stage = document.querySelector('#cm-stage'), tip = document.querySelector('#cm-tooltip');
    if (!stage || !tip) return;
    tip.innerHTML = html; tip.hidden = false;
    const r = stage.getBoundingClientRect();
    let x = ev.clientX - r.left + 14, y = ev.clientY - r.top + 14;
    x = Math.min(Math.max(8,x), r.width - tip.offsetWidth - 8);
    y = Math.min(Math.max(8,y), r.height - tip.offsetHeight - 8);
    tip.style.left = x+'px'; tip.style.top = y+'px';
  }
  function hideTip(){ const t=document.querySelector('#cm-tooltip'); if(t) t.hidden=true; }

  function bind(){
    if (bound) return;
    const svg = document.querySelector('#cm-map');
    if (!svg) return;
    bound = true;

    svg.addEventListener('click', e => {
      const region = e.target.closest('[data-cm-region]');
      if (ui.coverage && region){
        ui.region = region.dataset.cmRegion;
        render();
        return;
      }
      const dot = e.target.closest('.cm-plant');
      if (dot){ e.stopPropagation(); selectPlant(dot.dataset.cmPlant); return; }
      const prov = e.target.closest('[data-cm-province]');
      if (prov){ openProvince(prov.dataset.cmProvince); return; }
      if (ui.selected || ui.region){ ui.selected=null; ui.region=null; render(); }
    });
    svg.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const region = e.target.closest('[data-cm-region]');
      if (ui.coverage && region){ e.preventDefault(); ui.region=region.dataset.cmRegion; render(); return; }
      const dot = e.target.closest('.cm-plant');
      if (dot){ e.preventDefault(); selectPlant(dot.dataset.cmPlant); return; }
      const prov = e.target.closest('[data-cm-province]');
      if (prov){ e.preventDefault(); openProvince(prov.dataset.cmProvince); }
    });
    svg.addEventListener('mousemove', e => {
      if (ui.coverage){
        const regionEl = e.target.closest('[data-cm-region]');
        if (regionEl && ui.coverageData){
          const a = ui.coverageData.assigned.find(x => x.region && x.region.id===regionEl.dataset.cmRegion);
          if (a && a.p){
            showTip(`<div class="tt">${esc(a.region.name)}<small>仅由 1 家处理厂覆盖</small></div>
              <div class="tr"><span>覆盖处理厂</span><b>${esc(a.p.name)}</b></div>
              <div class="tr"><span>距离</span><b>${Math.round(a.km)} km</b></div>
              <div class="tr"><span>成本 / 效率</span><b>¥${a.cost}/t · ${Math.round(a.eff*100)}%</b></div>
              <div class="tr"><span>点击</span><b>查看覆盖详情</b></div>`, e);
          }
          return;
        }
        hideTip(); return;
      }
      const dot = e.target.closest('.cm-plant');
      if (dot){
        const p = plantById(dot.dataset.cmPlant);
        if (p){
          showTip(`<div class="tt">${esc(p.name)}<small>${esc(p.province)} · ${esc(p.city)} · ${esc(p.type)}</small></div>
            <div class="tr"><span>处理能力</span><b>${Number(p.cap).toLocaleString('zh-CN')} 吨/月</b></div>
            <div class="tr"><span>负荷率</span><b>${Math.round(p.load/p.cap*100)}%</b></div>
            <div class="tr"><span>地址</span><b style="max-width:150px;text-align:right">${esc(p.address)}</b></div>`, e);
        }
        return;
      }
      const prov = e.target.closest('[data-cm-province]');
      if (prov){
        const ad = prov.dataset.cmProvince;
        const p = provinceByAdcode(ad);
        const n = provincePlants(ad, filteredPlants()).length;
        showTip(`<div class="tt">${esc(p ? p.name : '')}<small>${n ? n+' 家匹配处理厂' : '暂无匹配处理厂'}</small></div>
          <div class="tr"><span>点击</span><b>进入省级地图</b></div>`, e);
        return;
      }
      hideTip();
    });
    svg.addEventListener('mouseleave', hideTip);

    document.querySelector('#cm-waste')?.addEventListener('change', e => {
      ui.waste = e.target.value || 'all';
      ui.selected = null;
      ui.region = null;
      ui.nearby = null;
      clearNearbyUI();
      if (ui.waste === 'all') ui.coverage = false;
      syncMapUrl();
      render();
    });
    document.querySelector('#cm-coverage')?.addEventListener('click', () => {
      if (ui.waste === 'all') return;
      ui.coverage = !ui.coverage;
      ui.region = null;
      ui.selected = null;
      ui.nearby = null;
      clearNearbyUI();
      setNearbyPanel(false);
      syncMapUrl();
      render();
    });
    document.querySelector('#cm-nearby-open')?.addEventListener('click', () => {
      const panel=document.querySelector('#cm-nearby');
      setNearbyPanel(!!panel && panel.hidden);
    });
    document.querySelector('#cm-nearby-search')?.addEventListener('click', queryNearby);
    document.querySelector('#cm-nearby-clear')?.addEventListener('click', clearNearby);
    ['#cm-lat','#cm-lng'].forEach(sel => {
      document.querySelector(sel)?.addEventListener('keydown', e => {
        if (e.key === 'Enter'){ e.preventDefault(); queryNearby(); }
      });
    });
    document.querySelector('#cm-back')?.addEventListener('click', backNational);
    const side = document.querySelector('#cm-side');
    side?.addEventListener('click', e => {
      const nearClear = e.target.closest('[data-cm-nearby-clear]');
      if (nearClear){ clearNearby(); return; }
      const coverBack = e.target.closest('[data-cm-backcover]');
      if (coverBack){ ui.region=null; render(); return; }
      const open = e.target.closest('[data-cm-openprov]');
      if (open){ e.stopPropagation(); openProvince(open.dataset.cmOpenprov); return; }
      const back = e.target.closest('[data-cm-backlist]');
      if (back){ ui.selected=null; syncMapUrl(); render(); return; }
      const plant = e.target.closest('[data-cm-plant]');
      if (plant){ e.stopPropagation(); selectPlant(plant.dataset.cmPlant); return; }
      const prov = e.target.closest('[data-cm-province]');
      if (prov){ e.stopPropagation(); openProvince(prov.dataset.cmProvince); }
    });
  }

  function initWasteSelect(){
    const sel = document.querySelector('#cm-waste');
    if (!sel) return;
    sel.innerHTML = `<option value="all">全部类型（${PLANTS.length}）</option>` +
      WASTE_ORDER.filter(t => wasteCounts[t]).map(t => `<option value="${esc(t)}">${esc(t)}（${wasteCounts[t]}）</option>`).join('');
    sel.value = ui.waste;
  }

  window.exportChinaFacilities = function(){
    const list = filteredPlants();
    if (!list.length){ toast('当前筛选下没有处理厂','err'); return; }
    const csvEsc = v => '"' + String(v == null ? '' : v).replace(/"/g,'""') + '"';
    const rows = [
      ['处理厂','省份','城市','类型','可接收类型','产能(吨/月)','已用(吨/月)','评分','地址'],
      ...list.map(p => [p.name,p.province,p.city,p.type,(p.accepts||[]).join('、'),p.cap,p.load,p.rating,p.address])
    ];
    const csv = '\uFEFF' + rows.map(r=>r.map(csvEsc).join(',')).join('\r\n');
    const blob = new Blob([csv], {type:'text/csv;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `设施清单_演示数据_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a); a.click();
    setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },0);
    toast(`设施清单已导出：${list.length} 家（演示数据）`);
  };

  window.renderChinaMapView = function(){
    if (!document.querySelector('#cm-map')) return;
    loadUserPlants();
    readMapUrl();
    initWasteSelect();
    initNearbyType();
    render();
    bindZoom();
    syncMapUrl();
  };
  window.bindChinaMapActions = bind;
})();
