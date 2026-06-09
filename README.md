# 智慧农场 WebGIS

一个面向智慧农业场景的 WebGIS 项目，用于地块可视化、信息查询、空间分析与图表展示。

这是我的第一个完整 WebGIS 实践项目，采用前后端分离架构，前端负责三维地图展示与交互，后端提供 API 服务与数据支撑。

## 技术栈

### 前端

- Vue 3
- TypeScript
- Vite
- Cesium
- Element Plus
- ECharts
- Pinia / Vue Router

### 后端

- Node.js
- Express
- MySQL（项目目标数据库）

## 项目结构

- `frontend/`：前端项目（Vue + TS + Cesium）
- `backend/`：后端项目（Node + Express）

## 主要功能

### 地图与场景

- 底图切换（多图源展示）
- 页面场景切换（图层、天气、查询、工具、分析、关于）
- 三维地图可视化展示

### 查询模块

- 点击“关键字查询”后展开搜索面板
- 支持输入关键字筛选（当前为前端模拟数据）
- 独立结果面板展示查询列表

### 工具模块

- 距离测量（页面形态）
- 面积测量（页面形态）
- 坐标拾取（页面形态）

### 分析模块

- 缓冲区分析（交互页面与参数输入）
- 作物长势对比（ECharts 对比图）
- 热力图查看（开关与模拟点数据）

### 关于模块

- 项目简介
- 技术栈说明
- 系统结构说明
- 目标规划说明

## 启动方式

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

## 后续计划

- 接入真实业务数据（地块、设备、环境监测）
- 将测量、缓冲区、热力图与 Cesium 实体联动
- 打通后端接口与数据库查询链路
- 完善权限管理、日志与部署方案

## 项目截图

![alt text](image.png)

![alt text](image-1.png)

![alt text](image-2.png)

![alt text](image-3.png)

![alt text](image-4.png)

![alt text](image-5.png)

![alt text](image-6.png)

![alt text](image-7.png)