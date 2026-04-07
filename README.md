# 智慧校园 WebGIS（Vue3 + Cesium + Express）

## 项目结构

- `frontend`: Vue3 + Vite + Cesium 前端
- `backend`: Node.js + Express 后端 API

## 已实现功能

- 地图加载校园建筑点数据（点实体）
- 点击建筑点后显示详细信息
- 输入建筑名称后自动定位并飞行到目标建筑

## 启动方式

### 1. 启动后端

```bash
cd backend
npm install
npm run dev
```

后端默认地址：`http://localhost:3000`

### 2. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端默认地址：`http://localhost:5173`

前端已配置代理，访问 `/api/*` 会自动转发到后端 `3000` 端口。

## 主要接口

- `GET /api/health`：健康检查
- `GET /api/buildings`：获取全部建筑点
- `GET /api/buildings/search?name=图书馆`：按名称模糊搜索建筑
- `GET /api/buildings/:id`：按 id 获取建筑详情

## 可扩展方向

- 将建筑数据接入数据库（PostgreSQL / MySQL）
- 接入 3D Tiles 建筑模型
- 增加路径规划、热力图、告警联动等智慧校园能力
