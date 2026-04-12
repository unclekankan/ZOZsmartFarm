<template>
	<section class="plot-card">
		<header class="plot-header">
			<div class="title-wrap">
				<h3 class="title">地块信息</h3>
				<p class="sub-title">Plot Information</p>
			</div>
			<span class="status-tag" :class="`status-${displayData.status}`">
				{{ statusTextMap[displayData.status] }}
			</span>
		</header>

		<div class="summary-panel">
			<div class="plot-name">{{ displayData.name }}</div>
			<div class="plot-meta">
				<span>地块编号：{{ displayData.code }}</span>
				<span>所属基地：{{ displayData.baseName }}</span>
			</div>
		</div>

		<div class="grid-info">
			<article class="info-block">
				<div class="block-title">基础信息</div>
				<div class="info-list">
					<div class="info-line">
						<span class="line-label">面积</span>
						<span class="line-value">{{ displayData.area }} 亩</span>
					</div>
					<div class="info-line">
						<span class="line-label">作物</span>
						<span class="line-value">{{ displayData.crop }}</span>
					</div>
				</div>
			</article>

			<article class="info-block">
				<div class="block-title">监测指标</div>
				<div class="info-list">
					<div class="info-line">
						<span class="line-label">土壤湿度</span>
						<span class="line-value">{{ displayData.moisture }}%</span>
					</div>
					<div class="info-line">
						<span class="line-label">土壤温度</span>
						<span class="line-value">{{ displayData.temperature }}℃</span>
					</div>
				</div>
			</article>
		</div>

		<div class="footer-line">
			<span>更新时间：{{ displayData.updateTime }}</span>
		</div>
	</section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSenceStore } from '../stores'

export type PlotStatus = 'normal' | 'warning' | 'critical'

export type PlotInfo = {
	id: number
	name: string
	code: string
	baseName: string
	area: number
	crop: string
	moisture: number
	temperature: number
	npk: string
	status: PlotStatus
	updateTime: string
}

export type PlotGeoProperties = {
	type: 'plot'
	base_name: string
	plot_id: string
	name: string
	area_mu: number
	crop: string
	soil_humidity: number
	temperature: number
	radius_m: number
}

// const props = defineProps<{
// 	data?: PlotInfo | PlotGeoProperties
// }>()

const senceStore = useSenceStore()

const defaultData: PlotInfo = {
	id: 6,
	name: '双江花岩基地-6号',
	code: 'SH-06',
	baseName: '双江花岩生态农业区',
	area: 9.0,
	crop: '蔬菜',
	moisture: 73,
	temperature: 23.0,
	npk: '--',
	status: 'normal',
	updateTime: '2026-04-11 14:25'
}

const getStatusByHumidity = (humidity: number): PlotStatus => {
	if (humidity < 60 || humidity > 80) return 'critical'
	if (humidity < 65 || humidity > 75) return 'warning'
	return 'normal'
}

// const normalizePlotData = (value?: PlotInfo | PlotGeoProperties): PlotInfo => {
// 	if (!value) {
// 		return defaultData			
// 	}

// 	if ('plot_id' in value) {
// 		return {
// 			id: Number.parseInt(value.plot_id.split('-')[1] ?? '0', 10),
// 			name: value.name,
// 			code: value.plot_id,
// 			baseName: value.base_name,
// 			area: value.area_mu,
// 			crop: value.crop,
// 			moisture: value.soil_humidity,
// 			temperature: value.temperature,
// 			npk: '--',
// 			status: getStatusByHumidity(value.soil_humidity),
// 			updateTime: new Date().toLocaleString('zh-CN', { hour12: false })
// 		}
// 	}

// 	return value
// }

const displayData = computed(() => {
	// if (props.data) {
	// 	return normalizePlotData(props.data)
	// }

	if (senceStore.content.name) {
		return {
			id: 0,
			name: senceStore.content.name,
			code: senceStore.content.code,
			baseName: senceStore.content.baseName,
			area: Number(senceStore.content.area || 0),
			crop: senceStore.content.crop,
			moisture: Number(senceStore.content.moisture || 0),
			temperature: Number(senceStore.content.temperature || 0),
			npk: '--',
			status: getStatusByHumidity(Number(senceStore.content.moisture || 0)),
			updateTime: new Date().toLocaleString('zh-CN', { hour12: false })
		}
	}

	return defaultData
})

const statusTextMap: Record<PlotStatus, string> = {
	normal: '正常',
	warning: '预警',
	critical: '告警'
}
</script>

<style scoped lang="scss">
.plot-card {
	width: 100%;
	height: 100%;
	box-sizing: border-box;
	padding: 1vh 0.8vw 1.2vh;
	border-radius: 12px;
	border: 1px solid rgba(98, 214, 255, 0.42);
	background: linear-gradient(160deg, rgba(3, 40, 135, 0.55), rgba(2, 24, 102, 0.42));
	box-shadow: inset 0 0 14px rgba(2, 167, 255, 0.16), 0 0 12px rgba(0, 127, 245, 0.24);
	color: #d9f8ff;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.plot-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding-bottom: 0.7vh;
	border-bottom: 1px solid rgba(109, 228, 255, 0.26);
}

.title-wrap {
	display: flex;
	flex-direction: column;
}

.title {
	margin: 0;
	font-size: 1.08em;
	color: #72e6ff;
	letter-spacing: 0.02em;
}

.sub-title {
	margin: 0.25vh 0 0;
	color: rgba(153, 232, 255, 0.78);
	font-size: 0.76em;
}

.status-tag {
	min-width: 3.8vw;
	padding: 0.3vh 0.45vw;
	border-radius: 999px;
	border: 1px solid transparent;
	font-size: 0.84em;
	text-align: center;
}

.status-normal {
	border-color: rgba(95, 232, 180, 0.5);
	background: rgba(30, 180, 128, 0.24);
	color: #9affd8;
}

.status-warning {
	border-color: rgba(255, 211, 91, 0.6);
	background: rgba(224, 155, 30, 0.2);
	color: #ffe28a;
}

.status-critical {
	border-color: rgba(255, 108, 108, 0.6);
	background: rgba(190, 43, 43, 0.23);
	color: #ffc2c2;
}

.summary-panel {
	margin-top: 0.8vh;
	padding: 0.8vh 0.6vw;
	border-radius: 10px;
	border: 1px solid rgba(90, 207, 255, 0.28);
	background: rgba(0, 28, 105, 0.34);
}

.plot-name {
	font-size: 1.03em;
	color: #ebfcff;
}

.plot-meta {
	display: flex;
	flex-direction: column;
	gap: 0.25vh;
	margin-top: 0.45vh;
	font-size: 0.82em;
	color: rgba(163, 235, 255, 0.86);
}

.grid-info {
	margin-top: 0.9vh;
	display: grid;
	grid-template-columns: 1fr;
	grid-template-rows: 1fr 1fr;
	flex: 1;
	min-height: 0;
	gap: 0.45vw;
}

.info-block {
	display: flex;
	flex-direction: column;
	padding: 0.7vh 0.5vw;
	border-radius: 10px;
	border: 1px solid rgba(82, 198, 255, 0.3);
	background: linear-gradient(180deg, rgba(4, 49, 141, 0.48), rgba(2, 30, 117, 0.35));

	.block-title {
		color: #84ecff;
		font-size: 0.9em;
		margin-bottom: 0.45vh;
	}

	.info-list {
		display: grid;
		grid-template-rows: repeat(auto-fill, minmax(3.6vh, auto));
		gap: 0.45vh;
		flex: 1;
		align-content: start;
	}

	.info-line {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.45vh 0.45vw;
		border-radius: 8px;
		border: 1px solid rgba(96, 208, 255, 0.32);
		background: linear-gradient(135deg, rgba(8, 63, 151, 0.42), rgba(4, 40, 124, 0.3));
	}

	.line-label {
		color: rgba(151, 231, 255, 0.88);
		font-size: 0.82em;
	}

	.line-value {
		color: #e9fcff;
		font-weight: 600;
		font-size: 0.84em;
	}
}

.footer-line {
	margin-top: 0.9vh;
	display: flex;
	justify-content: flex-start;
	align-items: center;
	font-size: 0.78em;
	color: rgba(159, 234, 255, 0.86);
}

@media (max-width: 1440px) {
	.grid-info {
		grid-template-columns: 1fr;
		grid-template-rows: 1fr 1fr;
	}

	.status-tag {
		min-width: 56px;
	}
}
</style>
