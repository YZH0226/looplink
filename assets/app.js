/* =========================================================
   1. 基础数据
   ========================================================= */
const WASTE = {
  '废纸':      { color:'#c08457', co2:1.8 },
  '废塑料':    { color:'#5b9bd5', co2:2.5 },
  '废金属':    { color:'#8d99ae', co2:9.5 },
  '废玻璃':    { color:'#5cbdb8', co2:0.6 },
  '废纺织品':  { color:'#b07cc6', co2:3.2 },
  '废旧锂电池':{ color:'#dd8b0b', co2:4.8 },
  '废木材':    { color:'#a1785a', co2:1.2 },
  '餐厨垃圾':  { color:'#7bc043', co2:0.9 },
  '废橡胶':    { color:'#5f6c7b', co2:2.1 },
  '电子废弃物':{ color:'#d8525a', co2:5.5 }
};
const WASTE_TYPES = Object.keys(WASTE);

/* 主要工业城市经纬度（用于估算公路运输距离，非测绘数据） */
const CITY = {
  '广州':[23.13,113.26], '深圳':[22.54,114.06], '东莞':[23.02,113.75], '佛山':[23.02,113.12], '清远':[23.68,113.06],
  '南京':[32.06,118.80], '苏州':[31.30,120.58], '无锡':[31.49,120.31], '南通':[31.98,120.89],
  '常州':[31.81,119.97], '徐州':[34.26,117.19], '宿迁':[33.96,118.28],
  '杭州':[30.27,120.15], '宁波':[29.87,121.55], '绍兴':[30.00,120.58], '台州':[28.66,121.42],
  '济南':[36.65,117.12], '青岛':[36.07,120.38], '潍坊':[36.71,119.16], '临沂':[35.10,118.36], '淄博':[36.81,118.06],
  '石家庄':[38.04,114.51], '唐山':[39.63,118.18], '保定':[38.87,115.46],
  '郑州':[34.75,113.62], '洛阳':[34.62,112.45], '武汉':[30.59,114.31], '长沙':[28.23,112.94],
  /* 湖北 17 个地级行政区（省域地图与撮合距离共用） */
  '黄石':[30.20,115.04], '十堰':[32.63,110.79], '宜昌':[30.70,111.29], '襄阳':[32.04,112.14],
  '鄂州':[30.40,114.89], '荆门':[31.04,112.20], '孝感':[30.92,113.92], '荆州':[30.33,112.24],
  '黄冈':[30.45,114.87], '咸宁':[29.84,114.32], '随州':[31.72,113.37], '恩施':[30.28,109.49],
  '仙桃':[30.36,113.45], '潜江':[30.42,112.90], '天门':[30.65,113.17], '神农架':[31.74,110.67],
  '成都':[30.57,104.07], '绵阳':[31.47,104.68], '重庆':[29.56,106.55],
  '南昌':[28.68,115.86], '宜春':[27.81,114.42], '福州':[26.07,119.30], '泉州':[24.87,118.68],
  '沈阳':[41.80,123.43], '大连':[38.91,121.61], '合肥':[31.82,117.23], '西安':[34.34,108.94], '太原':[37.87,112.55],
  '呼和浩特':[40.84,111.75],
  '包头':[40.66,109.84],
  '鄂尔多斯':[39.61,109.78],
  '大同':[40.08,113.3],
  '临汾':[36.09,111.52],
  '昆明':[25.04,102.72],
  '曲靖':[25.49,103.8],
  '贵阳':[26.65,106.63],
  '六盘水':[26.59,104.83],
  '南宁':[22.82,108.32],
  '柳州':[24.33,109.41],
  '哈尔滨':[45.8,126.53],
  '大庆':[46.59,125.1],
  '乌鲁木齐':[43.83,87.62],
  '昌吉':[44.01,87.3],
  '兰州':[36.06,103.83],
  '嘉峪关':[39.77,98.29],
  '长春':[43.82,125.32],
  '银川':[38.49,106.23],
  '西宁':[36.62,101.78],
  '拉萨':[29.65,91.14],
  '北京':[39.9,116.41],
  '天津':[39.13,117.2],
  '上海':[31.23,121.47],
};
window.LOOPLINK_CITY = CITY;

/* 省份 → 经济大区 */
const PROVINCE_REGION = {
  '上海':'华东','江苏':'华东','浙江':'华东','安徽':'华东','福建':'华东','江西':'华东','山东':'华东',
  '广东':'华南','广西':'华南','海南':'华南',
  '河南':'华中','湖北':'华中','湖南':'华中',
  '北京':'华北','天津':'华北','河北':'华北','山西':'华北','内蒙古':'华北',
  '辽宁':'东北','吉林':'东北','黑龙江':'东北',
  '重庆':'西南','四川':'西南','贵州':'西南','云南':'西南','西藏':'西南',
  '陕西':'西北','甘肃':'西北','青海':'西北','宁夏':'西北','新疆':'西北'
};
const REGION_ORDER = ['华东','华南','华中','华北','东北','西南','西北'];
const regionOf = p => PROVINCE_REGION[p] || '其他';

const SEED = {
  supplies: [
    { id:'S1', company:'东莞恒昌包装制品',     province:'广东', city:'东莞', type:'废塑料',     qty:480, price:760 },
    { id:'S2', company:'佛山南海铝型材厂',     province:'广东', city:'佛山', type:'废金属',     qty:520, price:2100 },
    { id:'S3', company:'苏州华科电子装配',     province:'江苏', city:'苏州', type:'电子废弃物', qty:180, price:900 },
    { id:'S4', company:'南通家纺印染集团',     province:'江苏', city:'南通', type:'废纺织品',   qty:260, price:540 },
    { id:'S5', company:'绍兴柯桥印染集群',     province:'浙江', city:'绍兴', type:'废纺织品',   qty:320, price:560 },
    { id:'S6', company:'台州塑料制品产业带',   province:'浙江', city:'台州', type:'废塑料',     qty:350, price:780 },
    { id:'S7', company:'潍坊晨鸣包装材料',     province:'山东', city:'潍坊', type:'废纸',       qty:420, price:1180 },
    { id:'S8', company:'临沂板材加工集群',     province:'山东', city:'临沂', type:'废木材',     qty:280, price:220 },
    { id:'S9', company:'淄博玻璃制品厂',       province:'山东', city:'淄博', type:'废玻璃',     qty:240, price:180 },
    { id:'S10',company:'唐山钢材加工基地',     province:'河北', city:'唐山', type:'废金属',     qty:600, price:2050 },
    { id:'S11',company:'保定轮胎制造厂',       province:'河北', city:'保定', type:'废橡胶',     qty:210, price:410 },
    { id:'S12',company:'郑州纸品包装工业园',   province:'河南', city:'郑州', type:'废纸',       qty:380, price:1150 },
    { id:'S13',company:'武汉光电子产业园',     province:'湖北', city:'武汉', type:'电子废弃物', qty:150, price:880 },
    { id:'S14',company:'成都餐厨废弃物收运中心',province:'四川', city:'成都', type:'餐厨垃圾',   qty:420, price:260 },
    { id:'S15',company:'重庆汽摩配件集群',     province:'重庆', city:'重庆', type:'废塑料',     qty:300, price:760 },
    { id:'S16',company:'江西洪都印务有限公司', province:'江西', city:'南昌', type:'废纸',       qty:320, price:1180 },
    { id:'S17',company:'宜春锂电产业园',       province:'江西', city:'宜春', type:'废旧锂电池', qty:260, price:1800 },
    { id:'S18',company:'泉州鞋服产业基地',     province:'福建', city:'泉州', type:'废纺织品',   qty:240, price:520 },
    { id:'S19',company:'沈阳橡胶制品厂',       province:'辽宁', city:'沈阳', type:'废橡胶',     qty:190, price:400 },
    { id:'S20',company:'佛山陶瓷包装厂',       province:'广东', city:'佛山', type:'废玻璃',     qty:180, price:190 },
    { id:'S21',company:'武汉餐饮集团',         province:'湖北', city:'武汉', type:'餐厨垃圾',   qty:350, price:280 },
    /* ---- 湖北试点：17 个市州的废物供给底数 ---- */
    { id:'S22',company:'武汉纸业包装',         province:'湖北', city:'武汉', type:'废纸',       qty:240, price:1160 },
    { id:'S23',company:'武汉汽车零部件',       province:'湖北', city:'武汉', type:'废金属',     qty:180, price:2060 },
    { id:'S24',company:'宜昌磷化工包装',       province:'湖北', city:'宜昌', type:'废塑料',     qty:120, price:770 },
    { id:'S25',company:'宜昌再生纸品',         province:'湖北', city:'宜昌', type:'废纸',       qty:160, price:1140 },
    { id:'S26',company:'襄阳汽车零部件',       province:'湖北', city:'襄阳', type:'废金属',     qty:200, price:2040 },
    { id:'S27',company:'襄阳橡胶制品',         province:'湖北', city:'襄阳', type:'废橡胶',     qty:90,  price:420 },
    { id:'S28',company:'荆门新能源电池',       province:'湖北', city:'荆门', type:'废旧锂电池', qty:110, price:1810 },
    { id:'S29',company:'荆门塑编产业园',       province:'湖北', city:'荆门', type:'废塑料',     qty:130, price:760 },
    { id:'S30',company:'黄石铜加工',           province:'湖北', city:'黄石', type:'废金属',     qty:170, price:2080 },
    { id:'S31',company:'黄石玻璃制品',         province:'湖北', city:'黄石', type:'废玻璃',     qty:80,  price:185 },
    { id:'S32',company:'孝感纸品包装',         province:'湖北', city:'孝感', type:'废纸',       qty:100, price:1150 },
    { id:'S33',company:'孝感纺织服装',         province:'湖北', city:'孝感', type:'废纺织品',   qty:70,  price:535 },
    { id:'S34',company:'荆州家电制造',         province:'湖北', city:'荆州', type:'废塑料',     qty:90,  price:765 },
    { id:'S35',company:'荆州餐厨收运',         province:'湖北', city:'荆州', type:'餐厨垃圾',   qty:120, price:270 },
    { id:'S36',company:'十堰汽车零部件',       province:'湖北', city:'十堰', type:'废金属',     qty:120, price:2030 },
    { id:'S37',company:'十堰轮胎制造',         province:'湖北', city:'十堰', type:'废橡胶',     qty:60,  price:415 },
    { id:'S38',company:'鄂州金属制品',         province:'湖北', city:'鄂州', type:'废金属',     qty:100, price:2050 },
    { id:'S39',company:'鄂州玻璃制品',         province:'湖北', city:'鄂州', type:'废玻璃',     qty:60,  price:180 },
    { id:'S40',company:'黄冈纺织集群',         province:'湖北', city:'黄冈', type:'废纺织品',   qty:80,  price:525 },
    { id:'S41',company:'黄冈包装印刷',         province:'湖北', city:'黄冈', type:'废纸',       qty:70,  price:1130 },
    { id:'S42',company:'咸宁竹木加工',         province:'湖北', city:'咸宁', type:'废木材',     qty:90,  price:225 },
    { id:'S43',company:'咸宁塑料制品',         province:'湖北', city:'咸宁', type:'废塑料',     qty:60,  price:755 },
    { id:'S44',company:'随州专用汽车',         province:'湖北', city:'随州', type:'废金属',     qty:70,  price:2020 },
    { id:'S45',company:'随州农产品包装',       province:'湖北', city:'随州', type:'废纸',       qty:50,  price:1120 },
    { id:'S46',company:'仙桃无纺布集群',       province:'湖北', city:'仙桃', type:'废纺织品',   qty:90,  price:545 },
    { id:'S47',company:'潜江石油化工',         province:'湖北', city:'潜江', type:'废塑料',     qty:70,  price:775 },
    { id:'S48',company:'天门纺织服装',         province:'湖北', city:'天门', type:'废纺织品',   qty:60,  price:520 },
    { id:'S49',company:'恩施生态农业',         province:'湖北', city:'恩施', type:'餐厨垃圾',   qty:90,  price:265 },
    { id:'S50',company:'恩施木业加工',         province:'湖北', city:'恩施', type:'废木材',     qty:70,  price:215 },
    { id:'S51',company:'神农架林区木业',       province:'湖北', city:'神农架', type:'废木材',   qty:40,  price:210 }
  ],
  processors: [
    { id:'P1', name:'呼和浩特电子再生资源', province:'内蒙古', city:'呼和浩特', rating:4.2, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:260, load:91,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P2', name:'包头锂电循环科技', province:'内蒙古', city:'包头', rating:4.9, wasteType:'综合型',
      accepts:['废旧锂电池', '电子废弃物'], cap:397, load:254,
      outputs:[{type:'黑粉',ratio:0.303}, {type:'再生锂盐',ratio:0.091}, {type:'再生铜',ratio:0.265}, {type:'贵金属精矿',ratio:0.03}, {type:'再生塑料粒子',ratio:0.212}] },
    { id:'P3', name:'鄂尔多斯纸业环保科技', province:'内蒙古', city:'鄂尔多斯', rating:4.8, wasteType:'综合型',
      accepts:['废纸', '废木材'], cap:534, load:336,
      outputs:[{type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}, {type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}] },
    { id:'P4', name:'呼和浩特纺织资源化利用', province:'内蒙古', city:'呼和浩特', rating:4.7, wasteType:'综合型',
      accepts:['废纺织品', '废塑料'], cap:671, load:416,
      outputs:[{type:'再生纤维',ratio:0.349}, {type:'擦机布',ratio:0.106}, {type:'再生塑料粒子',ratio:0.381}, {type:'塑料碎片',ratio:0.064}] },
    { id:'P5', name:'包头纺织循环经济', province:'内蒙古', city:'包头', rating:4.6, wasteType:'综合型',
      accepts:['废纺织品', '废塑料'], cap:808, load:493,
      outputs:[{type:'再生纤维',ratio:0.349}, {type:'擦机布',ratio:0.106}, {type:'再生塑料粒子',ratio:0.381}, {type:'塑料碎片',ratio:0.064}] },
    { id:'P6', name:'太原塑料再生资源', province:'山西', city:'太原', rating:4.5, wasteType:'综合型',
      accepts:['废塑料', '废橡胶'], cap:945, load:567,
      outputs:[{type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}, {type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}] },
    { id:'P7', name:'大同木业循环科技', province:'山西', city:'大同', rating:4.4, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:1082, load:638,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P8', name:'临汾电子环保科技', province:'山西', city:'临汾', rating:4.3, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:279, load:162,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P9', name:'太原金属资源化利用', province:'山西', city:'太原', rating:4.2, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:416, load:237,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P10', name:'济南纺织循环经济', province:'山东', city:'济南', rating:4.9, wasteType:'综合型',
      accepts:['废纺织品', '废塑料'], cap:553, load:310,
      outputs:[{type:'再生纤维',ratio:0.349}, {type:'擦机布',ratio:0.106}, {type:'再生塑料粒子',ratio:0.381}, {type:'塑料碎片',ratio:0.064}] },
    { id:'P11', name:'青岛木业再生资源', province:'山东', city:'青岛', rating:4.8, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:690, load:380,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P12', name:'潍坊木业循环科技', province:'山东', city:'潍坊', rating:4.7, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:827, load:447,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P13', name:'临沂纸业环保科技', province:'山东', city:'临沂', rating:4.6, wasteType:'综合型',
      accepts:['废纸', '废木材'], cap:964, load:511,
      outputs:[{type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}, {type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}] },
    { id:'P14', name:'淄博塑料资源化利用', province:'山东', city:'淄博', rating:4.5, wasteType:'综合型',
      accepts:['废塑料', '废橡胶'], cap:1101, load:573,
      outputs:[{type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}, {type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}] },
    { id:'P15', name:'济南橡胶循环经济', province:'山东', city:'济南', rating:4.4, wasteType:'综合型',
      accepts:['废橡胶', '废塑料'], cap:298, load:152,
      outputs:[{type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}, {type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}] },
    { id:'P16', name:'青岛餐厨再生资源', province:'山东', city:'青岛', rating:4.3, wasteType:'综合型',
      accepts:['餐厨垃圾', '废木材'], cap:435, load:218,
      outputs:[{type:'工业油脂',ratio:0.059}, {type:'有机肥',ratio:0.183}, {type:'再生板材',ratio:0.439}, {type:'生物质燃料',ratio:0.22}] },
    { id:'P17', name:'潍坊玻璃循环科技', province:'山东', city:'潍坊', rating:4.2,
      accepts:['废玻璃'], cap:572, load:280,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P18', name:'广州橡胶环保科技', province:'广东', city:'广州', rating:4.9, wasteType:'综合型',
      accepts:['废橡胶', '废塑料'], cap:709, load:340,
      outputs:[{type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}, {type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}] },
    { id:'P19', name:'深圳玻璃资源化利用', province:'广东', city:'深圳', rating:4.8,
      accepts:['废玻璃'], cap:846, load:398,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P20', name:'东莞纸业循环经济', province:'广东', city:'东莞', rating:4.7, wasteType:'综合型',
      accepts:['废纸', '废木材'], cap:983, load:452,
      outputs:[{type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}, {type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}] },
    { id:'P21', name:'佛山木业再生资源', province:'广东', city:'佛山', rating:4.6, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:1120, load:504,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P22', name:'清远电子循环科技', province:'广东', city:'清远', rating:4.5, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:317, load:139,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P23', name:'广州电子环保科技', province:'广东', city:'广州', rating:4.4, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:454, load:195,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P24', name:'深圳木业资源化利用', province:'广东', city:'深圳', rating:4.3, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:591, load:248,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P25', name:'东莞电子循环经济', province:'广东', city:'东莞', rating:4.2, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:728, load:298,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P26', name:'佛山橡胶再生资源', province:'广东', city:'佛山', rating:4.9, wasteType:'综合型',
      accepts:['废橡胶', '废塑料'], cap:865, load:346,
      outputs:[{type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}, {type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}] },
    { id:'P27', name:'南京金属循环科技', province:'江苏', city:'南京', rating:4.8, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:1002, load:391,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P28', name:'苏州金属环保科技', province:'江苏', city:'苏州', rating:4.7, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:1139, load:433,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P29', name:'无锡金属资源化利用', province:'江苏', city:'无锡', rating:4.6, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:336, load:124,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P30', name:'南通餐厨循环经济', province:'江苏', city:'南通', rating:4.5, wasteType:'综合型',
      accepts:['餐厨垃圾', '废木材'], cap:473, load:170,
      outputs:[{type:'工业油脂',ratio:0.059}, {type:'有机肥',ratio:0.183}, {type:'再生板材',ratio:0.439}, {type:'生物质燃料',ratio:0.22}] },
    { id:'P31', name:'常州橡胶再生资源', province:'江苏', city:'常州', rating:4.4, wasteType:'综合型',
      accepts:['废橡胶', '废塑料'], cap:610, load:214,
      outputs:[{type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}, {type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}] },
    { id:'P32', name:'徐州玻璃循环科技', province:'江苏', city:'徐州', rating:4.3,
      accepts:['废玻璃'], cap:747, load:478,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P33', name:'宿迁金属环保科技', province:'江苏', city:'宿迁', rating:4.2, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:884, load:557,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P34', name:'南京木业资源化利用', province:'江苏', city:'南京', rating:4.9, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:1021, load:633,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P35', name:'苏州塑料循环经济', province:'江苏', city:'苏州', rating:4.8, wasteType:'综合型',
      accepts:['废塑料', '废橡胶'], cap:1158, load:706,
      outputs:[{type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}, {type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}] },
    { id:'P36', name:'杭州塑料再生资源', province:'浙江', city:'杭州', rating:4.7, wasteType:'综合型',
      accepts:['废塑料', '废橡胶'], cap:355, load:213,
      outputs:[{type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}, {type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}] },
    { id:'P37', name:'宁波塑料循环科技', province:'浙江', city:'宁波', rating:4.6, wasteType:'综合型',
      accepts:['废塑料', '废橡胶'], cap:492, load:290,
      outputs:[{type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}, {type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}] },
    { id:'P38', name:'绍兴电子环保科技', province:'浙江', city:'绍兴', rating:4.5, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:629, load:365,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P39', name:'台州金属资源化利用', province:'浙江', city:'台州', rating:4.4, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:766, load:437,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P40', name:'杭州金属循环经济', province:'浙江', city:'杭州', rating:4.3, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:903, load:506,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P41', name:'宁波玻璃再生资源', province:'浙江', city:'宁波', rating:4.2,
      accepts:['废玻璃'], cap:1040, load:572,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P42', name:'郑州塑料循环科技', province:'河南', city:'郑州', rating:4.9, wasteType:'综合型',
      accepts:['废塑料', '废橡胶'], cap:1177, load:636,
      outputs:[{type:'再生塑料粒子',ratio:0.377}, {type:'塑料碎片',ratio:0.063}, {type:'再生胶',ratio:0.288}, {type:'胶粉',ratio:0.173}] },
    { id:'P43', name:'洛阳电子环保科技', province:'河南', city:'洛阳', rating:4.8, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:374, load:198,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P44', name:'郑州木业资源化利用', province:'河南', city:'郑州', rating:4.7, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:511, load:266,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P45', name:'洛阳电子循环经济', province:'河南', city:'洛阳', rating:4.6, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:648, load:330,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P46', name:'郑州纸业再生资源', province:'河南', city:'郑州', rating:4.5, wasteType:'综合型',
      accepts:['废纸', '废木材'], cap:785, load:392,
      outputs:[{type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}, {type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}] },
    { id:'P47', name:'成都纺织循环科技', province:'四川', city:'成都', rating:4.4, wasteType:'综合型',
      accepts:['废纺织品', '废塑料'], cap:922, load:452,
      outputs:[{type:'再生纤维',ratio:0.349}, {type:'擦机布',ratio:0.106}, {type:'再生塑料粒子',ratio:0.381}, {type:'塑料碎片',ratio:0.064}] },
    { id:'P48', name:'绵阳木业环保科技', province:'四川', city:'绵阳', rating:4.3, wasteType:'综合型',
      accepts:['废木材', '废纸'], cap:1059, load:508,
      outputs:[{type:'再生板材',ratio:0.303}, {type:'生物质燃料',ratio:0.152}, {type:'再生纸浆',ratio:0.394}, {type:'纸板',ratio:0.051}] },
    { id:'P49', name:'成都纺织资源化利用', province:'四川', city:'成都', rating:4.2, wasteType:'综合型',
      accepts:['废纺织品', '废塑料'], cap:1196, load:562,
      outputs:[{type:'再生纤维',ratio:0.349}, {type:'擦机布',ratio:0.106}, {type:'再生塑料粒子',ratio:0.381}, {type:'塑料碎片',ratio:0.064}] },
    { id:'P50', name:'绵阳锂电循环经济', province:'四川', city:'绵阳', rating:4.9, wasteType:'综合型',
      accepts:['废旧锂电池', '电子废弃物'], cap:393, load:181,
      outputs:[{type:'黑粉',ratio:0.303}, {type:'再生锂盐',ratio:0.091}, {type:'再生铜',ratio:0.265}, {type:'贵金属精矿',ratio:0.03}, {type:'再生塑料粒子',ratio:0.212}] },
    { id:'P51', name:'成都电子再生资源', province:'四川', city:'成都', rating:4.8, wasteType:'综合型',
      accepts:['电子废弃物', '废金属'], cap:530, load:238,
      outputs:[{type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}, {type:'再生金属锭',ratio:0.561}] },
    { id:'P52', name:'武汉玻璃循环科技', province:'湖北', city:'武汉', rating:4.7,
      accepts:['废玻璃'], cap:667, load:293,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P53', name:'宜昌锂电环保科技', province:'湖北', city:'宜昌', rating:4.6, wasteType:'综合型',
      accepts:['废旧锂电池', '电子废弃物'], cap:804, load:346,
      outputs:[{type:'黑粉',ratio:0.303}, {type:'再生锂盐',ratio:0.091}, {type:'再生铜',ratio:0.265}, {type:'贵金属精矿',ratio:0.03}, {type:'再生塑料粒子',ratio:0.212}] },
    { id:'P54', name:'襄阳锂电资源化利用', province:'湖北', city:'襄阳', rating:4.5, wasteType:'综合型',
      accepts:['废旧锂电池', '电子废弃物'], cap:941, load:395,
      outputs:[{type:'黑粉',ratio:0.303}, {type:'再生锂盐',ratio:0.091}, {type:'再生铜',ratio:0.265}, {type:'贵金属精矿',ratio:0.03}, {type:'再生塑料粒子',ratio:0.212}] },
    { id:'P55', name:'武汉金属循环经济', province:'湖北', city:'武汉', rating:4.4, wasteType:'综合型',
      accepts:['废金属', '电子废弃物'], cap:1078, load:442,
      outputs:[{type:'再生金属锭',ratio:0.561}, {type:'再生铜',ratio:0.13}, {type:'贵金属精矿',ratio:0.026}, {type:'再生塑料粒子',ratio:0.183}] },
    { id:'P56', name:'石家庄餐厨再生资源', province:'河北', city:'石家庄', rating:4.3,
      accepts:['餐厨垃圾'], cap:275, load:110,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
    { id:'P57', name:'唐山纸业循环科技', province:'河北', city:'唐山', rating:4.2,
      accepts:['废纸'], cap:412, load:161,
      outputs:[{type:'再生纸浆',ratio:0.798}, {type:'纸板',ratio:0.102}] },
    { id:'P58', name:'保定橡胶环保科技', province:'河北', city:'保定', rating:4.9,
      accepts:['废橡胶'], cap:549, load:209,
      outputs:[{type:'再生胶',ratio:0.562}, {type:'胶粉',ratio:0.337}] },
    { id:'P59', name:'沈阳橡胶资源化利用', province:'辽宁', city:'沈阳', rating:4.8,
      accepts:['废橡胶'], cap:686, load:254,
      outputs:[{type:'再生胶',ratio:0.562}, {type:'胶粉',ratio:0.337}] },
    { id:'P60', name:'大连锂电循环经济', province:'辽宁', city:'大连', rating:4.7,
      accepts:['废旧锂电池'], cap:823, load:296,
      outputs:[{type:'黑粉',ratio:0.537}, {type:'再生锂盐',ratio:0.161}, {type:'再生铜',ratio:0.201}] },
    { id:'P61', name:'沈阳橡胶再生资源', province:'辽宁', city:'沈阳', rating:4.6,
      accepts:['废橡胶'], cap:960, load:336,
      outputs:[{type:'再生胶',ratio:0.562}, {type:'胶粉',ratio:0.337}] },
    { id:'P62', name:'昆明餐厨循环科技', province:'云南', city:'昆明', rating:4.5,
      accepts:['餐厨垃圾'], cap:1097, load:702,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
    { id:'P63', name:'曲靖金属环保科技', province:'云南', city:'曲靖', rating:4.4,
      accepts:['废金属'], cap:294, load:185,
      outputs:[{type:'再生金属锭',ratio:0.9}] },
    { id:'P64', name:'昆明锂电资源化利用', province:'云南', city:'昆明', rating:4.3,
      accepts:['废旧锂电池'], cap:431, load:267,
      outputs:[{type:'黑粉',ratio:0.537}, {type:'再生锂盐',ratio:0.161}, {type:'再生铜',ratio:0.201}] },
    { id:'P65', name:'西安木业循环经济', province:'陕西', city:'西安', rating:4.2,
      accepts:['废木材'], cap:568, load:346,
      outputs:[{type:'再生板材',ratio:0.6}, {type:'生物质燃料',ratio:0.3}] },
    { id:'P66', name:'西安塑料再生资源', province:'陕西', city:'西安', rating:4.9,
      accepts:['废塑料'], cap:705, load:423,
      outputs:[{type:'再生塑料粒子',ratio:0.771}, {type:'塑料碎片',ratio:0.129}] },
    { id:'P67', name:'西安锂电循环科技', province:'陕西', city:'西安', rating:4.8,
      accepts:['废旧锂电池'], cap:842, load:497,
      outputs:[{type:'黑粉',ratio:0.537}, {type:'再生锂盐',ratio:0.161}, {type:'再生铜',ratio:0.201}] },
    { id:'P68', name:'合肥纸业环保科技', province:'安徽', city:'合肥', rating:4.7,
      accepts:['废纸'], cap:979, load:568,
      outputs:[{type:'再生纸浆',ratio:0.798}, {type:'纸板',ratio:0.102}] },
    { id:'P69', name:'合肥锂电资源化利用', province:'安徽', city:'合肥', rating:4.6,
      accepts:['废旧锂电池'], cap:1116, load:636,
      outputs:[{type:'黑粉',ratio:0.537}, {type:'再生锂盐',ratio:0.161}, {type:'再生铜',ratio:0.201}] },
    { id:'P70', name:'合肥电子循环经济', province:'安徽', city:'合肥', rating:4.5,
      accepts:['电子废弃物'], cap:313, load:175,
      outputs:[{type:'再生铜',ratio:0.346}, {type:'贵金属精矿',ratio:0.069}, {type:'再生塑料粒子',ratio:0.485}] },
    { id:'P71', name:'合肥玻璃再生资源', province:'安徽', city:'合肥', rating:4.4,
      accepts:['废玻璃'], cap:450, load:248,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P72', name:'南昌餐厨循环科技', province:'江西', city:'南昌', rating:4.3,
      accepts:['餐厨垃圾'], cap:587, load:317,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
    { id:'P73', name:'宜春纺织环保科技', province:'江西', city:'宜春', rating:4.2,
      accepts:['废纺织品'], cap:724, load:384,
      outputs:[{type:'再生纤维',ratio:0.691}, {type:'擦机布',ratio:0.209}] },
    { id:'P74', name:'南昌纺织资源化利用', province:'江西', city:'南昌', rating:4.9,
      accepts:['废纺织品'], cap:861, load:448,
      outputs:[{type:'再生纤维',ratio:0.691}, {type:'擦机布',ratio:0.209}] },
    { id:'P75', name:'福州纸业循环经济', province:'福建', city:'福州', rating:4.8,
      accepts:['废纸'], cap:998, load:509,
      outputs:[{type:'再生纸浆',ratio:0.798}, {type:'纸板',ratio:0.102}] },
    { id:'P76', name:'泉州纸业再生资源', province:'福建', city:'泉州', rating:4.7,
      accepts:['废纸'], cap:1135, load:568,
      outputs:[{type:'再生纸浆',ratio:0.798}, {type:'纸板',ratio:0.102}] },
    { id:'P77', name:'福州锂电循环科技', province:'福建', city:'福州', rating:4.6,
      accepts:['废旧锂电池'], cap:332, load:163,
      outputs:[{type:'黑粉',ratio:0.537}, {type:'再生锂盐',ratio:0.161}, {type:'再生铜',ratio:0.201}] },
    { id:'P78', name:'泉州橡胶环保科技', province:'福建', city:'泉州', rating:4.5,
      accepts:['废橡胶'], cap:469, load:225,
      outputs:[{type:'再生胶',ratio:0.562}, {type:'胶粉',ratio:0.337}] },
    { id:'P79', name:'长沙纸业资源化利用', province:'湖南', city:'长沙', rating:4.4,
      accepts:['废纸'], cap:606, load:285,
      outputs:[{type:'再生纸浆',ratio:0.798}, {type:'纸板',ratio:0.102}] },
    { id:'P80', name:'长沙橡胶循环经济', province:'湖南', city:'长沙', rating:4.3,
      accepts:['废橡胶'], cap:743, load:342,
      outputs:[{type:'再生胶',ratio:0.562}, {type:'胶粉',ratio:0.337}] },
    { id:'P81', name:'长沙塑料再生资源', province:'湖南', city:'长沙', rating:4.2,
      accepts:['废塑料'], cap:880, load:396,
      outputs:[{type:'再生塑料粒子',ratio:0.771}, {type:'塑料碎片',ratio:0.129}] },
    { id:'P82', name:'长沙锂电循环科技', province:'湖南', city:'长沙', rating:4.9,
      accepts:['废旧锂电池'], cap:1017, load:447,
      outputs:[{type:'黑粉',ratio:0.537}, {type:'再生锂盐',ratio:0.161}, {type:'再生铜',ratio:0.201}] },
    { id:'P83', name:'重庆纺织环保科技', province:'重庆', city:'重庆', rating:4.8,
      accepts:['废纺织品'], cap:1154, load:496,
      outputs:[{type:'再生纤维',ratio:0.691}, {type:'擦机布',ratio:0.209}] },
    { id:'P84', name:'重庆餐厨资源化利用', province:'重庆', city:'重庆', rating:4.7,
      accepts:['餐厨垃圾'], cap:351, load:147,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
    { id:'P85', name:'重庆玻璃循环经济', province:'重庆', city:'重庆', rating:4.6,
      accepts:['废玻璃'], cap:488, load:200,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P86', name:'乌鲁木齐餐厨再生资源', province:'新疆', city:'乌鲁木齐', rating:4.5,
      accepts:['餐厨垃圾'], cap:625, load:250,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
    { id:'P87', name:'昌吉纺织循环科技', province:'新疆', city:'昌吉', rating:4.4,
      accepts:['废纺织品'], cap:762, load:297,
      outputs:[{type:'再生纤维',ratio:0.691}, {type:'擦机布',ratio:0.209}] },
    { id:'P88', name:'南宁木业环保科技', province:'广西', city:'南宁', rating:4.3,
      accepts:['废木材'], cap:899, load:342,
      outputs:[{type:'再生板材',ratio:0.6}, {type:'生物质燃料',ratio:0.3}] },
    { id:'P89', name:'柳州塑料资源化利用', province:'广西', city:'柳州', rating:4.2,
      accepts:['废塑料'], cap:1036, load:383,
      outputs:[{type:'再生塑料粒子',ratio:0.771}, {type:'塑料碎片',ratio:0.129}] },
    { id:'P90', name:'哈尔滨塑料循环经济', province:'黑龙江', city:'哈尔滨', rating:4.9,
      accepts:['废塑料'], cap:1173, load:422,
      outputs:[{type:'再生塑料粒子',ratio:0.771}, {type:'塑料碎片',ratio:0.129}] },
    { id:'P91', name:'贵阳玻璃再生资源', province:'贵州', city:'贵阳', rating:4.8,
      accepts:['废玻璃'], cap:370, load:130,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P92', name:'六盘水餐厨循环科技', province:'贵州', city:'六盘水', rating:4.7,
      accepts:['餐厨垃圾'], cap:507, load:324,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
    { id:'P93', name:'兰州玻璃环保科技', province:'甘肃', city:'兰州', rating:4.6,
      accepts:['废玻璃'], cap:644, load:406,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P94', name:'长春纸业资源化利用', province:'吉林', city:'长春', rating:4.5,
      accepts:['废纸'], cap:781, load:484,
      outputs:[{type:'再生纸浆',ratio:0.798}, {type:'纸板',ratio:0.102}] },
    { id:'P95', name:'银川餐厨循环经济', province:'宁夏', city:'银川', rating:4.4,
      accepts:['餐厨垃圾'], cap:918, load:560,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
    { id:'P96', name:'北京纺织再生资源', province:'北京', city:'北京', rating:4.3,
      accepts:['废纺织品'], cap:1055, load:633,
      outputs:[{type:'再生纤维',ratio:0.691}, {type:'擦机布',ratio:0.209}] },
    { id:'P97', name:'北京玻璃循环科技', province:'北京', city:'北京', rating:4.2,
      accepts:['废玻璃'], cap:1192, load:703,
      outputs:[{type:'玻璃熟料',ratio:0.9}] },
    { id:'P98', name:'天津金属环保科技', province:'天津', city:'天津', rating:4.9,
      accepts:['废金属'], cap:389, load:226,
      outputs:[{type:'再生金属锭',ratio:0.9}] },
    { id:'P99', name:'上海橡胶资源化利用', province:'上海', city:'上海', rating:4.8,
      accepts:['废橡胶'], cap:526, load:300,
      outputs:[{type:'再生胶',ratio:0.562}, {type:'胶粉',ratio:0.337}] },
    { id:'P100', name:'上海餐厨循环经济', province:'上海', city:'上海', rating:4.7,
      accepts:['餐厨垃圾'], cap:663, load:371,
      outputs:[{type:'工业油脂',ratio:0.218}, {type:'有机肥',ratio:0.682}] },
  ],
  demands: [
    { id:'D1', company:'广州金发再生材料',   province:'广东', city:'广州', type:'再生塑料粒子', qty:600, price:8600 },
    { id:'D2', company:'佛山铝业集团',       province:'广东', city:'佛山', type:'再生金属锭',   qty:700, price:15800 },
    { id:'D3', company:'无锡铜业',           province:'江苏', city:'无锡', type:'再生铜',       qty:200, price:62000 },
    { id:'D4', company:'南通家纺集团',       province:'江苏', city:'南通', type:'再生纤维',     qty:400, price:5200 },
    { id:'D5', company:'南通工装制造',       province:'江苏', city:'南通', type:'擦机布',       qty:200, price:1400 },
    { id:'D6', company:'常州橡胶制品',       province:'江苏', city:'常州', type:'胶粉',         qty:200, price:1150 },
    { id:'D7', company:'杭州纺织科技',       province:'浙江', city:'杭州', type:'再生纤维',     qty:350, price:5400 },
    { id:'D8', company:'宁波塑胶制品',       province:'浙江', city:'宁波', type:'再生塑料粒子', qty:500, price:8800 },
    { id:'D9', company:'台州注塑产业联盟',   province:'浙江', city:'台州', type:'塑料碎片',     qty:150, price:2600 },
    { id:'D10',company:'青岛纸业',           province:'山东', city:'青岛', type:'再生纸浆',     qty:600, price:2400 },
    { id:'D11',company:'济南家居板材',       province:'山东', city:'济南', type:'再生板材',     qty:250, price:1450 },
    { id:'D12',company:'石家庄金属制品',     province:'河北', city:'石家庄', type:'再生金属锭', qty:500, price:15600 },
    { id:'D13',company:'郑州纸品',           province:'河南', city:'郑州', type:'再生纸浆',     qty:400, price:2350 },
    { id:'D14',company:'洛阳包装',           province:'河南', city:'洛阳', type:'纸板',         qty:200, price:2100 },
    { id:'D15',company:'武汉铜材',           province:'湖北', city:'武汉', type:'再生铜',       qty:150, price:61500 },
    { id:'D16',company:'成都生态农业',       province:'四川', city:'成都', type:'有机肥',       qty:500, price:950 },
    { id:'D17',company:'绵阳油脂化工',       province:'四川', city:'绵阳', type:'工业油脂',     qty:120, price:5400 },
    { id:'D18',company:'重庆汽配注塑',       province:'重庆', city:'重庆', type:'再生塑料粒子', qty:350, price:8500 },
    { id:'D19',company:'江西晨鸣纸业',       province:'江西', city:'南昌', type:'再生纸浆',     qty:320, price:2400 },
    { id:'D20',company:'江西华锂新材料',     province:'江西', city:'宜春', type:'黑粉',         qty:400, price:32000 },
    { id:'D21',company:'赣远新能源',         province:'江西', city:'宜春', type:'再生锂盐',     qty:120, price:68000 },
    { id:'D22',company:'泉州再生纤维',       province:'福建', city:'泉州', type:'再生纤维',     qty:280, price:5300 },
    { id:'D23',company:'大连轮胎翻新',       province:'辽宁', city:'大连', type:'再生胶',       qty:300, price:3800 },
    { id:'D24',company:'徐州建材集团',       province:'江苏', city:'徐州', type:'玻璃熟料',     qty:300, price:780 },
    { id:'D25',company:'深圳稀贵金属',       province:'广东', city:'深圳', type:'贵金属精矿',   qty:20,  price:180000 },
    /* ---- 湖北试点：本地再生品消纳 ---- */
    { id:'D26',company:'武汉包装集团',       province:'湖北', city:'武汉', type:'再生纸浆',     qty:400, price:2420 },
    { id:'D27',company:'武汉注塑科技',       province:'湖北', city:'武汉', type:'再生塑料粒子', qty:300, price:8700 },
    { id:'D28',company:'武汉金属制品',       province:'湖北', city:'武汉', type:'再生金属锭',   qty:450, price:15700 },
    { id:'D29',company:'宜昌建材集团',       province:'湖北', city:'宜昌', type:'玻璃熟料',     qty:220, price:790 },
    { id:'D30',company:'宜昌塑编包装',       province:'湖北', city:'宜昌', type:'塑料碎片',     qty:100, price:2550 },
    { id:'D31',company:'襄阳轮胎制造',       province:'湖北', city:'襄阳', type:'再生胶',       qty:240, price:3820 },
    { id:'D32',company:'襄阳橡胶粉',         province:'湖北', city:'襄阳', type:'胶粉',         qty:180, price:1160 },
    { id:'D33',company:'荆门新能源',         province:'湖北', city:'荆门', type:'黑粉',         qty:240, price:31800 },
    { id:'D34',company:'荆门铜业',           province:'湖北', city:'荆门', type:'再生铜',       qty:120, price:61900 },
    { id:'D35',company:'鄂州纺织科技',       province:'湖北', city:'鄂州', type:'再生纤维',     qty:300, price:5350 },
    { id:'D36',company:'鄂州工装制造',       province:'湖北', city:'鄂州', type:'擦机布',       qty:180, price:1420 },
    { id:'D37',company:'咸宁家居板材',       province:'湖北', city:'咸宁', type:'再生板材',     qty:260, price:1480 },
    { id:'D38',company:'咸宁生物质能源',     province:'湖北', city:'咸宁', type:'生物质燃料',   qty:200, price:720 },
    { id:'D39',company:'仙桃医疗卫材',       province:'湖北', city:'仙桃', type:'再生纤维',     qty:220, price:5280 },
    { id:'D40',company:'孝感纸品包装',       province:'湖北', city:'孝感', type:'纸板',         qty:160, price:2120 },
    { id:'D41',company:'宜昌纸业',           province:'湖北', city:'宜昌', type:'再生纸浆',     qty:260, price:2380 },
    { id:'D42',company:'荆州玻璃制品',       province:'湖北', city:'荆州', type:'玻璃熟料',     qty:180, price:780 },
    { id:'D43',company:'荆门锂盐新材料',     province:'湖北', city:'荆门', type:'再生锂盐',     qty:100, price:68000 },
    { id:'D44',company:'宜昌生态农业',       province:'湖北', city:'宜昌', type:'有机肥',       qty:300, price:960 },
    { id:'D45',company:'宜昌油脂化工',       province:'湖北', city:'宜昌', type:'工业油脂',     qty:100, price:5400 }
  ]
};

/* 湖北试点数据先入撮合池。
   撮合是「按登记顺序逐条占用产能」的贪心算法：如果外省废物先登记，
   会先占满湖北处置场，导致湖北本地废物反向外流（交叉运输）。
   正式版应由全局优化器求解，这里用稳定的入池顺序规避演示中的顺序偏差。 */
SEED.supplies.sort((a,b) => (b.province === '湖北' ? 1 : 0) - (a.province === '湖北' ? 1 : 0));

let state = { supplies:[], processors:[], demands:[], matches:[], lastRun:null,
              threshold:0, crossFilter:'all', stats:null, flows:[], unmet:[],
              runInfo:null, runHistory:[], audit:[], lastDeleted:null, editing:null };
let seq = 1000;

function clone(o){ return JSON.parse(JSON.stringify(o)); }

/* =========================================================
   0. 多页模式 · 页面识别 / 公共外壳 / 本地持久化
   -------------------------------------------------
   单文件版靠内存 state 在视图间共享数据；拆成多页后每次跳转
   都会重载脚本，state 随之清空。因此：
     · 三方登记（供给 / 加工 / 需求）写入 localStorage；
     · 任意页面加载时从 localStorage 恢复数据并重新求解撮合，
       保证 7 个页面看到的是同一份数据。
   ========================================================= */
const PAGE   = document.body.dataset.page || 'overview';
const LS_KEY = 'looplink.state.v1';

const PAGE_META = {
  overview:['平台总览','全国工业废物资源化撮合 · 供给 / 加工 / 需求 三端联动'],
  match:   ['智能撮合','全国范围按「品类 → 产能 → 收率 → 物流 → 需求」求解最优链路'],
  region:  ['区域联动','跨省调运流向、大区联动矩阵与省份供需台账'],
  china:   ['全国处理厂地图','按省份 / 城市查看演示处理厂与本地登记处理厂的位置与信息'],
  supply:  ['供给方 · 废物登记','登记工业废物的品类、产生量、所在省份与期望处置价'],
  proc:    ['加工厂 · 处理能力','登记可接收品类、产能余量与再生品收率'],
  demand:  ['需求方 · 产品需求','登记对再生材料的需求量、品类与可接受价格']
};

/* 顶栏主动作：每个页面只做当前页任务，不再全站统一“运行撮合” */
const PAGE_ACTION = {
  overview:{ id:'btn-cta-overview', label:'导出总览指标',
    ico:'<path d="M6 2h9l4 4v16H6z"/><path d="M15 2v4h4"/><path d="M9 12h7M9 16h5"/>' },
  match:{ id:'btn-run', label:'运行撮合',
    ico:'<path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5z"/>' },
  region:{ id:'btn-cta-region', label:'导出区域台账',
    ico:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/>' },
  china:{ id:'btn-cta-china', label:'导出设施清单',
    ico:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/>' },
  supply:{ id:'btn-cta-form', label:'提交供给登记',
    ico:'<path d="M4 12l5 5L20 6"/>' },
  proc:{ id:'btn-cta-form', label:'提交加工能力',
    ico:'<path d="M4 12l5 5L20 6"/>' },
  demand:{ id:'btn-cta-form', label:'提交产品需求',
    ico:'<path d="M4 12l5 5L20 6"/>' }
};

/* 侧栏 / 移动端导航的唯一定义源 */
const NAV = [
  { group:'工作台' },
  { page:'overview', href:'index.html',  label:'平台总览', short:'总览',
    ico:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>' },
  { page:'match', href:'match.html', label:'智能撮合', short:'撮合',
    ico:'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/><path d="M7 12h10"/><circle cx="12" cy="12" r="1.6"/>' },
  { page:'region', href:'region.html', label:'区域联动', short:'联动',
    ico:'<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.4v3.2"/><path d="M10.3 11.7 6.4 16.7"/><path d="M13.7 11.7l3.9 5"/>' },
  { group:'地图模块' },
  { page:'china', href:'china.html', label:'全国地图', short:'全国',
    ico:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>' },
  { group:'三方登记' },
  { page:'supply', href:'supply.html', label:'供给方 · 废物', short:'供给',
    ico:'<path d="M3 9l9-5 9 5-9 5-9-5z"/><path d="M3 9v6l9 5 9-5V9"/>' },
  { page:'proc', href:'proc.html', label:'加工厂 · 能力', short:'加工',
    ico:'<path d="M3 20h18"/><path d="M5 20V9l4 2V9l4 2V8l4 2v10"/><path d="M9 20v-4h6v4"/>' },
  { page:'demand', href:'demand.html', label:'需求方 · 产品', short:'需求',
    ico:'<path d="M6 2h9l4 4v16H6z"/><path d="M15 2v4h4"/><path d="M9 12h7"/><path d="M9 16h5"/>' }
];

/* 注入公共外壳：侧栏 + 顶栏 + 移动端导航（7 个页面共用同一份定义） */
function buildShell(){
  const meta = PAGE_META[PAGE] || PAGE_META.overview;
  const action = PAGE_ACTION[PAGE] || null;

  const aside = $('#sidebar');
  if (aside){
    aside.innerHTML = `
      <a class="brand" href="index.html">
        <div class="brand-mark">
          <!-- 循链单色标：与 favicon 同源，见 assets/brand/looplink-mark-mono.svg -->
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.531" stroke-linecap="round">
            <circle cx="8.25" cy="12" r="4.5"/>
            <circle cx="15.75" cy="12" r="4.5"/>
          </svg>
        </div>
        <div>
          <div class="brand-name">循链 LoopLink</div>
          <div class="brand-sub">Waste Matching</div>
        </div>
      </a>
      ${NAV.map(n => n.group
        ? `<div class="nav-label">${n.group}</div>`
        : `<a class="nav-item${n.page===PAGE?' active':''}" href="${n.href}"${n.page===PAGE?' aria-current="page"':''}>
             <svg viewBox="0 0 24 24">${n.ico}</svg>
             <span>${n.label}</span>
             ${n.badge?`<span class="nav-badge" id="${n.badge}">0</span>`:''}
           </a>`).join('')}
      <div class="side-foot">
        <div><span class="dot-live"></span>演示数据 · 本地浏览器存储</div>
        <div style="margin-top:4px" id="side-coverage">数据覆盖 12 省 · 33 市（三端并集）</div>
        <div style="margin-top:4px">演示系统 · 地图数据标注来源</div>
        <button type="button" class="side-link" id="btn-audit">操作记录</button>
      </div>`;
  }

  const top = $('#topbar');
  if (top){
    top.innerHTML = `
      <div>
        <h1 id="page-title">${meta[0]}<span class="demo-chip">演示数据</span></h1>
        <div class="crumb" id="page-crumb">${meta[1]}</div>
      </div>
      <div class="top-actions">
        <button class="btn btn-ghost btn-sm" id="btn-reset">重置演示数据</button>
        ${action ? `<button class="btn btn-primary" id="${action.id}">
          <svg viewBox="0 0 24 24">${action.ico}</svg>${action.label}
        </button>` : ''}
      </div>`;
  }

  const mnav = $('#mnav');
  if (mnav){
    mnav.innerHTML = NAV.filter(n=>n.page)
      .map(n=>`<a class="mnav-b${n.page===PAGE?' on':''}" href="${n.href}"${n.page===PAGE?' aria-current="page"':''}>${n.short}</a>`)
      .join('');
  }

  /* 提示条插槽：放在正文上方、Topbar 下方，跨 7 个页面共用 */
  const content = $('.main > .content');
  if (content && content.parentNode && !$('#app-notice')){
    const notice = document.createElement('div');
    notice.id = 'app-notice';
    notice.className = 'app-notice';
    notice.setAttribute('role', 'status');
    notice.hidden = true;
    content.parentNode.insertBefore(notice, content);
  }

  if (!document.getElementById('app-drawer')){
    const mask = document.createElement('div');
    mask.id = 'drawer-mask'; mask.className = 'drawer-mask'; mask.hidden = true;
    const drawer = document.createElement('aside');
    drawer.id = 'app-drawer'; drawer.className = 'app-drawer'; drawer.hidden = true;
    drawer.setAttribute('aria-hidden','true');
    drawer.innerHTML = `
      <div class="drawer-head">
        <div><div class="drawer-eyebrow" id="drawer-eyebrow">DETAIL</div><h2 id="drawer-title">详情</h2></div>
        <button type="button" class="drawer-close" id="drawer-close" aria-label="关闭">×</button>
      </div>
      <div class="drawer-body" id="drawer-body"></div>`;
    document.body.appendChild(mask);
    document.body.appendChild(drawer);
  }

  document.title = '循链 LoopLink · ' + meta[0];
}

/* ---------- localStorage 持久化 ---------- */
let storageBroken = false;

/* 把外部数据（localStorage 可能被手改 / 旧版本残留 / 写到一半）收敛成可渲染结构。
   坏记录直接剔除，而不是让 computeMatches 或渲染层在运行时抛错、把整个页面打空。 */
function sanitizeState(raw){
  const txt = v => String(v == null ? '' : v).trim();
  const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
  const seen = new Set();
  let dropped = 0, autoId = 0, maxSeq = 1000;

  const list = (v) => {
    if (Array.isArray(v)) return v;
    if (v != null) dropped++;
    return [];
  };
  const itemId = (v, prefix) => {
    let id = txt(v);
    if (!/^[A-Za-z0-9_-]{1,32}$/.test(id) || seen.has(id)) {
      do { id = prefix + 'R' + (++autoId); } while (seen.has(id));
    }
    seen.add(id);
    const m = id.match(/(\d+)$/);
    if (m) maxSeq = Math.max(maxSeq, +m[1]);
    return id;
  };
  const statusOf = v => ['draft','pending','published','archived'].includes(v) ? v : 'published';
  const sourceOf = v => v === 'user' ? 'user' : 'demo';

  const supplies = [];
  list(raw.supplies).forEach(s => {
    if (!s || typeof s !== 'object'){ dropped++; return; }
    const company = txt(s.company), type = txt(s.type), province = txt(s.province), city = txt(s.city);
    const qty = num(s.qty, NaN);
    if (!company || !WASTE[type] || !PROVINCE_REGION[province] || !city || !(qty > 0)){ dropped++; return; }
    supplies.push({ id:itemId(s.id, 'S'), company, type, province, city, qty,
      price: Math.max(0, num(s.price, 0)),
      status: statusOf(s.status), source: sourceOf(s.source) });
  });

  const processors = [];
  list(raw.processors).forEach(p => {
    if (!p || typeof p !== 'object'){ dropped++; return; }
    const name = txt(p.name), province = txt(p.province), city = txt(p.city);
    const cap = num(p.cap, NaN);
    if (!name || !PROVINCE_REGION[province] || !city || !(cap > 0)){ dropped++; return; }
    const accepts = [...new Set(list(p.accepts).map(txt).filter(t => WASTE[t]))];
    const outputs = list(p.outputs).map(o => o && {
      type: txt(o.type), ratio: Math.min(1, Math.max(0, num(o.ratio, 0)))
    }).filter(o => o && o.type && o.ratio > 0);
    processors.push({
      id:itemId(p.id, 'P'), name, province, city,
      rating: Math.min(5, Math.max(0, num(p.rating, 4.5))),
      accepts, cap, load: Math.min(Math.max(0, num(p.load, 0)), cap), outputs,
      wasteType: (p.wasteType === '综合型' || accepts.length > 1) ? '综合型' : '',
      status: statusOf(p.status), source: sourceOf(p.source)
    });
  });

  const demands = [];
  list(raw.demands).forEach(d => {
    if (!d || typeof d !== 'object'){ dropped++; return; }
    const company = txt(d.company), type = txt(d.type), province = txt(d.province), city = txt(d.city);
    const qty = num(d.qty, NaN);
    if (!company || !type || !PROVINCE_REGION[province] || !city || !(qty > 0)){ dropped++; return; }
    demands.push({ id:itemId(d.id, 'D'), company, type, province, city, qty,
      price: Math.max(0, num(d.price, 0)),
      status: statusOf(d.status), source: sourceOf(d.source) });
  });

  return { supplies, processors, demands, dropped, maxSeq,
    runInfo: raw.runInfo && typeof raw.runInfo === 'object' ? raw.runInfo : null,
    runHistory: list(raw.runHistory).slice(0,20),
    audit: list(raw.audit).slice(0,80),
    lastDeleted: raw.lastDeleted && typeof raw.lastDeleted === 'object' ? raw.lastDeleted : null
  };
}

function saveState(){
  try{
    localStorage.setItem(LS_KEY, JSON.stringify({
      supplies: state.supplies, processors: state.processors, demands: state.demands, seq,
      runInfo: state.runInfo, runHistory: state.runHistory, audit: state.audit, lastDeleted: state.lastDeleted
    }));
    storageBroken = false;
    return true;
  }catch(e){
    storageBroken = true;   // 隐私模式 / 配额满：静默降级为页内内存态
    return false;
  }
}

/* 返回 { loaded, dropped, corrupted }，绝不抛错。 */
function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return { loaded:false };
    const o = JSON.parse(raw);
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('状态不是对象');
    const clean = sanitizeState(o);
    const hadRecords = ['supplies','processors','demands']
      .some(k => Array.isArray(o[k]) && o[k].length > 0);
    state.supplies   = clean.supplies;
    state.processors = clean.processors;
    state.demands    = clean.demands;
    state.runInfo = clean.runInfo || null;
    state.runHistory = clean.runHistory || [];
    state.audit = clean.audit || [];
    state.lastDeleted = clean.lastDeleted || null;
    state.lastRun = state.runInfo && state.runInfo.at ? new Date(state.runInfo.at) : null;
    seq = Math.max(1000, clean.maxSeq);
    const anyKept = clean.supplies.length || clean.processors.length || clean.demands.length;
    /* 只有「部分记录被修复」时才写回；全部记录都不可用时保留原始数据，
       等用户在提示条里确认后再重置，避免悄悄丢掉还能人工抢救的数据。 */
    if (clean.dropped && anyKept) saveState();
    return {
      loaded: true,
      dropped: clean.dropped,
      corrupted: hadRecords &&
        !clean.supplies.length && !clean.processors.length && !clean.demands.length
    };
  }catch(e){
    console.warn('[LoopLink] 本地数据读取失败：', e);
    return { loaded:false, corrupted:true };
  }
}
function seedState(){
  state.supplies   = clone(SEED.supplies);
  state.processors = clone(SEED.processors);
  state.demands    = clone(SEED.demands);
  [state.supplies, state.processors, state.demands].forEach(arr=>arr.forEach(r=>{
    r.status = 'published'; r.source = 'demo';
  }));
  state.runInfo = null; state.runHistory = []; state.audit = []; state.lastDeleted = null; state.editing = null;
  seq = 1000;
}

/* 侧栏底部数据覆盖提示；导航角标只保留待办/告警语义，本演示暂无此类数据 */
function updateBadges(){
  const cov = document.getElementById('side-coverage');
  if (cov && state.stats) cov.textContent = `数据覆盖 ${state.stats.provinceCount || 0} 省 · ${state.stats.cityCount || 0} 市（三端并集）`;
}

/* 渲染全部视图（各 render 内部自带「本页无该容器则跳过」守卫）。
   每个区块独立 try/catch：某个面板因为脏数据渲染失败时，
   其余面板和导航仍然可用，不会出现整页空白。 */
function renderAll(){
  updateBadges();
  const jobs = [
    ['平台总览', renderOverview],
    ['供给方',   renderSupplyView],
    ['加工厂',   renderProcView],
    ['需求方',   renderDemandView],
    ['智能撮合', renderMatchView],
    ['区域联动', renderRegionView]
  ];
  if (typeof renderChinaMapView === 'function') jobs.push(['全国地图', renderChinaMapView]);
  const failed = [];
  jobs.forEach(([name, fn]) => {
    try{ fn(); }
    catch(err){
      failed.push(name);
      console.error(`[LoopLink] 「${name}」区块渲染失败：`, err);
    }
  });
  if (failed.length){
    showNotice(`「${failed.join('、')}」区块渲染失败，其他区块仍可正常使用。可尝试重置演示数据。`,
      { action:'重置演示数据', onAction: resetToSeed });
  }
  return failed;
}

/* =========================================================
   2. 工具
   ========================================================= */
const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 数字格式化：NaN / Infinity 一律显示「—」，避免脏数据把 NaN 渲染到界面上 */
const fmt = (n,d=0) => {
  const x = Number(n);
  return Number.isFinite(x) ? x.toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d}) : '—';
};
const pct = n => {
  const x = Number(n);
  return Number.isFinite(x) ? (x*100).toFixed(0)+'%' : '—';
};
const setText = (sel, v) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el) el.textContent = v; };
const toNum = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };

function toast(msg, isErr){
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'show' + (isErr ? ' err' : '');
  clearTimeout(t._t);
  t._t = setTimeout(()=>{ t.className=''; }, 2400);
}

/* 顶部提示条：用于「数据被修复 / 回退」这类需要让用户知道、但不该中断操作的情况 */
function showNotice(msg, opts){
  const el = $('#app-notice');
  if (!el) return;
  const o = opts || {};
  el.hidden = false;
  el.innerHTML = `<span class="an-dot" aria-hidden="true"></span>
    <div class="an-text">${esc(msg)}</div>
    ${o.action ? `<button type="button" class="an-btn" id="notice-action">${esc(o.action)}</button>` : ''}
    <button type="button" class="an-close" id="notice-close" aria-label="关闭提示">×</button>`;
  const close = ()=>{ el.hidden = true; el.innerHTML = ''; };
  const closeBtn = $('#notice-close');
  if (closeBtn) closeBtn.addEventListener('click', close);
  const actionBtn = $('#notice-action');
  if (actionBtn && o.onAction) actionBtn.addEventListener('click', ()=>{
    try{ o.onAction(); }
    catch(err){ console.error('[LoopLink] 提示条操作失败', err); toast('操作失败，请刷新页面重试', 'err'); }
    close();
  });
}

function closeDrawer(){
  const mask = $('#drawer-mask'), drawer = $('#app-drawer');
  if (mask) mask.hidden = true;
  if (drawer){ drawer.hidden = true; drawer.setAttribute('aria-hidden','true'); }
  document.body.classList.remove('drawer-open');
}
function openDrawer(title, html, eyebrow){
  const mask = $('#drawer-mask'), drawer = $('#app-drawer');
  if (!mask || !drawer) return;
  setText('#drawer-title', title || '详情');
  setText('#drawer-eyebrow', eyebrow || 'DETAIL');
  const body = $('#drawer-body'); if (body) body.innerHTML = html || '';
  mask.hidden = false; drawer.hidden = false;
  drawer.setAttribute('aria-hidden','false');
  document.body.classList.add('drawer-open');
}

function openAudit(){
  const rows = (state.audit || []).slice(0, 40);
  const html = rows.length ? `
    <div class="drawer-note">记录保存在本地浏览器；演示阶段的操作人统一记为“本地演示用户”。</div>
    <div class="audit-list">
      ${rows.map(a=>`<div class="audit-item">
        <div class="audit-top"><b>${esc(a.action)}</b><span>${new Date(a.at).toLocaleString('zh-CN',{hour12:false})}</span></div>
        <div class="audit-detail">${esc(a.detail || '')}</div>
        <div class="audit-meta">${esc(a.actor || '')}${a.before||a.after?` · ${esc(a.before||'—')} → ${esc(a.after||'—')}`:''}</div>
      </div>`).join('')}
    </div>` : `<div class="empty" style="padding:30px 0">暂无操作记录</div>`;
  openDrawer('操作记录', html, 'AUDIT · 本地日志');
}

function openExplain(supplyId){
  const m = state.matches.find(x=>x.supply.id===supplyId);
  if (!m){ toast('未找到该条撮合结果','err'); return; }
  const s = m.supply;
  const legRows = m.legs.map(l => {
    const p = l.processor, parts = l.scoreParts || {};
    const labels = [
      ['品类匹配', parts.category||0, 35],
      ['产能满足', parts.capacity||0, 14],
      ['需求覆盖', parts.demand||0, 25],
      ['物流经济', parts.logistics||0, 18],
      ['处理厂评级', parts.rating||0, 8]
    ];
    return `<div class="explain-leg">
      <div class="explain-leg-head"><b>${esc(p.name)}</b><span class="num">${l.score} 分</span></div>
      <div class="explain-sub">${esc(p.province)}·${esc(p.city)} · 承接 ${fmt(l.take)} 吨 · 距离 ${l.km} km</div>
      ${labels.map(([name,val,max])=>`<div class="score-row">
        <span>${name}</span>
        <i><b style="width:${Math.min(100,val/max*100)}%"></b></i>
        <em class="num">${val.toFixed(1)} / ${max}</em>
      </div>`).join('')}
    </div>`;
  }).join('');

  const alts = published(state.processors)
    .filter(p=>p.accepts.includes(s.type))
    .map(p=>{
      const take = Math.min(m.matchedQty || s.qty, Math.max(1, p.cap-p.load));
      const sb = scoreBreakdown(s, {ref:p, free:Math.max(0,p.cap-p.load)}, null, null, take, s.qty, 1);
      return {p, sb, free:Math.max(0,p.cap-p.load)};
    })
    .sort((a,b)=>b.sb.score-a.sb.score)
    .slice(0,3);

  const altRows = alts.map((a,i)=>`<div class="alt-row">
    <span class="alt-rank">${i+1}</span>
    <span class="alt-name">${esc(a.p.name)}<small>${esc(a.p.province)}·${esc(a.p.city)} · 余 ${fmt(a.free)} 吨</small></span>
    <span class="num alt-score">${a.sb.score}</span>
  </div>`).join('');

  const html = `
    <div class="drawer-note">评分 = 品类 35 + 产能 14 + 需求覆盖 25 + 物流 18 + 评级 8，按满分折算为 0–100。</div>
    <div class="explain-supply"><b>${esc(s.company)}</b><span>${esc(s.type)} · ${fmt(s.qty)} 吨/月 · ${esc(s.province)}·${esc(s.city)}</span></div>
    ${legRows}
    <div class="drawer-section-title">同品类处理厂 TOP3（按当前评分模型）</div>
    <div class="alt-list">${altRows || '<div class="empty">暂无备选</div>'}</div>
    <div class="drawer-note">备选分数为“假设该厂可承接”的模型分，未重新求解全局产能分配；正式版应重新运行撮合后比较。</div>
    <div class="drawer-note">运行版本：${state.runInfo ? esc(state.runInfo.id) : '—'} · ${state.runInfo ? new Date(state.runInfo.at).toLocaleString('zh-CN',{hour12:false}) : ''}</div>`;
  openDrawer('为什么这样分配', html, 'EXPLAIN · 五维评分');
}

function openRunLog(){
  const rows = state.runHistory || [];
  const html = rows.length ? `
    <div class="drawer-note">运行记录持久化在本地浏览器；刷新页面不会重置为当前时间。</div>
    <div class="audit-list">${rows.map(r=>`<div class="audit-item">
      <div class="audit-top"><b>${esc(r.id)}</b><span>${new Date(r.at).toLocaleString('zh-CN',{hour12:false})}</span></div>
      <div class="audit-detail">${esc(r.summary||'')}</div>
      <div class="audit-meta">${esc(r.actor||'')} · 数据版本 ${esc(r.dataVersion||'')}</div>
    </div>`).join('')}</div>` : `<div class="empty" style="padding:30px 0">暂无运行记录，点击「运行撮合」生成。</div>`;
  openDrawer('运行记录', html, 'RUN LOG · 撮合追踪');
}

function recordStateBadge(r){
  const map = {draft:['草稿','tag-soft'],pending:['待发布','tag-amber'],published:['已发布','tag-green'],archived:['已归档','tag-soft']};
  const a = map[r.status] || map.published;
  const src = r.source === 'user' ? '本地登记' : '演示种子';
  return `<span class="tag ${a[1]}">${a[0]}</span><span class="tag tag-soft">${src}</span>`;
}
function recordActions(kind, r){
  const edit = {supply:'editSupply',proc:'editProc',demand:'editDemand'}[kind];
  const id = r.id;
  const main = (r.status === 'published')
    ? `<button type="button" class="row-link" onclick="archiveRecord('${kind}','${id}')">归档</button>`
    : `<button type="button" class="row-link" onclick="publishRecord('${kind}','${id}')">发布</button>`;
  return `<span class="row-actions"><button type="button" class="row-link" onclick="${edit}('${id}')">编辑</button>${main}<button type="button" class="row-link danger" onclick="deleteRecord('${kind}','${id}')">删除</button></span>`;
}

const FILTER_KEY = 'looplink.filters.v1';
function readFilterState(){
  if (PAGE !== 'match') return;
  let saved = {};
  try{ saved = JSON.parse(localStorage.getItem(FILTER_KEY) || '{}') || {}; }catch(e){}
  const p = new URLSearchParams(location.search);
  const th = p.has('threshold') ? Number(p.get('threshold')) : Number(saved.threshold);
  if (Number.isFinite(th)) state.threshold = Math.max(0, Math.min(95, th));
  const cross = p.get('cross') || saved.cross;
  if (['all','cross','same'].includes(cross)) state.crossFilter = cross;
}
function persistFilterState(){
  if (PAGE !== 'match') return;
  try{ localStorage.setItem(FILTER_KEY, JSON.stringify({threshold:state.threshold, cross:state.crossFilter})); }catch(e){}
  const u = new URL(location.href);
  if (state.threshold > 0) u.searchParams.set('threshold', String(state.threshold)); else u.searchParams.delete('threshold');
  if (state.crossFilter !== 'all') u.searchParams.set('cross', state.crossFilter); else u.searchParams.delete('cross');
  history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
}
function applyFilterUI(){
  if (PAGE !== 'match') return;
  const r = $('#score-range');
  if (r) r.value = String(state.threshold);
  setText('#score-val', state.threshold);
  $$('#seg-cross button').forEach(b=>b.classList.toggle('on', b.dataset.f===state.crossFilter));
}

/* ---------- 地理与物流成本模型 ---------- */
const FREIGHT_PER_TKM = 0.35;   // 公路大宗散货运费 元/吨·公里
const HANDLING_FEE    = 20;     // 装卸短驳 元/吨
const ROAD_FACTOR     = 1.25;   // 公路绕行系数（直线距离 → 实际里程）

function haversine(p, q){
  const R = 6371, toRad = d => d * Math.PI / 180;
  const dLat = toRad(q[0] - p[0]), dLng = toRad(q[1] - p[1]);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(p[0])) * Math.cos(toRad(q[0])) * Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/* 两地公路运输里程（km）：同城按 25km 计，其余按直线距离 × 绕行系数 */
function distKm(a, b){
  if (!a || !b) return 600;
  const p = CITY[a.city], q = CITY[b.city];
  if (!p || !q) return 600;
  if (a.city === b.city) return 25;
  return Math.max(30, Math.round(haversine(p, q) * ROAD_FACTOR));
}

/* 单位运费（元/吨） */
const freightPerTon = km => Math.round(km * FREIGHT_PER_TKM + HANDLING_FEE);
const sameProvince  = (a, b) => !!a && !!b && a.province === b.province;
/* 到厂净价：需求方报价扣除配送运费后，加工厂实际到手 */
const netPrice = (demand, proc) => (demand.price || 0) - freightPerTon(distKm(proc, demand));

/* =========================================================
   3. 撮合引擎
   -------------------------------------------------
   核心：对每条「废物」在全国范围内寻找加工厂
        → 把废物按收率拆成再生品 → 分配给需求方
        → 按「品类 / 产能 / 需求吸收 / 物流 / 评级」五维打分
   ========================================================= */
const isPublished = r => !r.status || r.status === 'published';
const published = arr => arr.filter(isPublished);

function computeMatches(){
  const procState = published(state.processors).map(p => ({
    ref:p, free: Math.max(0, p.cap - p.load), free0: Math.max(0, p.cap - p.load)
  }));
  const demState = published(state.demands).map(d => ({ ref:d, need: d.qty, need0: d.qty }));
  const results = [];
  const usedProc = {};   // 工厂累计吃进量
  const usedDem  = {};   // 需求方累计获得量

  published(state.supplies).forEach(s => {
    let left = s.qty;
    const legs = [];

    const cands = procState
      .filter(p => p.free > 0 && p.ref.accepts.includes(s.type))
      .map(p => ({ st:p, pre: scoreLeg(s, p, null, demState) }))
      .sort((a,b) => b.pre - a.pre || b.st.free - a.st.free);

    cands.forEach(({st}) => {
      if (left <= 0) return;
      const p = st.ref;
      const take = Math.min(left, st.free);
      if (take <= 0) return;

      // 产出物
      const outputs = p.outputs
        .filter(o => o.ratio > 0)
        .map(o => ({ type:o.type, qty: take * o.ratio, ratio:o.ratio }));

      // 分配产出物给需求方
      const allocs = [];
      let outTotal = outputs.reduce((a,b)=>a+b.qty, 0);
      let outMatched = 0;
      outputs.forEach(o => {
        let q = o.qty;
        // 需求方按「到厂净价」排序：报价高但远在天边的，未必比就近的划算
        const ds = demState
          .filter(d => d.need > 1e-6 && d.ref.type === o.type)
          .sort((a,b) => netPrice(b.ref, p) - netPrice(a.ref, p));
        ds.forEach(d => {
          if (q <= 1e-6) return;
          const use = Math.min(q, d.need);
          d.need -= use; q -= use;
          outMatched += use;
          usedDem[d.ref.id] = (usedDem[d.ref.id]||0) + use;
          // 再生品从加工厂配送到需求方的第二段运输
          const km2 = distKm(p, d.ref);
          const uf2 = freightPerTon(km2);
          allocs.push({ demand:d.ref, product:o.type, qty:use, price:d.ref.price,
                        km2, cross2: !sameProvince(p, d.ref), unitFreight2: uf2, freight2: uf2 * use });
        });
        if (q > 1e-6) allocs.push({ demand:null, product:o.type, qty:q, price:null,
                                    km2:0, cross2:false, unitFreight2:0, freight2:0 });
      });

      const coverage = outTotal > 0 ? outMatched / outTotal : 0;
      const sb = scoreBreakdown(s, { ref:p, free:take, free0:st.free0 }, allocs, null, take, left, coverage);
      const score = sb.score;

      // 第一段：废物从供给方收运到加工厂
      const km = distKm(s, p);
      const unitF1 = freightPerTon(km);
      const freight1 = unitF1 * take;
      // 第二段：再生品从加工厂配送到需求方
      const a2 = allocs.filter(a=>a.demand);
      const qty2 = a2.reduce((a,x)=>a+x.qty, 0);
      const freight2 = a2.reduce((a,x)=>a+x.freight2, 0);
      const km2 = qty2 > 0 ? a2.reduce((a,x)=>a+x.km2*x.qty, 0) / qty2 : 0;
      const cross2Qty = a2.filter(x=>x.cross2).reduce((a,x)=>a+x.qty, 0);

      legs.push({
        processor:p, take, outputs, allocs, coverage, score,
        scoreParts: sb.parts, scoreFactors: sb.factors,
        value: allocs.filter(a=>a.demand).reduce((a,b)=>a+b.qty*b.price, 0),
        km, cross: !sameProvince(s, p), unitFreight: unitF1, freight1,
        km2, unitFreight2: qty2 > 0 ? freight2/qty2 : 0, freight2, cross2Qty,
        freight: freight1 + freight2
      });

      st.free -= take;
      left -= take;
      usedProc[p.id] = (usedProc[p.id]||0) + take;
    });

    // 汇总
    const matchedQty = s.qty - left;
    const totalOut = legs.reduce((a,l)=>a+l.outputs.reduce((x,y)=>x+y.qty,0), 0);
    const totalOutMatched = legs.reduce((a,l)=>a+l.allocs.filter(x=>x.demand).reduce((x,y)=>x+y.qty,0), 0);
    const avgScore = legs.length
      ? legs.reduce((a,l)=>a + l.score*l.take, 0) / Math.max(matchedQty,1) : 0;

    results.push({
      supply:s, legs, left, matchedQty, totalOut, totalOutMatched,
      score: Math.round(avgScore),
      status: left <= 1e-6 ? 'closed' : (matchedQty > 0 ? 'partial' : 'failed'),
      co2: matchedQty * (WASTE[s.type]?.co2 || 1),
      crossQty: legs.filter(l=>l.cross).reduce((a,l)=>a+l.take, 0),
      cross2Qty: legs.reduce((a,l)=>a+l.cross2Qty, 0),
      freight1Sum: legs.reduce((a,l)=>a+l.freight1, 0),
      freight2Sum: legs.reduce((a,l)=>a+l.freight2, 0),
      freightSum: legs.reduce((a,l)=>a+l.freight, 0),
      avgKm: matchedQty > 0 ? legs.reduce((a,l)=>a+l.km*l.take,0)/matchedQty : 0,
      avgKm2: legs.reduce((a,l)=>a+l.km2*l.take,0)/Math.max(matchedQty,1)
    });
  });

  // 未满足的需求
  const unmet = demState.filter(d => d.need > 1e-6).map(d => ({ ref:d.ref, need:d.need }));

  // 全国联动统计
  const flows = {};
  let crossQty = 0, sameQty = 0, freightTotal = 0, freight1Total = 0, freight2Total = 0;
  let kmWeighted = 0, km2Weighted = 0, crossLegs = 0, totalLegs = 0, matched = 0, cross2Qty = 0;
  results.forEach(m => m.legs.forEach(l => {
    const k = m.supply.province + '|' + l.processor.province;
    if (!flows[k]) flows[k] = { from:m.supply.province, to:l.processor.province, qty:0, km:l.km, cross:l.cross };
    flows[k].qty += l.take;
    if (l.cross) crossQty += l.take; else sameQty += l.take;
    freightTotal += l.freight;
    freight1Total += l.freight1;
    freight2Total += l.freight2;
    kmWeighted  += l.km * l.take;
    km2Weighted += l.km2 * l.take;
    matched     += l.take;
    cross2Qty   += l.cross2Qty;
    totalLegs++; if (l.cross) crossLegs++;
  }));
  const provinceSet = new Set(published(state.supplies).map(s=>s.province)
    .concat(published(state.processors).map(p=>p.province), published(state.demands).map(d=>d.province)));
  const citySet = new Set(published(state.supplies).map(s=>s.city)
    .concat(published(state.processors).map(p=>p.city), published(state.demands).map(d=>d.city)));

  state.matches = results;
  state.unmet = unmet;
  state.usedProc = usedProc;
  state.usedDem = usedDem;
  state.flows = Object.values(flows).sort((a,b)=>b.qty-a.qty);
  state.stats = {
    crossQty, sameQty, freightTotal, freight1Total, freight2Total,
    avgKm:  matched > 0 ? kmWeighted / matched : 0,
    avgKm2: matched > 0 ? km2Weighted / matched : 0,
    crossLegs, totalLegs, matched, cross2Qty,
    provinceCount: provinceSet.size, cityCount: citySet.size,
    crossRate: matched > 0 ? crossQty / matched : 0
  };
}

/* 打分：品类 35 / 产能满足 14 / 产出需求覆盖 25 / 物流经济性 18 / 评级 8
   物流权重刻意给高：全国撮合时「就近消纳」应该优先于「找大厂」，
   否则南昌的废纸会被 1100km 外的山东大厂抢走，运费吃掉全部收益。 */
function scoreBreakdown(s, p, allocs, demState, take, left, coverage){
  const W = 35 + 14 + 25 + 18 + 8;
  const free = p.free != null ? p.free : Math.max(0, p.ref.cap - p.ref.load);
  const capFit  = Math.min(1, free / Math.max(left != null ? left : s.qty, 1));
  const cov     = coverage != null ? coverage : 0.4;
  const km      = distKm(s, p.ref);
  const logi    = 1 / (1 + km / 400);   // 0km→1.00 / 200km→0.67 / 400km→0.50 / 1200km→0.25
  const rating  = (p.ref.rating || 4) / 5;
  const parts = {
    category: 35,
    capacity: 14 * capFit,
    demand: 25 * cov,
    logistics: 18 * logi,
    rating: 8 * rating
  };
  const raw = Object.values(parts).reduce((a,b)=>a+b,0);
  return {
    score: Math.round(raw / W * 100),
    parts,
    max: {category:35, capacity:14, demand:25, logistics:18, rating:8},
    factors: {capFit, coverage:cov, km, logi, rating}
  };
}
function scoreLeg(s, p, allocs, demState, take, left, coverage){
  return scoreBreakdown(s, p, allocs, demState, take, left, coverage).score;
}

/* =========================================================
   4. 渲染 · 总览
   ========================================================= */
/* 省份维度汇总：产出 / 产能 / 需求 / 跨省调出调入 */
function provinceStats(){
  const set = new Set([
    ...published(state.supplies).map(s=>s.province),
    ...published(state.processors).map(p=>p.province),
    ...published(state.demands).map(d=>d.province)
  ]);
  const out = {}, inb = {};
  (state.matches||[]).forEach(m => m.legs.forEach(l => {
    if (!l.cross) return;
    out[m.supply.province] = (out[m.supply.province]||0) + l.take;
    inb[l.processor.province] = (inb[l.processor.province]||0) + l.take;
  }));
  return Array.from(set).map(pv => ({
    province: pv,
    region: regionOf(pv),
    supply:  published(state.supplies).filter(s=>s.province===pv).reduce((a,s)=>a+s.qty,0),
    cap:     published(state.processors).filter(p=>p.province===pv).reduce((a,p)=>a+p.cap,0),
    freeCap: published(state.processors).filter(p=>p.province===pv).reduce((a,p)=>a+Math.max(0,p.cap-p.load),0),
    demand:  published(state.demands).filter(d=>d.province===pv).reduce((a,d)=>a+d.qty,0),
    out: out[pv]||0,
    in:  inb[pv]||0
  })).sort((a,b) => (b.supply-b.freeCap) - (a.supply-a.freeCap));
}

function renderOverview(){
  if (!$('#kpi-grid')) return;          // 非「平台总览」页，跳过
  const st         = state.stats || {};
  const totalSupply= published(state.supplies).reduce((a,s)=>a+s.qty,0);
  const totalDemand= published(state.demands).reduce((a,d)=>a+d.qty,0);
  const matchedQty = state.matches.reduce((a,m)=>a+m.matchedQty,0);
  const co2        = state.matches.reduce((a,m)=>a+m.co2,0);
  const outMatched = state.matches.reduce((a,m)=>a+m.totalOutMatched,0);
  const outTotal   = state.matches.reduce((a,m)=>a+m.totalOut,0);
  const demRate    = totalDemand > 0 ? outMatched/totalDemand : 0;
  const matchRate  = totalSupply > 0 ? matchedQty/totalSupply : 0;

  const crossFlowCount = (state.flows||[]).filter(f=>f.cross).length;
  const kpis = [
    { label:'数据覆盖省份', val: fmt(st.provinceCount||0), unit:'省',
      tip:'供给端、加工端、需求端三张表的省份并集；不是供给方单独覆盖的省份数。',
      foot:`三端并集 · ${st.cityCount||0} 个城市`,
      ico:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3.2 9h17.6 M3.2 15h17.6',
      bg:'var(--blue-soft)', cl:'#3778c9' },
    { label:'撮合消纳量', val: fmt(matchedQty), unit:'吨/月',
      tip:'撮合链路实际分配的废物量；仅表示撮合意向，不代表已签约或已生成转移联单。',
      foot:`<span class="trend-up">${pct(matchRate)}</span> 撮合意向覆盖率 · 废物总量 ${fmt(totalSupply)} 吨`,
      ico:'M4 12l5 5L20 6', bg:'var(--green-soft)', cl:'var(--green-2)' },
    { label:'跨省调运量', val: fmt(st.crossQty||0), unit:'吨/月',
      tip:'撮合后从废物产生省运到处理厂的跨省收运量；按运量计，不是链路条数。',
      foot:`占撮合量 <b>${pct(st.crossRate||0)}</b> · ${st.crossLegs||0} 条企业链路 / ${crossFlowCount} 条省际流向`,
      ico:'M4 8h14l-3.5-3.5 M20 16H6l3.5 3.5',
      bg:'var(--amber-soft)', cl:'var(--amber)' },
    { label:'物流成本', val: `¥${fmt((st.freightTotal||0)/10000,1)}`, unit:'万/月',
      tip:'撮合后收运段与再生品配送段的运费合计；不含处理成本与时间成本。',
      foot:`收运 ${fmt(st.avgKm||0)}km + 配送 ${fmt(st.avgKm2||0)}km · 吨均 ¥${fmt(matchedQty?(st.freightTotal||0)/matchedQty:0)}`,
      ico:'M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M7 16.5C7 12 10 9 16.5 7.5',
      bg:'var(--lime-soft)', cl:'#5d9b1f' }
  ];

  $('#kpi-grid').innerHTML = kpis.map(k=>`
    <div class="card kpi" title="${esc(k.tip)}">
      <div class="kpi-top">
        <div class="kpi-ico" style="background:${k.bg}">
          <svg viewBox="0 0 24 24" style="stroke:${k.cl}">${pathOf(k.ico)}</svg>
        </div>
        <div class="kpi-label">${k.label}<span class="metric-help" aria-label="${esc(k.tip)}">?</span></div>
      </div>
      <div class="kpi-val num">${k.val}${k.unit?`<small>${k.unit}</small>`:''}</div>
      <div class="kpi-foot">${k.foot}</div>
    </div>`).join('');


  renderRegionChart();
  renderCrossFlows();
  renderUtilChart();
  renderGapPanel();
}

function pathOf(d){
  // 简化：把 d 按 "M...空间..." 的写法拆成多条 path
  return d.split(' M').map((seg,i)=>`<path d="${i===0?seg:'M'+seg}"/>`).join('');
}

/* 各省「废物产出 vs 本地加工余量」，缺口即为需要跨省调出的量 */
function renderRegionChart(){
  const rows = provinceStats().filter(r=>r.supply>0 || r.freeCap>0)
    .sort((a,b)=>b.supply-a.supply).slice(0,12);
  if (!rows.length){ $('#chart-region').innerHTML = `<div class="empty" style="padding:24px 0">暂无数据</div>`; return; }
  const max = Math.max(...rows.map(r=>Math.max(r.supply, r.freeCap)), 1);

  $('#chart-region').innerHTML = rows.map(r=>{
    const gap = r.supply - r.freeCap;
    const tag = gap > 1
      ? `<span class="tag tag-red">总量缺口 ${fmt(gap)}</span>`
      : `<span class="tag tag-green">总量余量 ${fmt(-gap)}</span>`;
    return `<div class="bar-row">
      <div class="bar-head">
        <span class="bar-name">${r.province}<span style="font-weight:400;color:var(--muted);margin-left:6px;font-size:11px">${r.region}</span></span>
        <span class="bar-val num">产出 ${fmt(r.supply)} / 余量 ${fmt(r.freeCap)} ${tag}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.max(r.supply/max*100, r.supply>0?1.5:0)}%;background:#8d99ae"></div>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.max(r.freeCap/max*100, r.freeCap>0?1.5:0)}%;background:linear-gradient(90deg,#12a37e,#3ac49b)"></div>
      </div>
    </div>`;
  }).join('') + `
    <div style="margin-top:14px;padding:10px 12px;background:var(--surface-2);border:1px solid var(--line-2);
      border-radius:9px;font-size:11.5px;color:var(--muted);line-height:1.7">
      这是“废物产出 − 本地可用产能”的宏观差值，<b style="color:var(--ink-2)">不是撮合后的跨省调出量</b>；
      即便全省总量平衡，具体品类仍可能不匹配，例如广东废塑料产能不足而废金属有富余。精确到品类的流向见「区域联动」页。
    </div>`;
}

/* 跨省流向：只列真正跨省的链路，省内自消纳由区域联动页承载 */
function renderCrossFlows(){
  if (!$('#flow-panel')) return;
  const all = (state.flows || []).filter(f=>f.cross);
  const st  = state.stats || {};
  $('#flow-sub').innerHTML = all.length
    ? `跨省 ${fmt(st.crossQty||0)} 吨 · 占 ${pct(st.crossRate||0)} · ${all.length} 条省际流向 / ${st.crossLegs||0} 条企业链路`
    : '';

  if (!all.length){
    $('#flow-panel').innerHTML = `<div class="empty" style="padding:26px 0">
      <div class="empty-title">当前无跨省调运</div>
      <div style="font-size:12px">所有废物均在本省消纳</div></div>`;
    return;
  }
  const max = Math.max(...all.map(f=>f.qty), 1);
  $('#flow-panel').innerHTML = all.map(f=>`
    <div style="padding:8px 0;border-bottom:1px dashed var(--line-2)">
      <div style="display:flex;align-items:center;gap:8px;font-size:12.3px">
        <span style="font-weight:650">${f.from}</span>
        <svg viewBox="0 0 24 24" style="width:12px;height:12px;stroke:#c9a45c;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:0 0 12px"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>
        <span style="font-weight:650">${f.to}</span>
        <span class="tag tag-amber" style="margin-left:2px">跨省</span>
        <span class="num" style="margin-left:auto;font-weight:700">${fmt(f.qty)} <small style="font-weight:600;color:var(--muted)">吨</small></span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:5px">
        <div style="flex:1;height:5px;border-radius:4px;background:#f0f5f2;overflow:hidden">
          <div style="width:${Math.max(f.qty/max*100,4)}%;height:100%;border-radius:4px;background:linear-gradient(90deg,#dd8b0b,#f0b95a)"></div>
        </div>
        <span class="num" style="font-size:11px;color:var(--muted);flex:0 0 auto">${fmt(f.km)} km</span>
      </div>
    </div>`).join('') +
    `<div style="margin-top:12px;padding-top:11px;border-top:1px solid var(--line-2);display:flex;justify-content:space-between;font-size:12px">
      <span style="color:var(--muted)">省内就近消纳 <b class="num" style="color:var(--ink-2)">${fmt(st.sameQty||0)}</b> 吨</span>
      <span style="color:var(--muted)">跨省占比 <b class="num" style="color:var(--amber)">${pct(st.crossRate||0)}</b></span>
    </div>`;
}

function renderUtilChart(){
  if (!$('#chart-util')) return;
  const list = published(state.processors).map(p=>{
    const used = state.usedProc[p.id] || 0;
    const base = p.load;
    const rate = p.cap>0 ? Math.min(1,(base+used)/p.cap) : 0;
    return { p, rate, used };
  }).sort((a,b)=>b.rate-a.rate).slice(0,10);

  $('#chart-util').innerHTML = list.map(({p,rate})=>{
    const c = rate>=0.98 ? 'var(--red)' : rate>0.8 ? 'var(--amber)' : 'var(--green-2)';
    return `<div class="util-row">
      <div class="util-name" title="${esc(p.province)}｜${esc(p.name)}"><span style="color:var(--muted);font-size:11px">${esc(p.province)}</span> ${esc(p.name)}</div>
      <div class="util-track"><div class="util-fill" style="width:${Math.max(rate*100,2)}%;background:${c}"></div></div>
      <div class="util-pct num" style="color:${c}">${pct(rate)}</div>
    </div>`;
  }).join('') || `<div class="empty" style="padding:24px 0">暂无加工厂</div>`;

  const capSum = state.processors.reduce((a,p)=>a+p.cap,0);
  const usedSum = state.processors.reduce((a,p)=>a+p.load+(state.usedProc[p.id]||0),0);
  if (state.processors.length){
    $('#chart-util').insertAdjacentHTML('beforeend', `
      <div style="margin-top:14px;padding-top:11px;border-top:1px solid var(--line-2);display:flex;justify-content:space-between;font-size:12px">
        <span style="color:var(--muted)">全国合计产能 <b class="num" style="color:var(--ink-2)">${fmt(capSum)}</b> 吨/月</span>
        <span style="color:var(--muted)">平均利用率 <b class="num" style="color:var(--ink-2)">${capSum?pct(usedSum/capSum):'—'}</b></span>
      </div>`);
  }
}

function renderGapPanel(){
  if (!$('#gap-panel')) return;
  const st = state.matches;
  if (!st.length){
    $('#gap-panel').innerHTML = `<div class="empty">
      <div class="empty-ico"><svg viewBox="0 0 24 24"><path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5z"/></svg></div>
      <div class="empty-title">尚未运行撮合</div>
      <div style="font-size:12px">点击右上角「运行智能撮合」生成链路诊断</div>
    </div>`;
    return;
  }
  const S           = state.stats || {};
  const totalSupply = state.supplies.reduce((a,s)=>a+s.qty,0);
  const totalDemand = state.demands.reduce((a,d)=>a+d.qty,0) || 1;
  const matched     = st.reduce((a,m)=>a+m.matchedQty,0);
  const shortCap    = st.filter(m=>m.status!=='closed').reduce((a,m)=>a+m.left,0);
  const overCap     = st.reduce((a,m)=>a + m.legs.reduce((x,l)=>x + l.allocs.filter(al=>!al.demand).reduce((y,al)=>y+al.qty,0),0), 0);
  const unmetQty    = (state.unmet||[]).reduce((a,u)=>a+u.need,0);
  const co2         = st.reduce((a,m)=>a+m.co2,0);
  const outMatched  = st.reduce((a,m)=>a+m.totalOutMatched,0);

  // 找不到承接方的废物集中在哪些省份
  const failPv = {};
  st.filter(m=>m.status!=='closed').forEach(m=>{
    failPv[m.supply.province] = (failPv[m.supply.province]||0) + m.left;
  });
  const failTop = Object.entries(failPv).sort((a,b)=>b[1]-a[1])[0];

  const items = [
    { label:'废物找不到承接方', val: fmt(shortCap), unit:'吨', level: shortCap>0?'red':'ok',
      note: shortCap>0
        ? `全国均无富余产能承接${failTop?`，集中在 ${failTop[0]}（${fmt(failTop[1])} 吨）`:''}，建议跨区新建处置产能`
        : '全部废物均已被承接' },
    { label:'再生品找不到买家', val: fmt(overCap), unit:'吨', level: overCap>0?'amber':'ok',
      note: overCap>0 ? '产出物在平台上无对应需求，建议开发下游或调整收率' : '产出物全部被需求方吸收' },
    { label:'省际产能错配', val: fmt(S.crossQty||0), unit:'吨', level: S.crossQty>0?'amber':'ok',
      note: (S.crossQty||0)>0
        ? `${S.crossLegs} 条链路需跨省调运，收运段平均 ${fmt(S.avgKm)} km，运费 ¥${fmt(S.freight1Total/10000,1)} 万`
        : '所有废物均在本省消纳' },
    { label:'需求未满足量', val: fmt(unmetQty), unit:'吨', level: unmetQty>0?'amber':'ok',
      note: unmetQty>0 ? `全国再生料供给 ${fmt(unmetQty+outMatched)} 吨，仍缺 ${fmt(unmetQty)} 吨` : '所有需求已被满足' }
  ];

  $('#gap-panel').innerHTML = items.map(it=>`
    <div style="display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px dashed var(--line-2)">
      <div style="width:8px;height:8px;border-radius:50%;margin-top:7px;flex:0 0 8px;background:${
        it.level==='ok'?'var(--green-2)':it.level==='amber'?'var(--amber)':'var(--red)'}"></div>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <span style="font-size:12.8px;font-weight:600;color:var(--ink-2)">${it.label}</span>
          <span class="num" style="font-size:13px;font-weight:700">${it.val}<small style="font-size:11px;color:var(--muted);font-weight:600"> ${it.unit}</small></span>
        </div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:2px">${it.note}</div>
      </div>
    </div>`).join('') +
    `<div style="margin-top:13px;padding:10px 12px;background:var(--green-soft);border-radius:9px;font-size:12px;color:var(--green-deep);line-height:1.7">
      <b>撮合意向覆盖率 ${pct(totalSupply? matched/totalSupply:0)}</b> · 平均匹配度 ${Math.round(st.reduce((a,m)=>a+m.score,0)/st.length)} 分 ·
      需求满足率 ${pct(outMatched/totalDemand)}<br>
      碳减排 ${fmt(co2,0)} tCO₂e · 单月减少填埋 ${fmt(matched)} 吨<br>
      <span style="font-size:11px;opacity:.75">仅表示撮合意向，未签约、未生成转移联单。</span>
    </div>`;
}

/* =========================================================
   5. 渲染 · 供给方
   ========================================================= */
function renderSupplyView(){
  if (!$('#tbody-supply')) return;
  const byType = WASTE_TYPES.map(t=>({
    t, qty: published(state.supplies).filter(s=>s.type===t).reduce((a,s)=>a+s.qty,0)
  })).filter(x=>x.qty>0).sort((a,b)=>b.qty-a.qty);
  const total = byType.reduce((a,b)=>a+b.qty,0) || 1;

  $('#supply-structure').innerHTML = byType.length ? `
    <div style="display:flex;height:12px;border-radius:7px;overflow:hidden;gap:2px;margin-bottom:14px">
      ${byType.map(x=>`<div title="${x.t} ${fmt(x.qty)}吨" style="width:${x.qty/total*100}%;background:${WASTE[x.t].color};min-width:3px"></div>`).join('')}
    </div>
    ${byType.map(x=>`
      <div style="display:flex;align-items:center;gap:9px;padding:6px 0;font-size:12.3px">
        <span style="width:8px;height:8px;border-radius:2px;background:${WASTE[x.t].color};flex:0 0 8px"></span>
        <span style="flex:1;color:var(--ink-2);font-weight:550">${x.t}</span>
        <span class="num" style="color:var(--muted)">${fmt(x.qty)} 吨</span>
        <span class="num" style="font-weight:700;width:38px;text-align:right">${pct(x.qty/total)}</span>
      </div>`).join('')}
    <div style="margin-top:12px;padding-top:11px;border-top:1px solid var(--line-2);display:flex;justify-content:space-between;font-size:12px">
      <span style="color:var(--muted)">合计</span>
      <span class="num" style="font-weight:700">${fmt(total)} 吨/月</span>
    </div>` : `<div class="empty" style="padding:24px 0">暂无登记</div>`;

  setText('#supply-count', `${state.supplies.length} 条记录`);

  $('#tbody-supply').innerHTML = state.supplies.map(s=>{
    const cp    = published(state.processors).filter(p=>p.accepts.includes(s.type));
    const local = cp.filter(p=>p.province===s.province);
    const capFree    = cp.reduce((a,p)=>a+Math.max(0,p.cap-p.load),0);
    const localFree  = local.reduce((a,p)=>a+Math.max(0,p.cap-p.load),0);
    const m = state.matches.find(x=>x.supply.id===s.id);

    // 承接方标签：本省余量够 → 绿；本省不够但全国够 → 橙（需跨省）；全国都不够 → 红
    let capTag;
    if (s.status === 'archived') capTag = `<span class="tag tag-soft">已归档，不参与撮合</span>`;
    else if (s.status === 'pending' || s.status === 'draft') capTag = `<span class="tag tag-amber">待发布，不参与撮合</span>`;
    else if (!cp.length)            capTag = `<span class="tag tag-red">全国无承接方</span>`;
    else if (localFree >= s.qty) capTag = `<span class="tag tag-green">本省可消纳 · ${local.length}家</span>`;
    else if (capFree >= s.qty)   capTag = `<span class="tag tag-amber">需跨省 · 全国${cp.length}家</span>`;
    else                         capTag = `<span class="tag tag-red">产能不足 · 余量仅 ${fmt(capFree)}吨</span>`;

    let dest;
    if (s.status === 'archived') dest = `<span class="tag tag-soft">已归档，不参与撮合</span>`;
    else if (s.status !== 'published') dest = `<span class="tag tag-soft">发布后进入撮合</span>`;
    else if (!m || !m.legs.length) dest = `<span class="tag tag-red">未匹配</span>`;
    else dest = m.legs.map(l=>`<div style="font-size:11.5px;line-height:1.7">
        <span class="num" style="font-weight:650">${fmt(l.take)}</span> 吨 →
        ${l.cross?`<span class="tag tag-amber" style="padding:1px 5px">跨省</span>`:''}
        <span style="color:var(--ink-2)">${esc(l.processor.province)}·${esc(l.processor.name)}</span>
        <span class="td-mute num">${l.km}km</span>
      </div>`).join('');

    return `<tr>
      <td class="td-strong"><div>${esc(s.company)}</div><div style="margin-top:3px">${recordStateBadge(s)}</div></td>
      <td><span class="tag tag-soft"><i style="background:${WASTE[s.type]?.color||'#999'}"></i>${esc(s.type)}</span></td>
      <td class="num td-strong">${fmt(s.qty)} 吨</td>
      <td class="num">${s.price?`¥${fmt(s.price)}`:'<span class="td-mute">面议</span>'}</td>
      <td><span style="font-weight:600">${esc(s.province)}</span><span class="td-mute"> · ${esc(s.city)}</span></td>
      <td>${capTag}</td>
      <td style="min-width:190px">${dest}</td>
      <td style="text-align:right">${recordActions('supply', s)}</td>
    </tr>`;
  }).join('') || `<tr><td colspan="8" class="td-mute" style="text-align:center;padding:28px">暂无数据</td></tr>`;
}

/* =========================================================
   6. 渲染 · 加工厂
   ========================================================= */
function renderProcView(){
  if (!$('#proc-cards')) return;
  const byType = WASTE_TYPES.map(t=>({
    t,
    free: published(state.processors).filter(p=>p.accepts.includes(t)).reduce((a,p)=>a+Math.max(0,p.cap-p.load),0),
    cap:  published(state.processors).filter(p=>p.accepts.includes(t)).reduce((a,p)=>a+p.cap,0)
  })).filter(x=>x.cap>0).sort((a,b)=>b.free-a.free);
  const totalFree = published(state.processors).reduce((a,p)=>a+Math.max(0,p.cap-p.load),0) || 1;

  $('#proc-structure').innerHTML = `
    <div style="display:flex;align-items:baseline;gap:6px;margin-bottom:4px">
      <span class="num" style="font-size:26px;font-weight:700;letter-spacing:-.5px">${fmt(totalFree)}</span>
      <span style="font-size:12px;color:var(--muted);font-weight:600">吨/月 可用余量（按处理厂去重）</span>
    </div>
    <div style="font-size:10.5px;color:var(--muted);line-height:1.55;margin-bottom:10px">
      下方分品类条按可接收品类拆分，同一处理厂会在多个品类中重复出现，分品类数值不能相加。
    </div>
    ${byType.map(x=>`
      <div style="padding:7px 0">
        <div style="display:flex;justify-content:space-between;font-size:12.2px;margin-bottom:4px">
          <span style="color:var(--ink-2);font-weight:550">${x.t}</span>
          <span class="num" style="color:var(--muted)">${fmt(x.free)} / ${fmt(x.cap)}</span>
        </div>
        <div style="height:6px;border-radius:4px;background:#f0f5f2;overflow:hidden">
          <div style="width:${x.free/x.cap*100}%;height:100%;border-radius:4px;background:linear-gradient(90deg,#12a37e,#4ecfa8)"></div>
        </div>
      </div>`).join('') || `<div class="empty" style="padding:20px 0">暂无</div>`}`;


  $('#proc-cards').innerHTML = state.processors.map(p=>{
    const free = Math.max(0, p.cap - p.load);
    const used = Math.min(state.usedProc[p.id] || 0, free);
    const totalRate = p.cap ? Math.min(1, (p.load + used) / p.cap) : 0;
    const loadW = p.cap ? Math.min(100, p.load/p.cap*100) : 0;
    const usedW = p.cap ? Math.min(100 - loadW, used/p.cap*100) : 0;
    const c = totalRate>=0.98?'var(--red)':totalRate>0.8?'var(--amber)':'var(--green-2)';
    return `<div class="card" style="padding:14px 16px">
      <div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:9px">
        <div style="min-width:0">
          <div style="font-size:13.2px;font-weight:650;margin-bottom:3px">${esc(p.name)}</div>
          <div style="font-size:11.5px;color:var(--muted)">
            <span style="display:inline-block;background:var(--green-soft);color:var(--green-deep);padding:0 6px;border-radius:5px;font-weight:600">${esc(p.province)}</span>
            ${esc(p.city)} · 评分 <span class="num" style="color:var(--amber);font-weight:700">${p.rating||'—'}</span>
          </div>
          <div style="margin-top:5px">${recordStateBadge(p)}</div>
        </div>
        ${recordActions('proc', p)}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px">
        ${p.wasteType ? `<span class="tag tag-green">${esc(p.wasteType)}</span>` : ''}
        ${p.accepts.map(t=>`<span class="tag tag-soft"><i style="background:${WASTE[t]?.color||'#999'}"></i>${t}</span>`).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
        <div style="flex:1;height:7px;border-radius:5px;background:#f0f5f2;overflow:hidden;display:flex">
          <div style="width:${loadW}%;background:#a9bdb4"></div>
          <div style="width:${usedW}%;background:${c}"></div>
        </div>
        <span class="num" style="font-size:11.5px;font-weight:650;color:${c};flex:0 0 auto">${pct(totalRate)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-bottom:9px">
        <span>已占用 <b class="num" style="color:var(--ink-2)">${fmt(p.load)}</b> + 撮合吃进 <b class="num" style="color:var(--ink-2)">${fmt(used)}</b></span>
        <span>余 <b class="num" style="color:var(--green)">${fmt(Math.max(0,free-used))}</b> / 能力 <b class="num" style="color:var(--ink-2)">${fmt(p.cap)}</b></span>
      </div>
      <div style="border-top:1px dashed var(--line-2);padding-top:9px">
        <div style="font-size:10.5px;color:var(--muted);font-weight:650;letter-spacing:.4px;margin-bottom:5px">产出物 · 收率</div>
        <div style="display:flex;flex-wrap:wrap;gap:5px">
          ${p.outputs.map(o=>`<span class="tag tag-amber">${esc(o.type)} <b class="num">${(o.ratio*100).toFixed(0)}%</b></span>`).join('') || '<span class="td-mute">未设置</span>'}
        </div>
      </div>
    </div>`;
  }).join('') || `<div class="card"><div class="empty"><div class="empty-title">暂无加工厂</div></div></div>`;
}

/* =========================================================
   7. 渲染 · 需求方
   ========================================================= */
function renderDemandView(){
  if (!$('#tbody-demand')) return;
  const total = published(state.demands).reduce((a,d)=>a+d.qty,0) || 1;
  const rows = state.demands.map(d=>{
    const got = state.usedDem[d.id] || 0;
    return { d, got, rate: d.qty > 0 ? Math.min(1, got/d.qty) : 0 };
  }).sort((a,b)=>a.rate-b.rate);

  const satisfied = rows.reduce((a,r)=>a+r.got,0);

  // 各再生品的平台总产出，用于区分「平台没货」和「出价没竞争力」
  const produced = {};
  state.matches.forEach(m=>m.legs.forEach(l=>l.outputs.forEach(o=>{
    produced[o.type] = (produced[o.type]||0) + o.qty;
  })));

  $('#demand-structure').innerHTML = `
    <div style="display:flex;align-items:baseline;gap:6px;margin-bottom:4px">
      <span class="num" style="font-size:26px;font-weight:700;letter-spacing:-.5px">${pct(satisfied/total)}</span>
      <span style="font-size:12px;color:var(--muted);font-weight:600">整体满足率</span>
    </div>
    <div style="font-size:11.5px;color:var(--muted);margin-bottom:13px">
      已满足 <b class="num" style="color:var(--green)">${fmt(satisfied)}</b> 吨 / 总需求 <b class="num">${fmt(total)}</b> 吨
    </div>
    ${rows.slice(0,8).map(r=>`
      <div style="padding:6px 0">
        <div style="display:flex;justify-content:space-between;font-size:12.2px;margin-bottom:4px;gap:8px">
          <span style="color:var(--ink-2);font-weight:550;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
            ${esc(r.d.type)}<span style="font-weight:400;color:var(--muted)"> · ${esc(r.d.company)}</span></span>
          <span class="num" style="color:${r.rate>=0.99?'var(--green)':r.rate>0?'var(--amber)':'var(--red)'};font-weight:650;flex:0 0 auto">${pct(r.rate)}</span>
        </div>
        <div style="height:5px;border-radius:4px;background:#f0f5f2;overflow:hidden">
          <div style="width:${Math.max(r.rate*100,1)}%;height:100%;border-radius:4px;background:${r.rate>=0.99?'var(--green-2)':r.rate>0?'var(--amber)':'var(--red)'}"></div>
        </div>
      </div>`).join('')}`;

  setText('#demand-count', `${state.demands.length} 条记录`);

  const srcOf = {};
  state.matches.forEach(m=>m.legs.forEach(l=>l.allocs.forEach(a=>{
    if (!a.demand) return;
    (srcOf[a.demand.id] = srcOf[a.demand.id] || []).push({
      p:l.processor, qty:a.qty, product:a.product,
      km:a.km2, cross:a.cross2, unit:a.unitFreight2
    });
  })));

  $('#tbody-demand').innerHTML = rows.map(({d,got,rate})=>{
    const srcs = (srcOf[d.id]||[]).sort((a,b)=>b.qty-a.qty);
    const srcCell = srcs.length
      ? srcs.slice(0,2).map(s=>`<div style="font-size:11.5px;line-height:1.7">
          <span class="num" style="font-weight:650">${fmt(s.qty,1)}</span> 吨 ←
          ${s.cross?`<span class="tag tag-amber" style="padding:1px 5px">跨省</span>`:''}
          <span style="color:var(--ink-2)">${esc(s.p.province)}·${esc(s.p.name)}</span>
          <span class="td-mute num">配送 ${s.km}km</span>
        </div>`).join('') + (srcs.length>2?`<div class="td-mute" style="font-size:11px">等 ${srcs.length} 家供货</div>`:'')
      : (produced[d.type] > 0.5
          ? `<span class="tag tag-amber" title="平台有 ${fmt(produced[d.type],1)} 吨产出，但被出价更高的买家拿走了">出价偏低</span>`
          : `<span class="tag tag-red">无货源</span>`);
    return `<tr>
      <td class="td-strong"><div>${esc(d.company)}</div><div style="margin-top:3px">${recordStateBadge(d)}</div></td>
      <td><span class="tag tag-blue">${esc(d.type)}</span></td>
      <td class="num td-strong">${fmt(d.qty)} 吨</td>
      <td class="num">${d.price?`¥${fmt(d.price)}`:'<span class="td-mute">面议</span>'}</td>
      <td><span style="font-weight:600">${esc(d.province)}</span><span class="td-mute"> · ${esc(d.city)}</span></td>
      <td>
        ${d.status === 'archived'
          ? '<span class="tag tag-soft">已归档</span>'
          : d.status !== 'published'
          ? '<span class="tag tag-amber">待发布</span>'
          : `<span class="tag ${rate>=0.99?'tag-green':rate>0?'tag-amber':'tag-red'}">${pct(rate)}</span>
             <span class="td-mute num" style="margin-left:6px">${fmt(got)}吨</span>`}
      </td>
      <td style="min-width:190px">${d.status !== 'published' ? '<span class="td-mute">不参与撮合</span>' : srcCell}</td>
      <td style="text-align:right">${recordActions('demand', d)}</td>
    </tr>`;
  }).join('') || `<tr><td colspan="8" class="td-mute" style="text-align:center;padding:28px">暂无数据</td></tr>`;
}

/* =========================================================
   8. 渲染 · 撮合结果
   ========================================================= */
function renderMatchView(){
  if (!$('#match-list')) return;
  const st = state.matches;

  const totalSupply = state.supplies.reduce((a,s)=>a+s.qty,0);
  const matchedQty  = st.reduce((a,m)=>a+m.matchedQty,0);
  const outTotal    = st.reduce((a,m)=>a+m.totalOut,0);
  const outMatched  = st.reduce((a,m)=>a+m.totalOutMatched,0);
  const totalDemand = state.demands.reduce((a,d)=>a+d.qty,0) || 1;

  setText('#match-time', state.runInfo
    ? '上次运行：' + new Date(state.runInfo.at).toLocaleString('zh-CN',{hour12:false}).replace(/\//g,'-')
    : '尚未运行');

  const S = state.stats || {};
  $('#match-summary').innerHTML = `
    <div class="flow-box">
      <div class="fb-label">废物入池</div>
      <div class="fb-val num">${fmt(totalSupply)}<small>吨/月</small></div>
      <div class="fb-sub">${published(state.supplies).length} 家已发布供给方 · 分布于 ${new Set(published(state.supplies).map(s=>s.province)).size} 省</div>
    </div>
    <div class="flow-arrow"><svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></div>
    <div class="flow-box" style="border-color:#bfe6d8;background:linear-gradient(180deg,#f2fcf8,#fff)">
      <div class="fb-label" style="color:var(--green)">撮合消纳</div>
      <div class="fb-val num" style="color:var(--green-deep)">${fmt(matchedQty)}<small>吨/月</small></div>
      <div class="fb-sub">撮合意向覆盖率 ${pct(totalSupply?matchedQty/totalSupply:0)} · 跨省 ${pct(S.crossRate||0)}</div>
    </div>
    <div class="flow-arrow"><svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></div>
    <div class="flow-box" style="border-color:#f2e0bb;background:linear-gradient(180deg,#fffcf5,#fff)">
      <div class="fb-label" style="color:var(--amber)">再生品产出</div>
      <div class="fb-val num">${fmt(outTotal,1)}<small>吨/月</small></div>
      <div class="fb-sub">已被吸收 ${fmt(outMatched,1)} 吨</div>
    </div>
    <div class="flow-arrow"><svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></div>
    <div class="flow-box" style="border-color:#c9ddf5;background:linear-gradient(180deg,#f7fbff,#fff)">
      <div class="fb-label" style="color:var(--blue)">物流成本</div>
      <div class="fb-val num" style="color:#2a63a8">¥${fmt((S.freightTotal||0)/10000,1)}<small>万/月</small></div>
      <div class="fb-sub">平均 ${fmt(S.avgKm||0)} km · 吨均 ¥${fmt(matchedQty?(S.freightTotal||0)/matchedQty:0)}</div>
    </div>`;

  let list = st.filter(m=>m.score >= state.threshold);
  if (state.crossFilter === 'cross')      list = list.filter(m=>m.legs.some(l=>l.cross));
  else if (state.crossFilter === 'same')  list = list.filter(m=>m.legs.some(l=>!l.cross));
  const closed = list.filter(m=>m.status==='closed').length;
  const partial = list.filter(m=>m.status==='partial').length;
  const hidden = st.length - list.length;
  setText('#chip-total', `共 ${list.length} 条链路`);
  setText('#chip-ok', `意向覆盖 ${closed}`);
  setText('#chip-part', `部分匹配 ${partial}`);
  setText('#chip-hidden', `筛选隐藏 ${hidden}`);

  if (!list.length){
    $('#match-list').innerHTML = `<div class="empty">
      <div class="empty-ico"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></div>
      <div class="empty-title">没有符合阈值的撮合链路</div>
      <div style="font-size:12px">试着降低匹配度阈值，或补充加工厂 / 需求登记</div>
    </div>`;
    return;
  }

  $('#match-list').innerHTML = list.map(m=>{
    const s = m.supply;
    const C = 113.1;
    const dash = m.score/100*C;
    const ringColor = m.score>=80?'var(--green-2)':m.score>=60?'var(--amber)':'var(--red)';
    const statusTag = m.status==='closed'
      ? '<span class="tag tag-green">撮合意向覆盖</span>'
      : m.status==='partial'
        ? `<span class="tag tag-amber">部分匹配 ${pct(s.qty > 0 ? m.matchedQty/s.qty : 0)}</span>`
        : '<span class="tag tag-red">匹配失败</span>';

    const legs = m.legs.map(l=>{
      const byDem = {};
      l.allocs.filter(a=>a.demand).forEach(a=>{
        const k = a.demand.id;
        if(!byDem[k]) byDem[k] = { d:a.demand, items:[] };
        byDem[k].items.push(a);
      });
      const demKeys = Object.keys(byDem);
      const lostOut = l.allocs.filter(a=>!a.demand).reduce((x,a)=>x+a.qty,0);

      return `
      <div class="chain">
        <div class="chain-node supply">
          <div class="chain-tag">供给方</div>
          <div class="chain-name">${esc(s.company)}</div>
          <div class="chain-meta">${esc(s.type)} · <b>${fmt(l.take)}</b> 吨<br>
            <span class="geo ${l.cross?'cross':''}">${esc(s.province)}·${esc(s.city)}</span><br>
            运距 <b class="num">${l.km}</b> km · 运费 <b class="num">¥${fmt(l.unitFreight)}</b>/吨</div>
        </div>
        <div class="chain-arrow"><svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></div>
        <div class="chain-node proc">
          <div class="chain-tag">加工厂${l.cross?' · 跨省调运':''}</div>
          <div class="chain-name">${esc(l.processor.name)}</div>
          <div class="chain-meta"><span class="geo ${l.cross?'cross':''}">${esc(l.processor.province)}·${esc(l.processor.city)}</span>
            处理 <b>${fmt(l.take)}</b> 吨<br>匹配度 <b style="color:${l.score>=80?'var(--green)':l.score>=60?'var(--amber)':'var(--red)'}">${l.score}</b></div>
        </div>
        <div class="chain-arrow"><svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></div>
        <div class="chain-node out">
          <div class="chain-tag">再生品</div>
          ${l.outputs.map(o=>`<div class="chain-meta" style="margin-bottom:2px"><b>${esc(o.type)}</b> ${fmt(o.qty,1)} 吨</div>`).join('')}
          ${lostOut>0.5?`<div class="chain-meta" style="color:var(--amber)">其中 ${fmt(lostOut,1)} 吨待寻单</div>`:''}
        </div>
        <div class="chain-arrow"><svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></div>
        <div class="chain-node dem">
          <div class="chain-tag">需求方</div>
          ${demKeys.length
            ? demKeys.map(k=>{
                const g = byDem[k];
                return `<div class="chain-name" style="font-size:12px;margin-bottom:3px">${esc(g.d.company)}</div>
                  ${g.items.map(it=>`<div class="chain-meta" style="margin-bottom:5px">
                      <span class="geo ${it.cross2?'cross':''}">${esc(g.d.province)}·${esc(g.d.city)}</span>
                      ${esc(it.product)} <b>${fmt(it.qty,1)}</b> 吨<br>
                      配送 <b class="num">${it.km2}</b> km · ¥${fmt(it.unitFreight2)}/吨
                    </div>`).join('')}`;
              }).join('')
            : `<div class="chain-meta" style="color:var(--red)">暂无买家<br>产出物需另寻下游</div>`}
        </div>
      </div>`;
    }).join('');

    return `<div class="match-card">
      <div class="match-head">
        <svg class="ring" viewBox="0 0 44 44">
          <circle cx="22" cy="22" r="18" fill="none" stroke="#e9f1ee" stroke-width="4"/>
          <circle cx="22" cy="22" r="18" fill="none" stroke="${ringColor}" stroke-width="4"
            stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${(C-dash).toFixed(1)}"
            transform="rotate(-90 22 22)"/>
          <text x="22" y="26.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f231d">${m.score}</text>
        </svg>
        <div class="match-head-main">
          <div class="match-head-title">
            ${esc(s.company)} · ${esc(s.type)} ${fmt(s.qty)} 吨
            ${statusTag}
            ${m.crossQty > 0.5 ? `<span class="tag tag-amber">跨省 ${fmt(m.crossQty)} 吨</span>` : `<span class="tag tag-soft">省内消纳</span>`}
            <button type="button" class="explain-link" data-explain="${esc(s.id)}">评分依据</button>
          </div>
          <div class="match-head-sub">
            ${m.legs.length} 家加工厂承接 · 产出 ${fmt(m.totalOut,1)} 吨 · 被吸收 ${fmt(m.totalOutMatched,1)} 吨 ·
            收运 ${fmt(m.avgKm)} km / 配送 ${fmt(m.avgKm2)} km · 减碳 ${fmt(m.co2,1)} tCO₂e
          </div>
        </div>
      </div>
      ${legs}
      ${m.left > 0.5 ? `<div style="padding:0 16px 12px;display:flex;align-items:flex-start;gap:7px;font-size:11.8px;color:#b23b42;line-height:1.6">
        <span style="width:6px;height:6px;border-radius:50%;background:var(--red);flex:0 0 6px;margin-top:6px"></span>
        <span>仍有 <b>${fmt(m.left)} 吨</b> ${esc(s.type)} 未匹配到加工厂 —— 全国范围内该品类均无富余产能，建议跨区新建处置能力</span>
      </div>` : ''}
      <div class="match-foot">
        <span>交易额预估 <b class="num">¥${fmt(m.legs.reduce((a,l)=>a+l.value,0))}</b></span>
        <span>物流成本 <b class="num">¥${fmt(m.freightSum)}</b>
          <span class="td-mute">（收运 ¥${fmt(m.freight1Sum)} + 配送 ¥${fmt(m.freight2Sum)}）</span></span>
        <span>未消纳废物 <b class="num" style="color:${m.left>0.5?'var(--red)':'var(--green)'}">${fmt(m.left)} 吨</b></span>
        <span>碳减排 <b class="num">${fmt(m.co2,1)} tCO₂e</b></span>
        <span style="margin-left:auto;color:var(--muted)">${state.runInfo ? new Date(state.runInfo.at).toLocaleTimeString('zh-CN',{hour12:false}) : '—'}</span>
      </div>
    </div>`;
  }).join('');
}

/* =========================================================
   8b. 渲染 · 区域联动
   ========================================================= */
function renderRegionView(){
  if (!$('#region-matrix')) return;
  const st = state.stats || {};
  const stats = provinceStats();

  /* --- 大区联动矩阵 --- */
  const regions = REGION_ORDER.filter(r =>
    stats.some(s=>s.region===r) || (state.flows||[]).some(f=>regionOf(f.from)===r || regionOf(f.to)===r));
  const mat = {};
  (state.flows||[]).forEach(f=>{
    const a = regionOf(f.from), b = regionOf(f.to);
    mat[a+'|'+b] = (mat[a+'|'+b]||0) + f.qty;
  });
  const cellMax = Math.max(...Object.values(mat), 1);
  // 跨大区流量远小于大区内自消纳，单独用一个色阶，否则跨区格子几乎看不见
  const offMax  = Math.max(...Object.entries(mat).filter(([k])=>{
    const [a,b] = k.split('|'); return a!==b;
  }).map(([,v])=>v), 1);

  const head = `<tr><th style="text-align:left">产出大区 ＼ 消纳大区</th>${
    regions.map(r=>`<th style="text-align:center;font-size:11px">${r}</th>`).join('')}<th style="text-align:center">调出合计</th></tr>`;
  const body = regions.map(a=>{
    const rowSum = regions.reduce((x,b)=>x+(mat[a+'|'+b]||0),0);
    return `<tr>
      <td class="td-strong">${a}</td>
      ${regions.map(b=>{
        const v = mat[a+'|'+b] || 0;
        const isSelf = a===b;
        const ref = isSelf ? cellMax : offMax;
        const alpha = v>0 ? 0.12 + 0.66*(v/ref) : 0;
        const bg = v>0
          ? (isSelf ? `rgba(18,163,126,${alpha})` : `rgba(221,139,11,${alpha})`)
          : 'transparent';
        return `<td class="num" style="text-align:center;background:${bg};font-weight:${v>0?650:400};
          color:${v>0?'#0f231d':'#c3d0cb'};border-radius:6px">${v>0?fmt(v):'—'}</td>`;
      }).join('')}
      <td class="num" style="text-align:center;font-weight:700">${rowSum>0?fmt(rowSum):'—'}</td>
    </tr>`;
  }).join('');

  $('#region-matrix').innerHTML = `
    <div class="tbl-wrap"><table style="font-size:12.3px">
      <thead>${head}</thead><tbody>${body}</tbody>
    </table></div>
    <div style="display:flex;gap:16px;margin-top:12px;font-size:11.5px;color:var(--muted);flex-wrap:wrap">
      <span class="lg"><i style="background:rgba(18,163,126,.5)"></i>大区内自消纳</span>
      <span class="lg"><i style="background:rgba(221,139,11,.5)"></i>跨大区调运（独立色阶）</span>
    </div>`;

  /* --- 省内 / 跨省结构 --- */
  const crossQty = st.crossQty||0, sameQty = st.sameQty||0;
  const tot = (crossQty + sameQty) || 1;
  const C = 2*Math.PI*54;
  const crossArc = crossQty/tot*C;
  $('#region-split').innerHTML = `
    <div style="display:flex;align-items:center;gap:20px">
      <svg viewBox="0 0 140 140" style="width:140px;height:140px;flex:0 0 140px">
        <circle cx="70" cy="70" r="54" fill="none" stroke="#eef4f1" stroke-width="18"/>
        <circle cx="70" cy="70" r="54" fill="none" stroke="#12a37e" stroke-width="18"
          stroke-dasharray="${C.toFixed(1)} ${(C*2).toFixed(1)}" transform="rotate(-90 70 70)"/>
        ${crossQty>0?`<circle cx="70" cy="70" r="54" fill="none" stroke="#dd8b0b" stroke-width="18"
          stroke-linecap="butt" stroke-dasharray="${crossArc.toFixed(1)} ${(C*2).toFixed(1)}"
          stroke-dashoffset="${(-(sameQty/tot*C)).toFixed(1)}" transform="rotate(-90 70 70)"/>`:''}
        <text x="70" y="66" text-anchor="middle" font-size="22" font-weight="700" fill="#0f231d">${pct(crossQty/tot)}</text>
        <text x="70" y="85" text-anchor="middle" font-size="11" fill="#7e918a">跨省占比</text>
      </svg>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--line-2);font-size:12.5px">
          <span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#12a37e;margin-right:7px"></i>省内消纳</span>
          <span class="num" style="font-weight:700">${fmt(sameQty)} 吨</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--line-2);font-size:12.5px">
          <span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#dd8b0b;margin-right:7px"></i>跨省调运</span>
          <span class="num" style="font-weight:700">${fmt(crossQty)} 吨</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--line-2);font-size:12.5px">
          <span>废物跨省链路</span>
          <span class="num" style="font-weight:700">${st.crossLegs||0} / ${st.totalLegs||0} 条</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--line-2);font-size:12.5px">
          <span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#3778c9;margin-right:7px"></i>再生品跨省配送</span>
          <span class="num" style="font-weight:700">${fmt(st.cross2Qty||0)} 吨</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:12.5px">
          <span>收运段 / 配送段运费</span>
          <span class="num" style="font-weight:700">¥${fmt((st.freight1Total||0)/10000,1)}万 / ¥${fmt((st.freight2Total||0)/10000,1)}万</span>
        </div>
        <div style="margin-top:10px;padding:10px 12px;background:var(--amber-soft);border-radius:9px;font-size:11.5px;color:#8a5a05;line-height:1.7">
          废物跨省调运 <b>${fmt(st.crossQty||0)} 吨</b>，收运段平均 ${fmt(st.avgKm||0)} km，
          运费 <b>¥${fmt((st.freight1Total||0)/10000,1)} 万/月</b>；<br>
          另有 <b>${fmt(st.cross2Qty||0)} 吨</b>再生品需跨省配送给需求方。
        </div>
      </div>
    </div>`;

  /* --- 省份台账 --- */
  const ordered = stats.slice().sort((a,b)=> (b.out+b.in) - (a.out+a.in) || b.supply - a.supply);
  $('#tbody-region').innerHTML = ordered.map(r=>{
    const gap = r.supply - r.freeCap;
    let stateTag;
    if (r.out > 0 && r.in > 0)  stateTag = '<span class="tag tag-amber">双向调剂</span>';
    else if (r.out > 0)         stateTag = '<span class="tag tag-amber">净调出</span>';
    else if (r.in > 0)          stateTag = '<span class="tag tag-blue">净调入</span>';
    else if (gap > 1)           stateTag = '<span class="tag tag-red">总量缺口</span>';
    else if (gap < -1)          stateTag = '<span class="tag tag-green">总量富余</span>';
    else                        stateTag = '<span class="tag tag-soft">自平衡</span>';
    return `<tr>
      <td class="td-strong">${r.province}</td>
      <td><span class="tag tag-soft">${r.region}</span></td>
      <td class="num">${r.supply?fmt(r.supply)+' 吨':'<span class="td-mute">—</span>'}</td>
      <td class="num">${r.freeCap?fmt(r.freeCap)+' 吨':'<span class="td-mute">—</span>'}</td>
      <td class="num">${r.demand?fmt(r.demand)+' 吨':'<span class="td-mute">—</span>'}</td>
      <td class="num" style="color:${r.out>0?'var(--amber)':'var(--muted)'};font-weight:${r.out>0?650:400}">${r.out?fmt(r.out)+' 吨':'—'}</td>
      <td class="num" style="color:${r.in>0?'var(--amber)':'var(--muted)'};font-weight:${r.in>0?650:400}">${r.in?fmt(r.in)+' 吨':'—'}</td>
      <td>${stateTag}</td>
    </tr>`;
  }).join('') || `<tr><td colspan="8" class="td-mute" style="text-align:center;padding:28px">暂无数据</td></tr>`;

  /* --- 跨省链路明细 --- */
  const crossLegs = [];
  state.matches.forEach(m => m.legs.forEach(l => { if (l.cross) crossLegs.push({ m, l }); }));
  crossLegs.sort((a,b)=>b.l.take - a.l.take);
  $('#cross-count').textContent = crossLegs.length
    ? `${crossLegs.length} 条 · 合计 ${fmt(crossLegs.reduce((a,x)=>a+x.l.take,0))} 吨/月`
    : '暂无跨省链路';
  $('#tbody-cross').innerHTML = crossLegs.map(({m,l})=>`
    <tr>
      <td><span class="td-strong">${esc(m.supply.province)}·${esc(m.supply.city)}</span>
        <div class="td-mute">${esc(m.supply.company)}</div></td>
      <td><span class="td-strong">${esc(l.processor.province)}·${esc(l.processor.city)}</span>
        <div class="td-mute">${esc(l.processor.name)}</div></td>
      <td><span class="tag tag-soft"><i style="background:${WASTE[m.supply.type]?.color||'#999'}"></i>${esc(m.supply.type)}</span></td>
      <td class="num td-strong">${fmt(l.take)} 吨</td>
      <td class="num">${fmt(l.km)} km</td>
      <td class="num">¥${fmt(l.unitFreight)}/吨</td>
      <td class="num td-strong">¥${fmt(l.freight1)}</td>
      <td><span class="tag ${l.score>=80?'tag-green':l.score>=60?'tag-amber':'tag-red'}">${l.score}</span></td>
    </tr>`).join('') || `<tr><td colspan="8" class="td-mute" style="text-align:center;padding:28px">
      当前所有废物均在本省消纳，无跨省链路</td></tr>`;
}

/* =========================================================
   9. 表单 / 交互
   ========================================================= */
let outRowSeq = 0;
function addOutRow(name='', ratio=''){
  const box = $('#outs-box');
  if (!box) return;                    // 仅在「加工厂」页存在
  outRowSeq++;
  const id = 'out'+outRowSeq;
  const div = document.createElement('div');
  div.className = 'out-row';
  div.id = id;
  div.innerHTML = `
    <input class="o-name" placeholder="产出物名称，如：再生纸浆" value="${esc(name)}">
    <input class="o-ratio" type="number" min="0" max="1" step="0.01" placeholder="收率 0.82" value="${esc(ratio)}">
    <button type="button" class="del" onclick="document.getElementById('${id}').remove()">×</button>`;
  box.appendChild(div);
}

function buildStaticOptions(){
  const selType = $('#sel-supply-type');
  if (selType) selType.innerHTML = WASTE_TYPES.map(t=>`<option value="${t}">${t}</option>`).join('');

  const provList = Object.keys(PROVINCE_REGION);
  $$('.sel-province').forEach(sel=>{
    const cur = sel.value;
    sel.innerHTML = provList.map(p=>`<option value="${p}">${p} · ${PROVINCE_REGION[p]}</option>`).join('');
    sel.value = (cur && provList.includes(cur)) ? cur : '江西';
  });

  const chk = $('#chk-accepts');
  if (chk){
    chk.innerHTML = WASTE_TYPES.map(t=>
      `<label class="chk" data-type="${t}"><input type="checkbox" value="${t}">${t}</label>`).join('');
    $$('#chk-accepts .chk').forEach(el=>{
      el.addEventListener('click', e=>{
        e.preventDefault();
        const inp = el.querySelector('input');
        inp.checked = !inp.checked;
        el.classList.toggle('on', inp.checked);
      });
    });
  }

  const pl = $('#product-list');
  if (pl){
    const products = new Set();
    state.processors.forEach(p=>p.outputs.forEach(o=>products.add(o.type)));
    pl.innerHTML = Array.from(products).map(p=>`<option value="${p}">`).join('');
  }
}

/* ---------------------------------------------------------
   多页模式下导航由 <a href> 直接完成，无需 switchView；
   表单提交后写入 localStorage，再就地重算并刷新当前页。
   --------------------------------------------------------- */

function clearEditingUrl(){
  state.editing = null;
  const u = new URL(location.href);
  u.searchParams.delete('edit');
  history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
}
function editSupply(id){ location.href = 'supply.html?edit=' + encodeURIComponent(id); }
function editProc(id){ location.href = 'proc.html?edit=' + encodeURIComponent(id); }
function editDemand(id){ location.href = 'demand.html?edit=' + encodeURIComponent(id); }
function prefillEditForm(){
  const id = new URLSearchParams(location.search).get('edit');
  if (!id) return;
  const conf = {supply:['supplies','#form-supply'], proc:['processors','#form-proc'], demand:['demands','#form-demand']}[PAGE];
  if (!conf) return;
  const rec = (state[conf[0]]||[]).find(r=>r.id===id);
  if (!rec){ toast('未找到要编辑的记录','err'); return; }
  state.editing = { kind:PAGE, id };
  const form = document.querySelector(conf[1]);
  if (PAGE === 'supply'){
    form.company.value = rec.company || '';
    form.type.value = rec.type || '';
    form.qty.value = rec.qty || '';
    form.price.value = rec.price || '';
    form.province.value = rec.province || '';
    form.city.value = rec.city || '';
  } else if (PAGE === 'proc'){
    form.name.value = rec.name || '';
    form.province.value = rec.province || '';
    form.city.value = rec.city || '';
    form.cap.value = rec.cap || '';
    form.load.value = rec.load || 0;
    $$('#chk-accepts .chk').forEach(el=>{
      const i = el.querySelector('input');
      const on = !!(i && rec.accepts.includes(i.value));
      if (i) i.checked = on;
      el.classList.toggle('on', on);
    });
    const ob = $('#outs-box');
    if (ob){ ob.innerHTML=''; (rec.outputs||[]).forEach(o=>addOutRow(o.type, o.ratio)); if (!(rec.outputs||[]).length) addOutRow(); }
  } else {
    form.company.value = rec.company || '';
    form.type.value = rec.type || '';
    form.qty.value = rec.qty || '';
    form.price.value = rec.price || '';
    form.province.value = rec.province || '';
    form.city.value = rec.city || '';
  }
  const impact = affectedLinks(PAGE, rec.id);
  showNotice(`正在编辑记录；当前影响 ${impact} 条链路，保存后将回到「待发布」状态。`, { action:'取消编辑', onAction:()=>{ clearEditingUrl(); location.reload(); } });
  form.scrollIntoView({behavior:'smooth', block:'center'});
  setTimeout(()=>form.querySelector('input,select')?.focus(), 350);
}

function bindForms(){
  // 供给方
  const fsSupply = $('#form-supply');
  if (fsSupply) fsSupply.addEventListener('submit', e=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const company  = String(f.get('company') || '').trim();
    const city     = String(f.get('city') || '').trim();
    const type     = String(f.get('type') || '');
    const province = String(f.get('province') || '');
    const qty      = toNum(f.get('qty'), NaN);
    if (!company || !city){ toast('请填写企业名称与所在城市', 'err'); return; }
    if (!WASTE[type]){ toast('请选择废物类型', 'err'); return; }
    if (!PROVINCE_REGION[province]){ toast('请选择所在省份', 'err'); return; }
    if (!(qty > 0)){ toast('月产出量需为大于 0 的数字', 'err'); return; }

    if (state.editing && state.editing.kind === 'supply'){
      const rec = state.supplies.find(x=>x.id===state.editing.id);
      if (rec){
        const before = rec.status;
        Object.assign(rec, { company, type, qty, price:Math.max(0,toNum(f.get('price'),0)), province, city, status:'pending' });
        logAudit('编辑供给', company, before, 'pending');
        clearEditingUrl(); e.target.reset(); saveState(); buildStaticOptions(); renderAll();
        toast('供给记录已更新，状态回到「待发布」');
        return;
      }
    }

    state.supplies.push({
      id:'S'+(++seq), company, type, qty,
      price: Math.max(0, toNum(f.get('price'), 0)),
      province, city, status:'pending', source:'user'
    });
    logAudit('提交供给登记', `${company} · ${type} ${qty} 吨`, '', 'pending');
    e.target.reset();
    saveState();
    buildStaticOptions();
    renderAll();
    toast('供给登记已提交，状态为「待发布」；发布后进入撮合');
  });

  // 加工厂
  const fsProc = $('#form-proc');
  if (fsProc) fsProc.addEventListener('submit', e=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const name     = String(f.get('name') || '').trim();
    const city     = String(f.get('city') || '').trim();
    const province = String(f.get('province') || '');
    const cap      = toNum(f.get('cap'), NaN);
    if (!name || !city){ toast('请填写工厂名称与所在城市', 'err'); return; }
    if (!PROVINCE_REGION[province]){ toast('请选择所在省份', 'err'); return; }
    if (!(cap > 0)){ toast('月处理能力需为大于 0 的数字', 'err'); return; }

    const accepts = $$('#chk-accepts input:checked').map(i=>i.value);
    if (!accepts.length){ toast('请至少选择一种可接收废物类型','err'); return; }
    const outputs = $$('#outs-box .out-row').map(r=>{
      const nameEl = r.querySelector('.o-name');
      const ratioEl = r.querySelector('.o-ratio');
      return {
        type: nameEl ? nameEl.value.trim() : '',
        ratio: Math.min(1, Math.max(0, toNum(ratioEl && ratioEl.value, 0)))
      };
    }).filter(o=>o.type && o.ratio > 0);
    if (!outputs.length){ toast('请至少填写一项产出物与收率','err'); return; }

    const load = Math.min(Math.max(0, toNum(f.get('load'), 0)), cap);
    if (state.editing && state.editing.kind === 'proc'){
      const rec = state.processors.find(x=>x.id===state.editing.id);
      if (rec){
        const before = rec.status;
        Object.assign(rec, { name, province, city, accepts, cap, load, outputs, status:'pending' });
        logAudit('编辑加工能力', name, before, 'pending');
        clearEditingUrl(); e.target.reset();
        $$('#chk-accepts .chk').forEach(el=>{ el.classList.remove('on'); const i=el.querySelector('input'); if(i)i.checked=false; });
        const ob = $('#outs-box'); if (ob){ ob.innerHTML=''; addOutRow('再生纸浆','0.82'); addOutRow('纸板','0.10'); }
        saveState(); buildStaticOptions(); renderAll();
        toast('加工能力已更新，状态回到「待发布」');
        return;
      }
    }

    state.processors.push({
      id:'P'+(++seq), name, province, city, rating:4.5, accepts, cap, load, outputs,
      status:'pending', source:'user'
    });
    logAudit('提交加工能力', `${name} · ${fmt(cap)} 吨/月`, '', 'pending');
    e.target.reset();
    $$('#chk-accepts .chk').forEach(el=>{
      el.classList.remove('on');
      const i = el.querySelector('input'); if (i) i.checked = false;
    });
    const ob = $('#outs-box');
    if (ob){ ob.innerHTML=''; addOutRow(); addOutRow(); }
    saveState();
    buildStaticOptions();
    renderAll();
    toast('加工能力已提交，状态为「待发布」；发布后进入撮合');
  });

  // 需求方
  const fsDemand = $('#form-demand');
  if (fsDemand) fsDemand.addEventListener('submit', e=>{
    e.preventDefault();
    const f = new FormData(e.target);
    const company  = String(f.get('company') || '').trim();
    const type     = String(f.get('type') || '').trim();
    const city     = String(f.get('city') || '').trim();
    const province = String(f.get('province') || '');
    const qty      = toNum(f.get('qty'), NaN);
    if (!company || !type || !city){ toast('请填写企业名称、产品类型与所在城市', 'err'); return; }
    if (!PROVINCE_REGION[province]){ toast('请选择所在省份', 'err'); return; }
    if (!(qty > 0)){ toast('月需求量需为大于 0 的数字', 'err'); return; }

    if (state.editing && state.editing.kind === 'demand'){
      const rec = state.demands.find(x=>x.id===state.editing.id);
      if (rec){
        const before = rec.status;
        Object.assign(rec, { company, type, qty, price:Math.max(0,toNum(f.get('price'),0)), province, city, status:'pending' });
        logAudit('编辑需求', company, before, 'pending');
        clearEditingUrl(); e.target.reset(); saveState(); buildStaticOptions(); renderAll();
        toast('需求记录已更新，状态回到「待发布」');
        return;
      }
    }

    state.demands.push({
      id:'D'+(++seq), company, type, qty,
      price: Math.max(0, toNum(f.get('price'), 0)),
      province, city, status:'pending', source:'user'
    });
    logAudit('提交产品需求', `${company} · ${type} ${qty} 吨`, '', 'pending');
    e.target.reset();
    saveState();
    buildStaticOptions();
    renderAll();
    toast('产品需求已提交，状态为「待发布」；发布后进入撮合');
  });

  const addOut = $('#btn-add-out');
  if (addOut) addOut.addEventListener('click', ()=>addOutRow());
}

function csvEscape(v){
  return '"' + String(v == null ? '' : v).replace(/"/g,'""') + '"';
}
function downloadCsv(filename, rows){
  const csv = '\uFEFF' + rows.map(r=>r.map(csvEscape).join(',')).join('\r\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 0);
}
function exportOverviewCsv(){
  const st = state.stats || {};
  const totalSupply = published(state.supplies).reduce((a,s)=>a+s.qty,0);
  const matchedQty = state.matches.reduce((a,m)=>a+m.matchedQty,0);
  const crossFlows = (state.flows||[]).filter(f=>f.cross).length;
  const localCount = state.supplies.filter(s=>s.source==='user').length
    + state.processors.filter(p=>p.source==='user').length
    + state.demands.filter(d=>d.source==='user').length;
  const rows = [
    ['指标','数值','单位','口径'],
    ['数据覆盖省份', st.provinceCount||0, '省', '供给 + 加工 + 需求三端并集'],
    ['覆盖城市', st.cityCount||0, '市', '三端并集'],
    ['废物总量', totalSupply, '吨/月', '当前已发布供给登记合计'],
    ['撮合消纳量', matchedQty, '吨/月', '撮合链路实际分配量'],
    ['撮合意向覆盖率', totalSupply ? (matchedQty/totalSupply*100).toFixed(1) : '0.0', '%', '撮合消纳量 / 废物总量；不代表签约或联单'],
    ['跨省调运量', st.crossQty||0, '吨/月', '撮合后跨省收运量'],
    ['企业级跨省链路', st.crossLegs||0, '条', '按供给方—处理厂链路计'],
    ['省际流向', crossFlows, '条', '按省份对去重'],
    ['物流成本', ((st.freightTotal||0)/10000).toFixed(1), '万元/月', '收运段 + 配送段'],
    ['本地登记记录', localCount, '条', '用户在当前浏览器新增，非真实企业台账'],
    ['数据口径', '演示种子 + 本地登记', '', '不包含真实企业名录']
  ];
  downloadCsv(`总览指标_演示数据_${new Date().toISOString().slice(0,10)}.csv`, rows);
  toast('总览指标已导出（演示数据）');
}
function exportTableCsv(tbodySelector, title){
  const tbody = document.querySelector(tbodySelector);
  const table = tbody ? tbody.closest('table') : null;
  if (!table){ toast('没有可导出的表格','err'); return; }
  const heads = [...table.querySelectorAll('thead th')].map(th=>th.innerText.trim());
  const rows = [heads];
  [...tbody.querySelectorAll('tr')].forEach(tr=>{
    rows.push([...tr.querySelectorAll('td')].map(td=>td.innerText.trim()));
  });
  if (rows.length <= 1){ toast('表格暂无数据','err'); return; }
  downloadCsv(`${title}_演示数据_${new Date().toISOString().slice(0,10)}.csv`, rows);
  toast(title + '已导出（演示数据）');
}

function bindActions(){
  $('#drawer-close')?.addEventListener('click', closeDrawer);
  $('#drawer-mask')?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  $('#btn-audit')?.addEventListener('click', openAudit);
  $('#match-list')?.addEventListener('click', e=>{
    const b = e.target.closest('[data-explain]');
    if (b) openExplain(b.dataset.explain);
  });
  $('#btn-run-log')?.addEventListener('click', openRunLog);

  // 顶栏主按钮：每个页面只做当前页任务，不再全站跳转到撮合页
  const btnRun = $('#btn-run');
  if (btnRun) btnRun.addEventListener('click', ()=>runMatch(false));

  const btnOverview = $('#btn-cta-overview');
  if (btnOverview) btnOverview.addEventListener('click', exportOverviewCsv);

  const btnRegion = $('#btn-cta-region');
  if (btnRegion) btnRegion.addEventListener('click', ()=>exportTableCsv('#tbody-region','区域供需台账'));

  const btnChina = $('#btn-cta-china');
  if (btnChina) btnChina.addEventListener('click', ()=>{
    if (typeof window.exportChinaFacilities === 'function') window.exportChinaFacilities();
    else toast('设施清单尚未准备就绪','err');
  });

  const btnForm = $('#btn-cta-form');
  if (btnForm) btnForm.addEventListener('click', ()=>{
    const form = document.querySelector('#form-supply, #form-proc, #form-demand');
    if (!form) return;
    if (typeof form.requestSubmit === 'function') form.requestSubmit();
    else form.submit();
  });

  const btnReset = $('#btn-reset');
  if (btnReset) btnReset.addEventListener('click', ()=>{
    const typed = prompt('将清空所有新增登记与操作记录，恢复初始演示数据。\n请输入“重置”确认：');
    if (typed !== '重置') return;
    try{ resetToSeed(); }
    catch(err){ console.error('[LoopLink] 重置失败', err); toast('重置失败，请刷新页面重试','err'); }
  });

  const range = $('#score-range');
  if (range) range.addEventListener('input', e=>{
    state.threshold = +e.target.value;
    setText('#score-val', state.threshold);
    persistFilterState();
    renderMatchView();
  });

  const btnExport = $('#btn-export');
  if (btnExport) btnExport.addEventListener('click', exportPlan);

  $$('#seg-cross button').forEach(b=>{
    b.addEventListener('click', ()=>{
      $$('#seg-cross button').forEach(x=>x.classList.toggle('on', x===b));
      state.crossFilter = b.dataset.f;
      persistFilterState();
      renderMatchView();
    });
  });
}

/* ---------- 撮合运行态：加载遮罩 / 防重入 / 错误兜底 ---------- */
let matching = false;
let errorNoticeAt = 0;

function setMatchBusy(on){
  matching = !!on;
  document.documentElement.classList.toggle('is-matching', matching);
  const btn = $('#btn-run');
  if (btn){
    btn.disabled = matching;
    if (matching) btn.setAttribute('aria-busy', 'true');
    else btn.removeAttribute('aria-busy');
  }
}
function showLoading(txt){
  const ov = $('#loading');
  if (!ov) return;
  if (txt) setText('#loading-txt', txt);
  ov.classList.add('show');
  ov.setAttribute('aria-hidden', 'false');
}
function hideLoading(){
  const ov = $('#loading');
  if (!ov) return;
  ov.classList.remove('show');
  ov.setAttribute('aria-hidden', 'true');
}

function resetToSeed(){
  seedState();
  try{ localStorage.removeItem(LS_KEY); }catch(e){}
  logAudit('重置演示数据', '恢复初始演示种子', '当前数据', '演示种子');
  saveState();
  const ob = $('#outs-box');
  if (ob){ ob.innerHTML=''; addOutRow('再生纸浆','0.82'); addOutRow('纸板','0.10'); }
  $$('#chk-accepts .chk').forEach(el=>{
    el.classList.remove('on');
    const i = el.querySelector('input'); if (i) i.checked = false;
  });
  buildStaticOptions();
  computeMatches();
  recordRun();
  saveState();
  renderAll();
  toast('已恢复初始演示数据');
}

function logAudit(action, detail, before, after){
  state.audit.unshift({
    at: new Date().toISOString(),
    actor: '本地演示用户',
    action,
    detail: detail || '',
    before: before == null ? '' : before,
    after: after == null ? '' : after
  });
  state.audit = state.audit.slice(0, 80);
}
function recordRun(){
  const st = state.stats || {};
  const info = {
    id: 'RUN-' + Date.now().toString(36).toUpperCase(),
    at: new Date().toISOString(),
    actor: '本地演示用户',
    dataVersion: 'demo-v1.1',
    summary: `${state.matches.length} 条供给链路 · ${fmt(st.matched||0)} 吨/月 · 跨省 ${st.crossLegs||0} 条企业链路`
  };
  const prev = state.runInfo;
  state.runInfo = info;
  state.lastRun = new Date(info.at);
  state.runHistory.unshift(info);
  state.runHistory = state.runHistory.slice(0, 20);
  logAudit('运行撮合', info.summary, prev ? prev.id : '', info.id);
}
function executeMatch(showToast){
  try{
    computeMatches();
    recordRun();
    saveState();
    renderAll();
    if (showToast) toast(`撮合完成：${state.matches.length} 条链路 · 跨省 ${state.stats.crossLegs} 条`);
    return true;
  }catch(err){
    console.error('[LoopLink] 撮合失败', err);
    toast('撮合出错，已保留上一次结果', 'err');
    return false;
  }
}

function runMatch(silent){
  if (silent){ executeMatch(false); return; }   // 表单提交后的就地重算
  if (matching) return;                          // 防重入
  setMatchBusy(true);
  try{
    executeMatch(true);
  } finally {
    setMatchBusy(false);
    hideLoading();
  }
}

function kindKey(kind){ return kind==='supply' ? 'supplies' : kind==='proc' ? 'processors' : 'demands'; }
function affectedLinks(kind, id){
  return state.matches.filter(m => {
    if (kind==='supply') return m.supply.id===id;
    if (kind==='proc') return m.legs.some(l=>l.processor.id===id);
    return m.legs.some(l=>l.allocs.some(a=>a.demand && a.demand.id===id));
  }).length;
}
function deleteRecord(kind, id){
  const key = kindKey(kind);
  const arr = state[key] || [];
  const idx = arr.findIndex(r=>r.id===id);
  if (idx < 0) return;
  const rec = arr[idx];
  const impact = affectedLinks(kind, id);
  const label = kind==='supply' ? '供给记录' : kind==='proc' ? '加工厂' : '需求记录';
  if (!confirm(`删除后会影响 ${impact} 条撮合链路。确定删除这条${label}吗？`)) return;
  arr.splice(idx,1);
  state.lastDeleted = { kind, key, index:idx, record:rec, at:Date.now() };
  logAudit('删除' + label, `${rec.company||rec.name} · 影响 ${impact} 条链路`, rec.status, 'deleted');
  saveState();
  runMatch(true);
  buildStaticOptions();
  showNotice(`已删除${label}「${rec.company||rec.name}」，影响 ${impact} 条链路。`, {
    action: '撤销删除', onAction: undoDelete
  });
}
function undoDelete(){
  const d = state.lastDeleted;
  if (!d) return;
  const arr = state[d.key] || [];
  arr.splice(Math.min(d.index, arr.length), 0, d.record);
  state.lastDeleted = null;
  logAudit('撤销删除', `${d.record.company||d.record.name}`, 'deleted', d.record.status);
  saveState();
  runMatch(true);
  buildStaticOptions();
  toast('已撤销删除');
}
function publishRecord(kind, id){
  const key = kindKey(kind), rec = (state[key]||[]).find(r=>r.id===id);
  if (!rec) return;
  const before = rec.status;
  rec.status = 'published';
  logAudit('发布' + (kind==='supply'?'供给':kind==='proc'?'加工能力':'需求'), `${rec.company||rec.name}`, before, 'published');
  saveState();
  runMatch(true);
  toast('已发布，已重新进入撮合');
}
function archiveRecord(kind, id){
  const key = kindKey(kind), rec = (state[key]||[]).find(r=>r.id===id);
  if (!rec) return;
  const impact = affectedLinks(kind, id);
  if (!confirm(`归档后该记录不再参与撮合，将影响 ${impact} 条链路。确定归档吗？`)) return;
  const before = rec.status;
  rec.status = 'archived';
  logAudit('归档' + (kind==='supply'?'供给':kind==='proc'?'加工能力':'需求'), `${rec.company||rec.name} · 影响 ${impact} 条链路`, before, 'archived');
  saveState();
  runMatch(true);
  toast('已归档');
}
function delSupply(id){ deleteRecord('supply', id); }
function delProc(id){ deleteRecord('proc', id); }
function delDemand(id){ deleteRecord('demand', id); }

function exportPlan(){
  if (!state.matches.length){ toast('请先运行撮合','err'); return; }
  const rows = [['供给方','供给省份','供给城市','废物类型','废物量(吨)','加工厂','加工省份','加工城市',
                 '承接量(吨)','废物是否跨省','收运距离(km)','收运单价(元/吨)','收运运费(元)',
                 '再生品','产出量(吨)','需求方','需求省份','需求城市','配送量(吨)',
                 '再生品是否跨省','配送距离(km)','配送单价(元/吨)','配送运费(元)','单价(元/吨)','匹配度',
                 '供给数据来源','加工厂数据来源','需求数据来源']];
  state.matches.forEach(m=>{
    m.legs.forEach(l=>{
      const allocs = l.allocs.length ? l.allocs : [{demand:null, product:'—', qty:0, price:null,
        km2:0, cross2:false, unitFreight2:0, freight2:0}];
      allocs.forEach(a=>{
        rows.push([
          m.supply.company, m.supply.province, m.supply.city, m.supply.type, m.supply.qty,
          l.processor.name, l.processor.province, l.processor.city, l.take.toFixed(1),
          l.cross ? '是' : '否', l.km, l.unitFreight, l.freight1.toFixed(0),
          a.product, a.qty.toFixed(2),
          a.demand ? a.demand.company  : '未匹配',
          a.demand ? a.demand.province : '',
          a.demand ? a.demand.city     : '',
          a.demand ? a.qty.toFixed(2)  : '0',
          a.demand ? (a.cross2 ? '是' : '否') : '',
          a.demand ? a.km2 : '',
          a.demand ? a.unitFreight2 : '',
          a.demand ? a.freight2.toFixed(0) : '',
          a.price || '', l.score,
          m.supply.source === 'user' ? '本地登记' : '演示种子',
          l.processor.source === 'user' ? '本地登记' : '演示种子',
          a.demand ? (a.demand.source === 'user' ? '本地登记' : '演示种子') : ''
        ]);
      });
    });
  });
  const csv = '\ufeff' + rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '循链全国撮合方案_演示数据_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 3000);
  toast('撮合方案已导出 CSV');
}

/* =========================================================
   10. 启动
   ========================================================= */
/* 全局异常网：任何未捕获错误都不应该把加载遮罩永远留在屏幕上 */
function installErrorNet(){
  const handle = (label, err) => {
    console.error(`[LoopLink] ${label}`, err);
    hideLoading();
    setMatchBusy(false);
    const now = Date.now();
    if (now - errorNoticeAt > 1500){
      errorNoticeAt = now;
      toast('页面出现异常，界面已自动恢复', 'err');
    }
  };
  window.addEventListener('error', e => handle('未捕获异常', e.error || e.message));
  window.addEventListener('unhandledrejection', e => handle('未处理的 Promise 拒绝', e.reason));
}

/* 最后的兜底：连种子数据都渲染不出来时，给一张可操作的错误卡，而不是空白页 */
function showBootError(err){
  console.error('[LoopLink] 界面初始化失败', err);
  hideLoading();
  setMatchBusy(false);
  const content = $('#content') || document.querySelector('.content');
  if (!content) return;
  content.innerHTML = `<div class="card boot-error">
    <div class="boot-error-ico" aria-hidden="true">!</div>
    <div class="boot-error-title">界面加载失败</div>
    <div class="boot-error-text">本地数据可能已损坏，自动恢复也未成功。可以清除本地数据后重新载入。</div>
    <div class="boot-error-actions">
      <button class="btn btn-ghost" id="boot-reload">重新载入</button>
      <button class="btn btn-primary" id="boot-reset">清除数据并恢复演示</button>
    </div>
  </div>`;
  const reload = $('#boot-reload');
  if (reload) reload.addEventListener('click', ()=>location.reload());
  const reset = $('#boot-reset');
  if (reset) reset.addEventListener('click', ()=>{
    try{ localStorage.removeItem(LS_KEY); }catch(e){}
    location.reload();
  });
}

/* 多标签页：另一页登记 / 重置后，本页自动同步，避免看到过期界面 */
function bindStorageSync(){
  window.addEventListener('storage', e => {
    if (e.key !== LS_KEY) return;
    try{
      const res = loadState();
      if (!res.loaded) return;
      computeMatches();
      renderAll();
      toast('已同步其他标签页的数据更新');
    }catch(err){
      console.warn('[LoopLink] 跨标签页同步失败：', err);
    }
  });
}

function init(){
  installErrorNet();

  try{ buildShell(); }                 // 注入侧栏 / 顶栏 / 移动端导航 / 提示条
  catch(err){ showBootError(err); return; }

  let loaded = { loaded:false };
  try{ loaded = loadState() || loaded; }
  catch(err){ console.warn('[LoopLink] 读取本地数据失败：', err); loaded = { loaded:false, corrupted:true }; }

  let bootNotice = '';
  if (!loaded.loaded){
    seedState();
    if (loaded.corrupted) bootNotice = '本地数据已损坏，无法安全读取，本次已回退到演示数据。';
  }else if (loaded.corrupted){
    seedState();
    bootNotice = '本地数据中没有可用记录，已回退到演示数据。';
  }else if (loaded.dropped){
    bootNotice = `已忽略 ${loaded.dropped} 条无法识别的本地记录，其余数据正常加载。`;
  }

  // 交互绑定只做一次；后续重算 / 重置不再重复挂监听
  try{
    readFilterState();
    buildStaticOptions();
    const ob = $('#outs-box');
    if (ob){ ob.innerHTML=''; addOutRow('再生纸浆', '0.82'); addOutRow('纸板', '0.10'); }
    bindForms();
    bindActions();
    applyFilterUI();
    if (typeof bindPlantMapActions === 'function') bindPlantMapActions();
    if (typeof bindChinaMapActions === 'function') bindChinaMapActions();
  }catch(err){
    showBootError(err);
    return;
  }

  // 每次进入页面都重新求解撮合，保证 7 个页面读到同一份结果
  try{
    computeMatches();
    if (!state.runInfo) recordRun();
    saveState();
    renderAll();
    prefillEditForm();
  }catch(err){
    console.error('[LoopLink] 首次撮合 / 渲染失败，尝试回退演示数据', err);
    try{
      seedState();
      buildStaticOptions();
      computeMatches();
      renderAll();
      bootNotice = '数据加载异常，已自动回退到演示数据。';
    }catch(fatal){
      showBootError(fatal);
      return;
    }
  }

  bindStorageSync();

  if (bootNotice){
    showNotice(bootNotice, { action:'重置演示数据', onAction: resetToSeed });
  }
}

try{ init(); }
catch(err){ showBootError(err); }

