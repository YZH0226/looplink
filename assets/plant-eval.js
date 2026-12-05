/* =========================================================
   附近处理厂三指标评价
   环保指数 / 运输+处理时间成本 / 再生产品经济效益
   数据默认值用于演示，生产环境替换为企业实测与 LCA。
   ========================================================= */
(function(){
  'use strict';

  const PROCESS = {
    '废纸':      { e_proc:1200, g_proc:80,  B_G:1400, B_E:18 },
    '废塑料':    { e_proc:3000, g_proc:220, B_G:2200, B_E:55 },
    '废金属':    { e_proc:5000, g_proc:350, B_G:6000, B_E:70 },
    '电子废弃物':{ e_proc:6000, g_proc:450, B_G:4000, B_E:60 },
    '废纺织品':  { e_proc:3500, g_proc:300, B_G:2500, B_E:45 },
    '废橡胶':    { e_proc:2800, g_proc:250, B_G:1800, B_E:35 },
    '餐厨垃圾':  { e_proc:700,  g_proc:90,  B_G:600,  B_E:6 },
    '废旧锂电池':{ e_proc:8000, g_proc:600, B_G:4500, B_E:70 },
    '废木材':    { e_proc:900,  g_proc:60,  B_G:900,  B_E:12 },
    '废玻璃':    { e_proc:2500, g_proc:180, B_G:1000, B_E:12 }
  };

  const OUTPUT_CREDIT = {
    '再生纸浆':[1.1,12], '纸板':[1.1,12],
    '再生塑料粒子':[2.0,50], '塑料碎片':[2.0,50],
    '再生金属锭':[6.0,65], '再生铜':[4.0,40], '贵金属精矿':[8.0,80],
    '再生纤维':[2.0,35], '擦机布':[2.0,35],
    '再生胶':[1.5,25], '胶粉':[1.5,25],
    '工业油脂':[0.3,5], '有机肥':[0.3,5],
    '黑粉':[3.0,50], '再生锂盐':[3.0,50],
    '再生板材':[1.0,15], '生物质燃料':[1.0,15],
    '玻璃熟料':[0.8,8]
  };

  const PRICES = {
    '再生纸浆':1200, '纸板':1000, '再生塑料粒子':6000, '塑料碎片':3000,
    '再生金属锭':15000, '再生铜':60000, '贵金属精矿':180000,
    '再生纤维':4000, '擦机布':2000, '再生胶':3500, '胶粉':1500,
    '工业油脂':4000, '有机肥':800, '黑粉':30000, '再生锂盐':50000,
    '再生板材':1800, '生物质燃料':600, '玻璃熟料':500
  };

  const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
  const num = (v,d=0) => Number.isFinite(Number(v)) ? Number(v) : d;

  function haversineKm(aLat,aLng,bLat,bLng){
    const R=6371.0088, p1=aLat*Math.PI/180, p2=bLat*Math.PI/180;
    const dp=(bLat-aLat)*Math.PI/180, dl=(bLng-aLng)*Math.PI/180;
    const h=Math.sin(dp/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2;
    return 2*R*Math.asin(Math.sqrt(h));
  }

  function outputStats(plant){
    const outs = plant.outputs || [];
    const eta = clamp(outs.reduce((a,o)=>a+num(o.ratio),0), 0, 1);
    const effective = outs.reduce((a,o)=>a+num(o.ratio)*num(o.quality,0.9),0);
    const quality = eta > 1e-9 ? effective/eta : 0;
    return { eta, quality, residue:Math.max(0,1-eta) };
  }

  function environmentalIndex(plant, wasteType, distanceKm, massT=20){
    const base = PROCESS[wasteType];
    if (!base || !(plant.accepts||[]).includes(wasteType)) return { feasible:false, score:null };
    const { eta, quality, residue } = outputStats(plant);

    const eTransport = distanceKm*1.8*massT*1.25;
    const gTransport = distanceKm*0.12*massT*1.25;
    const eProcess = num(plant.energy_mj_per_t, base.e_proc)*massT;
    const gProcess = num(plant.co2_kg_per_t, base.g_proc)*massT;
    const eResidue = massT*residue*200;
    const gResidue = massT*residue*50;

    let gAvoided=0, eAvoided=0;
    (plant.outputs||[]).forEach(o=>{
      const credit=OUTPUT_CREDIT[o.type]; if (!credit) return;
      const valid=massT*num(o.ratio)*num(o.quality,0.9);
      gAvoided += valid*credit[0]*1000;
      eAvoided += valid*credit[1]*1000;
    });

    const gNet = gTransport+gProcess+gResidue-gAvoided;
    const eNet = eTransport+eProcess+eResidue-eAvoided;
    const sCarbon = 100*clamp((1-gNet/base.B_G)/1.7,0,1);
    const sEnergy = 100*clamp((1-eNet/(base.B_E*1000))/1.8,0,1);
    const sRecovery = 100*clamp((eta*quality-0.50)/0.45,0,1);
    const hazard = clamp(num(plant.residue_hazard,0.05),0,1);
    const score = (0.50*sCarbon+0.30*sEnergy+0.20*sRecovery)*(1-0.10*hazard);

    return {
      feasible:true, score:round(score),
      metrics:{ eta:round(eta,3), quality:round(quality,3), residue:round(residue,3),
        gNet:round(gNet,1), eNet:round(eNet,1),
        sCarbon:round(sCarbon,1), sEnergy:round(sEnergy,1), sRecovery:round(sRecovery,1) }
    };
  }

  function timeCost(plant, wasteType, distanceKm, massT=20, options={}){
    if (!(plant.accepts||[]).includes(wasteType)) return { feasible:false };
    const o = Object.assign({
      truck_capacity_t:20, speed_kmh:45, load_unload_h:1.5, queue_h:0.5,
      setup_h:0.5, throughput_tph:10, residue_handling_h_per_t:0.1,
      time_value_per_h:180, cargo_value_per_t:500, capital_rate:0.08
    }, options);
    const { eta, residue } = outputStats(plant);
    const trips = Math.ceil(massT/o.truck_capacity_t);
    const transportH = trips*(distanceKm/o.speed_kmh + o.load_unload_h + o.queue_h);
    const processingH = o.setup_h + massT/o.throughput_tph + massT*residue*o.residue_handling_h_per_t;
    const totalH = transportH+processingH;
    const inventory = massT*o.cargo_value_per_t*o.capital_rate*totalH/(365*24);
    const cost = totalH*o.time_value_per_h + inventory;
    return {
      feasible:true, transportH:round(transportH,2), processingH:round(processingH,2),
      totalH:round(totalH,2), trips, cost:round(cost,2), costPerT:round(cost/massT,2), eta
    };
  }

  function economicBenefit(plant, wasteType, distanceKm, massT=20, options={}, prices={}){
    if (!(plant.accepts||[]).includes(wasteType)) return { feasible:false };
    const o = Object.assign({
      freight_rate_per_tkm:0.35, handling_fee_per_t:25,
      processing_cost_per_t:800, residue_disposal_cost_per_t:300,
      feedstock_price_per_t:0, overhead_per_t:50, subsidy_per_t:0
    }, options);
    const priceMap = Object.assign({}, PRICES, prices);
    const { eta, residue } = outputStats(plant);
    const revenue = (plant.outputs||[]).reduce((a,x)=>
      a + massT*num(x.ratio)*num(x.quality,0.9)*num(priceMap[x.type],0), 0);
    const transport = distanceKm*o.freight_rate_per_tkm*massT + o.handling_fee_per_t*massT;
    const processing = massT*o.processing_cost_per_t;
    const residueCost = massT*residue*o.residue_disposal_cost_per_t;
    const feedstock = massT*o.feedstock_price_per_t;
    const overhead = massT*o.overhead_per_t;
    const t = timeCost(plant,wasteType,distanceKm,massT);
    const time = t.feasible ? t.cost : 0;
    const total = transport+processing+residueCost+feedstock+time+overhead;
    const subsidy = massT*o.subsidy_per_t;
    const net = revenue+subsidy-total;
    return {
      feasible:true, revenue:round(revenue,2), totalCost:round(total,2),
      net:round(net,2), netPerT:round(net/massT,2),
      bcr:round((revenue+subsidy)/Math.max(total,1e-9),3),
      margin:round(net/Math.max(revenue+subsidy,1e-9),4),
      timeCost:round(time,2), transport:round(transport,2),
      processing:round(processing,2), residueCost:round(residueCost,2),
      eta, residue
    };
  }

  function evaluatePlant(plant, wasteType, lat, lng, massT=20){
    const direct = haversineKm(lat,lng,plant.lat,plant.lng);
    const road = direct*1.3;
    const env = environmentalIndex(plant,wasteType,road,massT);
    const time = timeCost(plant,wasteType,road,massT);
    const econ = economicBenefit(plant,wasteType,road,massT);
    return { distanceKm:direct, roadKm:road, env, time, econ };
  }

  function round(v,d=1){
    const p=Math.pow(10,d);
    return Math.round(v*p)/p;
  }

  window.PlantEval = { evaluatePlant, haversineKm, PROCESS, PRICES };
})();
