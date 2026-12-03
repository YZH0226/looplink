/* 湖北省持证危险废物处理厂（真实公开名录样本）
 * 来源：湖北省生态环境厅《湖北省危险废物经营许可证》单位名录（截至 2025-06-05）
 * http://sthjt.hubei.gov.cn/fbjd/zc/zcwj/sthjt/tzgg/202506/P020250605682630807072.pdf
 *
 * 真实字段：企业名称、许可证编号、经营方式、核准经营规模、经营设施地址
 * 参考字段：处理成本 / 处理效率（公开名录不含逐厂成本与运行负荷，页面按处置方式标注行业参考）
 * 本文件仅保留 12 家焚烧 / 填埋 / 物化 / 资源化骨干单位作为地图样本，不是全部 285 家。
 */
window.HUBEI_PLANTS_META = {
  source: '湖北省生态环境厅《湖北省危险废物经营许可证》单位名录',
  asOf: '2025-06-05',
  total: 285,
  sample: 12,
  url: 'http://sthjt.hubei.gov.cn/fbjd/zc/zcwj/sthjt/tzgg/202506/P020250605682630807072.pdf',
  note: '许可证编号、地址、经营方式、核准规模来自公开名录；处理成本与处理效率为行业参考，企业实际运行数据未公开。'
};

window.HUBEI_REAL_PLANTS = [
  {
    id:'HB01', name:'湖北省天银危险废物集中处置有限公司', city:'荆州',
    address:'荆州市江陵县工业园区', license:'S42-10-24-0004',
    method:'综合处置', methods:['焚烧','填埋','物化','利用'],
    capacity:80100, accepts:'HW02 / HW04 / HW06 / HW08 / HW09 / HW11 / HW12 / HW17 / HW34 / HW35 / HW45 / HW48 / HW49 等',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','物化处理 → 中和 / 破乳残渣','废矿物油 → 再生油'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  },
  {
    id:'HB02', name:'武汉北湖云峰环保科技有限公司', city:'武汉',
    address:'武汉市青山区武钢北湖农工商公司内', license:'S42-01-07-0005',
    method:'综合处置', methods:['焚烧','物化','利用'],
    capacity:69000, accepts:'HW06 / HW08 / HW09 / HW11 / HW12 / HW13 / HW17 / HW23 / HW31 / HW34 / HW35 / HW48 / HW49 / HW50',
    outputs:['废矿物油 → 再生基础油','焚烧残渣 / 飞灰 → 安全填埋','物化处理 → 预处理产物'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  },
  {
    id:'HB03', name:'武汉凤凰绿色贸易有限公司', city:'武汉',
    address:'武汉市青山区白玉山街红胜村', license:'S42-01-07-0016',
    method:'综合处置', methods:['焚烧','物化','利用'],
    capacity:30000, accepts:'HW01 / HW02 / HW03 / HW04 / HW05 / HW06 / HW08 / HW09 / HW11 / HW12 / HW13 / HW14 / HW17 / HW39 / HW40 / HW45 / HW49',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','物化处理 → 预处理产物'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  },
  {
    id:'HB04', name:'东风（十堰）环保工程有限公司', city:'十堰',
    address:'十堰市张湾区郭家湾村', license:'S42-03-03-0017',
    method:'焚烧处置', methods:['焚烧','物化'],
    capacity:5600, accepts:'HW03 / HW04 / HW06 / HW09 / HW11 / HW12 / HW13 / HW49',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋'],
    costMin:3000, costMax:5000, costRef:4000, eff:90
  },
  {
    id:'HB05', name:'湖北中油优艺环保科技集团有限公司', city:'襄阳',
    address:'襄阳市襄城区', license:'XY42-06-02-0003',
    method:'资源化利用', methods:['利用','物化','焚烧'],
    capacity:41220, accepts:'HW01 / HW08 / HW09 / HW34 / HW35',
    outputs:['废矿物油 → 再生基础油','物化处理 → 预处理产物','医疗废物 → 焚烧处置'],
    costMin:500, costMax:1500, costRef:900, eff:80
  },
  {
    id:'HB06', name:'北控城市环境资源（宜昌）有限公司', city:'宜昌',
    address:'宜昌市枝江市姚家港化工园区', license:'S42-05-83-0103',
    method:'综合处置', methods:['焚烧','物化','填埋','利用'],
    capacity:119692, accepts:'HW02–HW50 共 38 大类（以许可证附件为准）',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','固化稳定化 → 安全填埋','资源化利用 → 再生原料'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  },
  {
    id:'HB07', name:'恩菲城市固废（孝感）有限公司', city:'孝感',
    address:'孝感市孝南区新铺镇', license:'S42-09-02-0027',
    method:'填埋处置', methods:['焚烧','填埋'],
    capacity:42600, accepts:'HW02 / HW03 / HW04 / HW05 / HW06 / HW08 / HW09 / HW11 / HW12 / HW13 / HW16 / HW17 / HW37 / HW38 / HW39 / HW40 / HW45 / HW49 / HW50 等',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','固化体 → 安全填埋'],
    costMin:2000, costMax:3500, costRef:2700, eff:90
  },
  {
    id:'HB08', name:'湖北汇楚危险废物处置有限公司', city:'咸宁',
    address:'咸宁市咸安区贺胜桥镇 808 库', license:'S42-12-02-0053',
    method:'焚烧处置', methods:['焚烧','物化'],
    capacity:37400, accepts:'HW02 / HW03 / HW06 / HW08 / HW09 / HW11 / HW12 / HW13 / HW16 / HW17 / HW21 / HW29 / HW34 / HW35 / HW37 / HW39 / HW49',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','物化处理 → 预处理产物'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  },
  {
    id:'HB09', name:'东风威立雅环境服务（襄阳）有限公司', city:'襄阳',
    address:'襄阳市谷城县谷城经济开发区莫家河社区', license:'S42-06-25-0043',
    method:'综合处置', methods:['焚烧','物化','填埋'],
    capacity:66790, accepts:'HW02–HW50 多类（焚烧 / 物化 / 固化填埋）',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','固化体 → 安全填埋'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  },
  {
    id:'HB10', name:'潜江东园深蓝环保科技有限公司', city:'潜江',
    address:'潜江经济开发区沙岭村 4 组', license:'S42-90-05-0108',
    method:'焚烧处置', methods:['焚烧','物化'],
    capacity:48890, accepts:'HW02 / HW03 / HW04 / HW05 / HW06 / HW07 / HW08 / HW09 / HW11 / HW12 / HW13 / HW14 / HW16 / HW17 / HW19 / HW23 / HW33 / HW37 / HW39 / HW40 / HW48 / HW49 / HW50',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','物化处理 → 预处理产物'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  },
  {
    id:'HB11', name:'湖北迪晟环保科技有限公司', city:'宜昌',
    address:'宜昌市伍家岗区伍家乡共升村六组', license:'S42-05-03-0047',
    method:'填埋处置', methods:['焚烧','物化','填埋'],
    capacity:8300, accepts:'HW02–HW50 多类（焚烧 / 物化 / 填埋）',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','固化体 → 安全填埋'],
    costMin:2000, costMax:3500, costRef:2700, eff:90
  },
  {
    id:'HB12', name:'十堰碧蓝环保科技有限公司', city:'十堰',
    address:'十堰市房县东城工业园', license:'S42-03-25-0025',
    method:'焚烧处置', methods:['焚烧','物化','填埋'],
    capacity:46000, accepts:'HW02–HW50 多类（焚烧 / 物化 / 安全填埋）',
    outputs:['焚烧残渣 / 飞灰 → 安全填埋','物化处理 → 预处理产物','固化体 → 安全填埋'],
    costMin:3000, costMax:5000, costRef:3800, eff:90
  }
];
