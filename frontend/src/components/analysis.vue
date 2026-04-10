<template>
	<div class="analysis">
		<div class="name">分析</div>

		<div class="analysis-scroll">
			<section class="panel">
				<div class="panel-title">缓冲区分析</div>

				<div class="buffer-row">
					<button
						type="button"
						class="action-btn primary"
						:class="{ active: bufferActive }"
						@click="toggleBufferMode"
					>
						{{ bufferActive ? '退出缓冲区分析' : '缓冲区分析' }}
					</button>
					<input
						v-model.number="bufferRadius"
						class="radius-input"
						type="number"
						min="1"
						placeholder="半径(米)"
					/>
					<button type="button" class="action-btn" @click="createBuffer">
						生成
					</button>
				</div>

				<div class="tip-row">
					{{ bufferTip }}
				</div>

				<div class="buffer-preview">
					<div class="kv-item">
						<span>目标地块</span>
						<span>{{ selectedFeatureName }}</span>
					</div>
					<div class="kv-item">
						<span>缓冲半径</span>
						<span>{{ lastBufferRadius }} m</span>
					</div>
					<div class="kv-item">
						<span>GeoJSON状态</span>
						<span>{{ bufferGeojsonReady ? '已生成' : '未生成' }}</span>
					</div>
				</div>
			</section>

			<section class="panel">
				<div class="panel-title">作物长势对比</div>

				<div class="compare-row">
					<select v-model="plotA" class="selector">
						<option v-for="item in plots" :key="`a-${item}`" :value="item">
							{{ item }}
						</option>
					</select>
					<select v-model="plotB" class="selector">
						<option v-for="item in plots" :key="`b-${item}`" :value="item">
							{{ item }}
						</option>
					</select>
					<button type="button" class="action-btn" @click="updateCompareChart">
						对比
					</button>
				</div>

				<div ref="compareChartRef" class="chart-box"></div>
			</section>

			<section class="panel">
				<div class="panel-title">热力图查看</div>

				<div class="heat-row">
					<button
						type="button"
						class="action-btn"
						:class="{ active: heatmapVisible }"
						@click="toggleHeatmap"
					>
						{{ heatmapVisible ? '隐藏热力图' : '显示热力图' }}
					</button>
					<button type="button" class="action-btn" @click="refreshHeatmapData">
						刷新模拟数据
					</button>
				</div>

				<div class="heat-preview">
					<div class="kv-item">
						<span>状态</span>
						<span>{{ heatmapVisible ? '显示中' : '未显示' }}</span>
					</div>
					<div class="kv-item">
						<span>点位数量</span>
						<span>{{ heatmapPoints.length }}</span>
					</div>
					<div class="kv-item">
						<span>最大权重</span>
						<span>{{ maxHeatWeight }}</span>
					</div>
				</div>
			</section>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import * as echarts from 'echarts'
import type { ECharts, EChartsOption } from 'echarts'

type HeatPoint = {
	lng: number
	lat: number
	weight: number
}

const plots = ['1号地块', '2号地块', '3号地块', '4号地块']
const months = ['1月', '2月', '3月', '4月', '5月', '6月']

const plotA = ref(plots[0])
const plotB = ref(plots[1])

const bufferActive = ref(false)
const bufferRadius = ref(300)
const lastBufferRadius = ref(0)
const selectedFeatureName = ref('未选择')
const bufferGeojsonReady = ref(false)
const bufferTip = ref('点击“缓冲区分析”后，在地图选择地块并输入半径。')

const heatmapVisible = ref(false)
const heatmapPoints = ref<HeatPoint[]>([])

const compareChartRef = ref<HTMLDivElement | null>(null)
let compareChart: ECharts | null = null

const getRandomSeries = () => {
	return months.map(() => Number((Math.random() * 25 + 55).toFixed(1)))
}

const compareData = ref({
	a: getRandomSeries(),
	b: getRandomSeries()
})

const maxHeatWeight = computed(() => {
	if (!heatmapPoints.value.length) {
		return 0
	}

	return Math.max(...heatmapPoints.value.map((item) => item.weight))
})

const toggleBufferMode = () => {
	bufferActive.value = !bufferActive.value

	if (bufferActive.value) {
		selectedFeatureName.value = '2号地块'
		bufferTip.value = '已激活：请在地图点击目标地块，然后输入半径并点击生成。'
		return
	}

	bufferTip.value = '已退出缓冲区分析模式。'
}

const createBuffer = () => {
	if (!bufferActive.value) {
		bufferTip.value = '请先点击“缓冲区分析”进入分析模式。'
		return
	}

	if (!bufferRadius.value || bufferRadius.value <= 0) {
		bufferTip.value = '请输入有效半径（米）。'
		return
	}

	lastBufferRadius.value = bufferRadius.value
	bufferGeojsonReady.value = true
	bufferTip.value = `已生成 ${selectedFeatureName.value} 的 ${bufferRadius.value} 米缓冲区。`
}

const getCompareOption = (): EChartsOption => {
	return {
		tooltip: { trigger: 'axis' },
		legend: {
			top: 8,
			textStyle: { color: '#dff8ff' },
			data: [plotA.value, plotB.value]
		},
		grid: { top: 50, left: 35, right: 20, bottom: 28 },
		xAxis: {
			type: 'category',
			data: months,
			axisLine: { lineStyle: { color: '#65cfff' } },
			axisLabel: { color: '#a8eaff' }
		},
		yAxis: {
			type: 'value',
			name: '综合长势指数',
			nameTextStyle: { color: '#c7f5ff' },
			axisLine: { lineStyle: { color: '#65cfff' } },
			axisLabel: { color: '#a8eaff' },
			splitLine: { lineStyle: { color: 'rgba(130, 209, 255, 0.2)' } }
		},
		series: [
			{
				name: plotA.value,
				type: 'line',
				smooth: true,
				data: compareData.value.a,
				lineStyle: { width: 3, color: '#49d6ff' },
				itemStyle: { color: '#49d6ff' },
				areaStyle: { color: 'rgba(73, 214, 255, 0.2)' }
			},
			{
				name: plotB.value,
				type: 'line',
				smooth: true,
				data: compareData.value.b,
				lineStyle: { width: 3, color: '#8a8bff' },
				itemStyle: { color: '#8a8bff' },
				areaStyle: { color: 'rgba(138, 139, 255, 0.2)' }
			}
		],
		backgroundColor: 'transparent'
	}
}

const updateCompareChart = () => {
	compareData.value = {
		a: getRandomSeries(),
		b: getRandomSeries()
	}

	if (compareChart) {
		compareChart.setOption(getCompareOption(), true)
	}
}

const refreshHeatmapData = () => {
	const points: HeatPoint[] = []

	for (let i = 0; i < 80; i += 1) {
		points.push({
			lng: Number((106.2 + Math.random() * 0.35).toFixed(6)),
			lat: Number((29.2 + Math.random() * 0.25).toFixed(6)),
			weight: Math.floor(Math.random() * 100)
		})
	}

	heatmapPoints.value = points
}

const toggleHeatmap = () => {
	heatmapVisible.value = !heatmapVisible.value

	if (heatmapVisible.value && heatmapPoints.value.length === 0) {
		refreshHeatmapData()
	}
}

const resizeChart = () => {
	compareChart?.resize()
}

onMounted(() => {
	nextTick(() => {
		if (compareChartRef.value) {
			compareChart = echarts.init(compareChartRef.value)
			compareChart.setOption(getCompareOption())
		}
	})

	refreshHeatmapData()
	window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
	window.removeEventListener('resize', resizeChart)
	compareChart?.dispose()
	compareChart = null
})
</script>

<style scoped lang="scss">
.analysis {
	width: 100%;
	height: 100%;
	padding: 0.5vh 0.65vw 1.2vh;
	display: flex;
	flex-direction: column;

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

	.analysis-scroll {
		margin-top: 1.2vh;
		padding: 0 0.25vw;
		display: flex;
		flex-direction: column;
		gap: 1.1vh;
		overflow-y: auto;
		min-height: 0;
		flex: 1;

		&::-webkit-scrollbar {
			width: 4px;
		}

		&::-webkit-scrollbar-thumb {
			background: rgba(103, 201, 255, 0.58);
			border-radius: 6px;
		}
	}

	.panel {
		border-radius: 12px;
		border: 1px solid rgba(90, 205, 255, 0.35);
		background: linear-gradient(180deg, rgba(3, 32, 130, 0.52), rgba(2, 22, 97, 0.36));
		padding: 1vh 0.6vw;
		box-shadow: inset 0 0 14px rgba(0, 120, 208, 0.2);
	}

	.panel-title {
		color: #8cecff;
		font-size: 1.02em;
		border-left: 3px solid rgba(72, 221, 255, 0.95);
		padding-left: 0.42vw;
	}

	.buffer-row,
	.compare-row,
	.heat-row {
		margin-top: 1vh;
		display: flex;
		gap: 0.45vw;
		align-items: center;
	}

	.action-btn {
		height: 3.7vh;
		border-radius: 8px;
		border: 1px solid rgba(111, 230, 255, 0.52);
		background: rgba(6, 116, 197, 0.58);
		color: #e9fdff;
		padding: 0 0.7vw;
		cursor: pointer;
		transition: all 0.25s;

		&:hover {
			background: rgba(13, 151, 225, 0.8);
			box-shadow: 0 0 10px rgba(49, 184, 255, 0.5);
		}

		&.primary {
			background: rgba(9, 163, 221, 0.74);
		}

		&.active {
			border-color: rgba(42, 244, 255, 0.95);
			box-shadow: 0 0 13px rgba(28, 208, 255, 0.58);
		}
	}

	.radius-input,
	.selector {
		flex: 1;
		min-width: 0;
		height: 3.7vh;
		border-radius: 8px;
		border: 1px solid rgba(83, 204, 255, 0.48);
		background: rgba(0, 35, 126, 0.62);
		color: #ddf9ff;
		padding: 0 0.55vw;
		outline: none;

		&:focus {
			border-color: rgba(118, 229, 255, 0.95);
			box-shadow: 0 0 8px rgba(71, 190, 255, 0.38);
		}
	}

	.tip-row {
		margin-top: 0.8vh;
		border-radius: 8px;
		padding: 0.7vh 0.45vw;
		background: rgba(11, 67, 161, 0.42);
		border: 1px dashed rgba(118, 219, 255, 0.4);
		color: #b4efff;
		font-size: 0.86em;
		line-height: 1.4;
	}

	.buffer-preview,
	.heat-preview {
		margin-top: 0.9vh;
		display: flex;
		flex-direction: column;
		gap: 0.6vh;
	}

	.kv-item {
		padding: 0.64vh 0.5vw;
		border-radius: 8px;
		border: 1px solid rgba(90, 208, 255, 0.28);
		background: linear-gradient(135deg, rgba(4, 57, 143, 0.5), rgba(3, 85, 167, 0.3));
		color: #defbff;
		display: flex;
		justify-content: space-between;
		font-size: 0.88em;
	}

	.chart-box {
		width: 100%;
		height: 24vh;
		margin-top: 1vh;
	}
}
</style>