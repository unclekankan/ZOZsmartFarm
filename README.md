# 🌾 ZOZ智慧农业平台

基于 **Cesium + OpenLayers** 的智慧农业可视化决策平台，支持 **2D/3D 双模式切换**，集成地块可视化、空间分析、实时监控与数据大屏，为智慧农业场景提供 GIS 辅助决策能力。

## 📸 项目截图

<table>
  <tr>
    <td align="center"><b>3D 地块可视化</b></td>
    <td align="center"><b>2D 地图 + 底图切换</b></td>
  </tr>
  <tr>
    <td><img src="image-2.png" width="480"/></td>
    <td><img src="image.png" width="480"/></td>
  </tr>
  <tr>
    <td align="center"><b>地块信息 + 监测指标</b></td>
    <td align="center"><b>天气特效（雪/雨/雾）</b></td>
  </tr>
  <tr>
    <td><img src="image-4.png" width="480"/></td>
    <td><img src="image-3.png" width="480"/></td>
  </tr>
  <tr>
    <td align="center"><b>距离/面积测量工具</b></td>
    <td align="center"><b>缓冲区分析 + 作物长势对比</b></td>
  </tr>
  <tr>
    <td><img src="image-5.png" width="480"/></td>
    <td><img src="image-7.png" width="480"/></td>
  </tr>
</table>

## ✨ 功能特性

### 🗺️ 地图与场景
- **2D/3D 双模式**：Cesium（3D）与 OpenLayers（2D）共存，支持无缝切换
- **多源底图**：天地图（影像/矢量/地形）、CartoDB 深色、高德地图共 6 种底图源
- **天气模拟**：雪天、雨天、雾天三种天气特效（基于 Cesium 着色器）

### 📊 监测与告警
- **实时告警**：10 秒轮询后端 API，动态更新报警列表（按地块/类型去重）
- **地块信息**：点击地块查看面积、作物、土壤湿度、温度等监测指标
- **状态分级**：根据土壤湿度/温度自动判定正常/预警/告警三级状态

### 🔧 空间分析工具
- **距离测量**：多段累计测距，实时动态线
- **面积测量**：多边形面积计算（局部 ENU 平面近似）
- **坐标拾取**：经度、纬度、高程实时读取
- **缓冲区分析**：交互选点 + 自定义半径 + 椭圆渲染 + 相机飞入

### 📈 数据可视化
- **报警统计**：按基地统计柱状图、报警类型饼图、趋势折线图
- **作物长势**：多地块长势指数对比折线图
- **热力图**：200 点位模拟热力分布可视化

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Vue 3 + TypeScript |
| 地图引擎 | Cesium（3D）/ OpenLayers（2D） |
| 状态管理 | Pinia |
| UI 组件 | Element Plus |
| 图表 | ECharts |
| 构建工具 | Vite |
| 样式 | SCSS |
| 后端 | Node.js + Express |
| 数据库 | MySQL |

## 📁 项目结构

```
ZOZsmartFarm/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── components/       # 业务组件
│   │   │   ├── top.vue       # 顶部导航栏
│   │   │   ├── left.vue      # 左侧告警+图表面板
│   │   │   ├── right.vue     # 右侧功能面板容器
│   │   │   ├── content.vue   # 地块信息卡片
│   │   │   ├── layer.vue     # 底图切换
│   │   │   ├── weather.vue   # 天气控制
│   │   │   ├── query.vue     # 关键字查询
│   │   │   ├── tools.vue     # 测量工具
│   │   │   ├── analysis.vue  # 缓冲区分析+长势对比+热力图
│   │   │   └── about.vue     # 关于页面
│   │   ├── stores/           # Pinia 状态管理
│   │   ├── utils/weather/    # 天气特效（雪/雨/雾着色器）
│   │   ├── API/              # 接口请求封装
│   │   └── pages/            # 页面（Home/Login）
│   └── public/images/        # 作物图标资源
├── backend/                  # 后端项目
│   └── src/
│       ├── index.js          # Express 入口
│       └── *.geojson         # 地理数据
└── README.md
```

## 🚀 启动方式

### 1. 启动后端

```bash
cd backend
npm install
npm run dev
```

默认地址：`http://localhost:3000`

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

默认地址：`http://localhost:5173`

> ⚠️ 首次运行需在 `layer.vue` 中替换天地图 API Key，在 `Home.vue` 中替换 Cesium Ion Token

## 📌 后续计划

- [ ] 接入真实业务数据（替换模拟数据）
- [ ] WebSocket 替换轮询，实现实时推送
- [ ] 密钥统一管理（迁移至 .env 环境变量）
- [ ] 完善权限管理与登录流程
- [ ] Docker 部署方案
