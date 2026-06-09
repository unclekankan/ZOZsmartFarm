<template>
	<div class="tools">
		<div class="name">工具</div>

		<div class="tool-list">
			<template v-for="item in toolItems" :key="item.value">
				<button
					type="button"
					class="tool-card"
					:class="{ active: activeTool === item.value }"
					@click="toggleTool(item.value)"
				>
					<span class="tool-title">{{ item.label }}</span>
					<span class="tool-desc">{{ item.desc }}</span>
				</button>

				<div class="tool-panel-wrapper" :class="{ 'is-open': activeTool === item.value }">
					<div class="tool-panel">
						<div class="panel-head">
							<div class="panel-name">{{ item.label }}</div>
							<div class="panel-tag">页面演示</div>
						</div>

						<div class="panel-body">
							<div class="panel-hint">{{ item.hint }}</div>

							<div class="action-row">
								<button type="button" class="action-btn primary" @click="startTool(item.value)">开始</button>
								<button type="button" class="action-btn" @click="pauseTool(item.value)">暂停</button>
								<button type="button" class="action-btn danger" @click="clearTool(item.value)">清除</button>
							</div>

							<div class="result-box">
								<div class="result-title">结果展示</div>

								<div v-if="item.value === 'distance'" class="result-content">
									<div class="result-line">总距离：{{ (distResult.total / 1000).toFixed(2) }} km</div>
									<div class="result-line">测段数：{{ distResult.segments }}</div>
									<div class="result-line">平均段长：{{ distResult.segments > 0 ? (distResult.total / distResult.segments).toFixed(2) : '0.00' }} m</div>
								</div>

								<div v-else-if="item.value === 'area'" class="result-content">
									<div class="result-line">总面积：{{ areaResult.area.toFixed(2) }} m²</div>
									<div class="result-line">边界长度：{{ areaResult.perimeter.toFixed(2) }} m</div>
									<div class="result-line">顶点数量：{{ areaResult.points }}</div>
								</div>

								<div v-else class="result-content">
									<div class="result-line">经度：{{ coordResult.lon.toFixed(6) }}</div>
									<div class="result-line">纬度：{{ coordResult.lat.toFixed(6) }}</div>
									<div class="result-line">高程：{{ coordResult.alt.toFixed(2) }} m</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</template>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, ref, onUnmounted } from 'vue'
import * as Cesium from 'cesium'
import { useSenceStore } from '@/stores'

type ToolType = 'distance' | 'area' | 'coordinate'

type ToolItem = {
	label: string
	value: ToolType
	desc: string
	hint: string
}

const toolItems: ToolItem[] = [
	{
		label: '距离测量',
		value: 'distance',
		desc: '线段累计与里程统计',
		hint: '在地图中依次点击起点和终点，支持多段累计距离。'
	},
	{
		label: '面积测量',
		value: 'area',
		desc: '多边形面积快速估算',
		hint: '按顺时针点击多个点形成闭合区域，自动计算平面面积。'
	},
	{
		label: '坐标拾取',
		value: 'coordinate',
		desc: '实时读取经纬度高程',
		hint: '点击地图任意位置，提取经度、纬度与当前高程信息。'
	}
]

const activeTool = ref<ToolType | null>('distance')

const senceStore = useSenceStore();
const distResult = ref({ total: 0, segments: 0 });
const areaResult = ref({ area: 0, perimeter: 0, points: 0 });
const coordResult = ref({ lon: 0, lat: 0, alt: 0 });

let handler: Cesium.ScreenSpaceEventHandler | null = null;
let activeEntities: Cesium.Entity[] = [];
let drawingEntity: Cesium.Entity | null = null;
let positions: Cesium.Cartesian3[] = [];
// 获取笛卡尔坐标，兼容地形和3D Tiles
const getCartesian = (position: Cesium.Cartesian2, viewer: Cesium.Viewer) => {
	let cartesian = null;
	if (viewer.scene.pickPositionSupported) {
		cartesian = viewer.scene.pickPosition(position);
	}
	// 如果pickPosition失败，尝试使用getPickRay和globe.pick
	if (!cartesian) {
		const ray = viewer.camera.getPickRay(position);
		if (ray) cartesian = viewer.scene.globe.pick(ray, viewer.scene);
	}
	if (!cartesian) {
		cartesian = viewer.camera.pickEllipsoid(position, viewer.scene.globe.ellipsoid);
	}
	return cartesian;
};
// 清除当前工具的事件监听和临时实体
const clearHandler = () => {
	if (handler) {
		handler.destroy();
		handler = null;
	}
};
// 暂停工具但不清除结果
const pauseTool = (type: ToolType) => {
	clearHandler();
};
// 清除工具状态和结果
const clearTool = (type: ToolType) => {
	clearHandler();
	const viewer = senceStore.getViewer();
	if (viewer) {
		activeEntities.forEach(e => viewer.entities.remove(e));
		if (drawingEntity) viewer.entities.remove(drawingEntity);
	}
	activeEntities = [];
	drawingEntity = null;
	positions = [];
	
	if (type === 'distance') distResult.value = { total: 0, segments: 0 };
	if (type === 'area') areaResult.value = { area: 0, perimeter: 0, points: 0 };
	if (type === 'coordinate') coordResult.value = { lon: 0, lat: 0, alt: 0 };
};
// 计算两点间距离
const getDistance = (pos1: Cesium.Cartesian3, pos2: Cesium.Cartesian3) => {
	return Cesium.Cartesian3.distance(pos1, pos2);
};
// 计算多边形面积（平面近似）
const getArea = (positions: Cesium.Cartesian3[]) => {
	if (positions.length < 3) return 0;
	let area = 0;
	// A simple planar polygon area calculation for small regions
	const center = Cesium.BoundingSphere.fromPoints(positions).center;
	const localFrame = Cesium.Transforms.eastNorthUpToFixedFrame(center);
	const inverseFrame = Cesium.Matrix4.inverse(localFrame, new Cesium.Matrix4());
	
	const localPositions = positions.map(p => Cesium.Matrix4.multiplyByPoint(inverseFrame, p, new Cesium.Cartesian3()));
	for (let i = 0, j = localPositions.length - 1; i < localPositions.length; j = i++) {
		area += localPositions[j].x * localPositions[i].y;
		area -= localPositions[j].y * localPositions[i].x;
	}
	return Math.abs(area) / 2.0;
};
// 启动工具并设置相应的事件监听
let cuurrentposition: Cesium.Cartesian3 | null = null;
const startTool = (type: ToolType) => {
	const viewer = senceStore.getViewer();
	if (!viewer) return;
	
	clearHandler();
	handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
	positions = [];
	// 根据工具类型设置不同的事件监听逻辑
	if (type === 'coordinate') {
		handler.setInputAction((event: any) => {
			const cartesian = getCartesian(event.position, viewer);
			if (cartesian) {
				const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
				coordResult.value = {
					lon: Cesium.Math.toDegrees(cartographic.longitude),
					lat: Cesium.Math.toDegrees(cartographic.latitude),
					alt: cartographic.height || 0
				};
				const entity = viewer.entities.add({
					position: cartesian,
					point: { color: Cesium.Color.RED, pixelSize: 10, outlineColor: Cesium.Color.WHITE, outlineWidth: 2 }
				});
				activeEntities.push(entity);
			}
		}, Cesium.ScreenSpaceEventType.LEFT_CLICK);
	}
	else if (type === 'distance') {
		drawingEntity = viewer.entities.add({
			polyline: {
				positions: new Cesium.CallbackProperty(() => positions, false),
				width: 3,
				material: Cesium.Color.YELLOW,
				clampToGround: true
			}
		});
		activeEntities.push(drawingEntity);
		// 点击添加测距点并更新结果
		handler.setInputAction((event: any) => {
			const cartesian = getCartesian(event.position, viewer);
			if (cartesian) {
				if (positions.length === 0) positions.push(cartesian.clone());
				positions.push(cartesian);
				
				// Update result
				let total = 0;
				for (let i = 0; i < positions.length - 1; i++) {
					total += getDistance(positions[i], positions[i + 1]);
				}
				distResult.value = { total, segments: Math.max(0, positions.length - 2) };
			}
		}, Cesium.ScreenSpaceEventType.LEFT_CLICK);
		// 实时更新最后一个点位置以实现动态测距效果
		handler.setInputAction((event: any) => {
			if (positions.length === 0) return;
			const cartesian = getCartesian(event.endPosition, viewer);
			if (cartesian) {
				positions[positions.length - 1] = cartesian;
				
				let total = 0;
				for (let i = 0; i < positions.length - 1; i++) {
					total += getDistance(positions[i], positions[i + 1]);
				}
				distResult.value = { total, segments: Math.max(0, positions.length - 2) };
			}
		}, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
		// 右键结束测量
		handler.setInputAction(() => {
			positions.pop(); // Remove active floating point
			drawingEntity = null;
			clearHandler();
		}, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
	}
	else if (type === 'area') {
		const dynamicPositions = new Cesium.CallbackProperty(() => {
			return new Cesium.PolygonHierarchy(positions);
		}, false);
		
		drawingEntity = viewer.entities.add({
			polygon: {
				hierarchy: dynamicPositions,
				material: Cesium.Color.CYAN.withAlpha(0.5),
			},
			polyline: {                       //超过2点时追加第一点以闭合边界线
				positions: new Cesium.CallbackProperty(() => positions.concat(positions.length > 2 ? [positions[0]] : []), false),
				width: 3,
				material: Cesium.Color.CYAN
			}
		});
		activeEntities.push(drawingEntity);
		
		handler.setInputAction((event: any) => {
			const cartesian = getCartesian(event.position, viewer);
			if (cartesian) {
				if (positions.length === 0) positions.push(cartesian.clone());
				positions.push(cartesian);
				//计算周长和面积
				let perimeter = 0;
				for (let i = 0; i < positions.length - 1; i++) perimeter += getDistance(positions[i], positions[i + 1]);
				//闭合边界线
				if (positions.length > 2) perimeter += getDistance(positions[positions.length - 1], positions[0]);
				
				areaResult.value = { area: getArea(positions), perimeter, points: positions.length - 1 };
			}
		}, Cesium.ScreenSpaceEventType.LEFT_CLICK);
		// 实时更新最后一个点位置以实现动态面积效果
		handler.setInputAction((event: any) => {
			if (positions.length === 0) return;
			const cartesian = getCartesian(event.endPosition, viewer);
			if (cartesian) {
				positions[positions.length - 1] = cartesian;
				
				let perimeter = 0;
				for (let i = 0; i < positions.length - 1; i++) perimeter += getDistance(positions[i], positions[i + 1]);
				if (positions.length > 2) perimeter += getDistance(positions[positions.length - 1], positions[0]);
				
				areaResult.value = { area: getArea(positions), perimeter, points: positions.length - 1 };
			}
		}, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
		// 右键结束测量
		handler.setInputAction(() => {
			positions.pop(); // Remove active floating point
			drawingEntity = null;
			clearHandler();
		}, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
	}
};

const toggleTool = (val: ToolType) => {
	if (activeTool.value) pauseTool(activeTool.value);
	activeTool.value = activeTool.value === val ? null : val;
};

onUnmounted(() => {
	clearHandler();
});
</script>

<style scoped lang="scss">
.tools {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	padding: 0.6vh 0.65vw 1.2vh;

	.name {
		height: 4vh;
		margin-top: 1.5vh;
		margin-left: 10px;
		text-align: center;
		width: 80%;
		background: url('../assets/images/title.png') no-repeat;
		background-size: cover;
		line-height: 3ch;
		color: aqua;
		font-size: 1.5em;
	}

	.tool-list {
		margin-top: 1.5vh;
		display: flex;
		flex-direction: column;
		gap: 1vh;
		padding: 0 0.35vw;
		overflow-y: auto;
		flex: 1;

		&::-webkit-scrollbar {
			width: 4px;
		}

		&::-webkit-scrollbar-thumb {
			background: rgba(39, 244, 255, 0.4);
			border-radius: 4px;
		}
	}

	.tool-card {
		width: 100%;
		min-height: 7vh;
		padding: 0.95vh 0.7vw;
		border-radius: 10px;
		border: 1px solid rgba(65, 198, 255, 0.35);
		background: linear-gradient(135deg, rgba(2, 35, 143, 0.75), rgba(5, 88, 182, 0.5));
		color: #8cecff;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		transition: all 0.25s ease;
		flex-shrink: 0;

		&:hover {
			border-color: rgba(126, 229, 255, 0.9);
			box-shadow: 0 0 14px rgba(26, 165, 255, 0.45);
			transform: translateY(-2px);
		}

		&.active {
			color: #f0fdff;
			border-color: rgba(39, 244, 255, 0.95);
			background: linear-gradient(135deg, rgba(10, 86, 206, 0.95), rgba(8, 156, 236, 0.7));
			box-shadow: 0 0 16px rgba(28, 193, 255, 0.55);
		}
	}

	.tool-title {
		font-size: 1.08em;
		letter-spacing: 0.4px;
	}

	.tool-desc {
		margin-top: 0.45vh;
		font-size: 0.88em;
		color: rgba(176, 241, 255, 0.88);
	}

	.tool-panel-wrapper {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		
		&.is-open {
			grid-template-rows: 1fr;
		}
	}

	.tool-panel {
		overflow: hidden;
		border-radius: 12px;
		border: 1px solid rgba(86, 204, 255, 0.45);
		background: linear-gradient(180deg, rgba(3, 33, 131, 0.52), rgba(2, 20, 93, 0.38));
		display: flex;
		flex-direction: column;
		box-shadow: inset 0 0 14px rgba(10, 112, 196, 0.22);
		margin-top: 0;
	}

	.panel-head {
		height: 5.2vh;
		padding: 0 0.75vw;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid rgba(85, 200, 255, 0.25);
	}

	.panel-name {
		color: #96eaff;
		font-size: 1.05em;
		letter-spacing: 0.6px;
	}

	.panel-tag {
		padding: 0.2vh 0.45vw;
		border-radius: 999px;
		border: 1px solid rgba(128, 233, 255, 0.8);
		color: #d7fbff;
		font-size: 0.76em;
		background: rgba(11, 126, 201, 0.45);
	}

	.panel-body {
		flex: 1;
		min-height: 0;
		padding: 1.1vh 0.7vw;
		display: flex;
		flex-direction: column;
	}

	.panel-hint {
		padding: 0.8vh 0.55vw;
		border-radius: 8px;
		border: 1px dashed rgba(106, 215, 255, 0.45);
		background: rgba(10, 58, 156, 0.35);
		color: #a6efff;
		font-size: 0.9em;
		line-height: 1.45;
	}

	.action-row {
		margin-top: 1.1vh;
		display: flex;
		gap: 0.5vw;
	}

	.action-btn {
		flex: 1;
		height: 3.8vh;
		border-radius: 8px;
		border: 1px solid rgba(115, 229, 255, 0.58);
		background: rgba(8, 111, 198, 0.55);
		color: #ecfcff;
		font-size: 0.9em;
		cursor: pointer;
		transition: all 0.25s;

		&:hover {
			background: rgba(15, 148, 224, 0.75);
			box-shadow: 0 0 10px rgba(38, 176, 255, 0.45);
		}

		&.primary {
			background: rgba(13, 163, 223, 0.7);
		}

		&.danger {
			background: rgba(191, 44, 98, 0.55);
			border-color: rgba(255, 148, 190, 0.5);
		}
	}

	.result-box {
		margin-top: 1.2vh;
		border-radius: 10px;
		border: 1px solid rgba(96, 210, 255, 0.32);
		background: rgba(1, 42, 129, 0.32);
		padding: 0.95vh 0.6vw;
		flex: 1;
		min-height: 0;
	}

	.result-title {
		color: #86e9ff;
		font-size: 0.98em;
		padding-bottom: 0.55vh;
		border-bottom: 1px solid rgba(80, 198, 255, 0.24);
	}

	.result-content {
		margin-top: 1vh;
		display: flex;
		flex-direction: column;
		gap: 0.8vh;
	}

	.result-line {
		padding: 0.7vh 0.48vw;
		border-radius: 8px;
		border: 1px solid rgba(88, 205, 255, 0.28);
		background: linear-gradient(135deg, rgba(4, 58, 145, 0.5), rgba(4, 91, 170, 0.36));
		color: #d9f9ff;
		font-size: 0.9em;
	}
}
</style>