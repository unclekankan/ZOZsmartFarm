<template>
	<div class="tools">
		<div class="name">工具</div>

		<div class="tool-list">
			<button
				v-for="item in toolItems"
				:key="item.value"
				type="button"
				class="tool-card"
				:class="{ active: activeTool === item.value }"
				@click="activeTool = item.value"
			>
				<span class="tool-title">{{ item.label }}</span>
				<span class="tool-desc">{{ item.desc }}</span>
			</button>
		</div>

		<div class="tool-panel">
			<div class="panel-head">
				<div class="panel-name">{{ currentTool.label }}</div>
				<div class="panel-tag">页面演示</div>
			</div>

			<div class="panel-body">
				<div class="panel-hint">{{ currentTool.hint }}</div>

				<div class="action-row">
					<button type="button" class="action-btn primary">开始</button>
					<button type="button" class="action-btn">暂停</button>
					<button type="button" class="action-btn danger">清除</button>
				</div>

				<div class="result-box">
					<div class="result-title">结果展示</div>

					<div v-if="activeTool === 'distance'" class="result-content">
						<div class="result-line">总距离：0.00 km</div>
						<div class="result-line">测段数：0</div>
						<div class="result-line">平均段长：0.00 m</div>
					</div>

					<div v-else-if="activeTool === 'area'" class="result-content">
						<div class="result-line">总面积：0.00 m²</div>
						<div class="result-line">边界长度：0.00 m</div>
						<div class="result-line">顶点数量：0</div>
					</div>

					<div v-else class="result-content">
						<div class="result-line">经度：0.000000</div>
						<div class="result-line">纬度：0.000000</div>
						<div class="result-line">高程：0.00 m</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'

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

const activeTool = ref<ToolType>('distance')

const currentTool = computed(() => {
	return toolItems.find((item) => item.value === activeTool.value) ?? toolItems[0]
})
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
		display: grid;
		grid-template-columns: 1fr;
		gap: 1vh;
		padding: 0 0.35vw;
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

	.tool-panel {
		margin-top: 1.2vh;
		border-radius: 12px;
		border: 1px solid rgba(86, 204, 255, 0.45);
		background: linear-gradient(180deg, rgba(3, 33, 131, 0.52), rgba(2, 20, 93, 0.38));
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		box-shadow: inset 0 0 14px rgba(10, 112, 196, 0.22);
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