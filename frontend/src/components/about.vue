<template>
	<div class="about">
		<div class="name">关于项目</div>

		<div class="content-scroll">
			<section class="panel intro-panel">
				<div class="panel-title">项目简介</div>
				<p class="paragraph">
					这是我的第一个 WebGIS 项目，面向智慧农业场景，目标是将地块、设备、环境数据与空间可视化能力结合，
					构建一个可用于展示、查询、分析和辅助决策的一体化平台。
				</p>
			</section>

			<section class="panel">
				<div class="panel-title">技术栈</div>
				<div class="tags">
					<span class="tag">Vue 3</span>
					<span class="tag">TypeScript</span>
					<span class="tag">Cesium</span>
					<span class="tag">Element Plus</span>
					<span class="tag">ECharts</span>
					<span class="tag">Node.js</span>
					<span class="tag">Express</span>
					<span class="tag">MySQL</span>
				</div>
			</section>

			<section class="panel">
				<div class="panel-title">系统结构</div>
				<div class="list-card">
					<div class="list-item">
						<span class="label">前端层</span>
						<span class="value">Vue + TS 负责页面组织、状态管理与交互流程。</span>
					</div>
					<div class="list-item">
						<span class="label">地图引擎</span>
						<span class="value">Cesium 负责三维地球、地块可视化与空间分析承载。</span>
					</div>
					<div class="list-item">
						<span class="label">可视化层</span>
						<span class="value">ECharts 展示统计图表，支持对比和趋势分析。</span>
					</div>
					<div class="list-item">
						<span class="label">后端层</span>
						<span class="value">Node + Express 提供接口，MySQL 存储业务与空间关联数据。</span>
					</div>
				</div>
			</section>

			<section class="panel">
				<div class="panel-title">当前功能</div>
				<div class="feature-grid">
					<div class="feature-item">
						<div class="feature-name">地图与图层展示</div>
						<div class="feature-desc">支持不同底图与场景切换，统一大屏风格。</div>
					</div>
					<div class="feature-item">
						<div class="feature-name">天气与工具交互</div>
						<div class="feature-desc">提供天气控制、距离/面积/坐标等工具页面。</div>
					</div>
					<div class="feature-item">
						<div class="feature-name">查询与分析面板</div>
						<div class="feature-desc">支持关键词查询、指标对比与分析模块扩展。</div>
					</div>
					<div class="feature-item">
						<div class="feature-name">图表统计能力</div>
						<div class="feature-desc">通过 ECharts 展示报警、趋势、长势等指标信息。</div>
					</div>
				</div>
			</section>

			<section class="panel">
				<div class="panel-title">项目目标</div>
				<p class="paragraph">
					下一步将继续完善地图空间分析与后端数据联动能力，逐步实现从“可视化展示”到“业务决策支撑”的升级，
					让平台具备更高的实用价值和可扩展性。
				</p>
			</section>
		</div>
	</div>
</template>

<script lang="ts" setup>
</script>

<style scoped lang="scss">
.about {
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

	.content-scroll {
		margin-top: 1.2vh;
		padding: 0 0.3vw;
		display: flex;
		flex-direction: column;
		gap: 1vh;
		overflow-y: auto;
		min-height: 0;
		flex: 1;

		&::-webkit-scrollbar {
			width: 4px;
		}

		&::-webkit-scrollbar-thumb {
			background: rgba(98, 202, 255, 0.6);
			border-radius: 6px;
		}
	}

	.panel {
		border-radius: 12px;
		border: 1px solid rgba(84, 203, 255, 0.34);
		background: linear-gradient(180deg, rgba(3, 34, 130, 0.52), rgba(2, 21, 96, 0.34));
		box-shadow: inset 0 0 14px rgba(0, 113, 195, 0.22);
		padding: 1vh 0.62vw;
	}

	.intro-panel {
		border-color: rgba(116, 221, 255, 0.58);
	}

	.panel-title {
		color: #89ebff;
		font-size: 1.02em;
		border-left: 3px solid rgba(64, 226, 255, 0.95);
		padding-left: 0.42vw;
		letter-spacing: 0.4px;
	}

	.paragraph {
		margin-top: 0.75vh;
		color: #d4f7ff;
		line-height: 1.65;
		font-size: 0.92em;
	}

	.tags {
		margin-top: 0.8vh;
		display: flex;
		flex-wrap: wrap;
		gap: 0.6vh 0.4vw;
	}

	.tag {
		padding: 0.32vh 0.44vw;
		border-radius: 999px;
		border: 1px solid rgba(122, 230, 255, 0.65);
		background: rgba(10, 114, 193, 0.45);
		color: #e5fcff;
		font-size: 0.82em;
	}

	.list-card {
		margin-top: 0.82vh;
		display: flex;
		flex-direction: column;
		gap: 0.65vh;
	}

	.list-item {
		border-radius: 8px;
		border: 1px solid rgba(90, 207, 255, 0.26);
		background: linear-gradient(135deg, rgba(5, 57, 143, 0.48), rgba(2, 92, 174, 0.32));
		padding: 0.65vh 0.48vw;
		display: flex;
		flex-direction: column;
		gap: 0.35vh;
	}

	.label {
		color: #9cf0ff;
		font-size: 0.88em;
	}

	.value {
		color: #defbff;
		font-size: 0.85em;
		line-height: 1.4;
	}

	.feature-grid {
		margin-top: 0.82vh;
		display: grid;
		grid-template-columns: 1fr;
		gap: 0.75vh;
	}

	.feature-item {
		border-radius: 8px;
		border: 1px solid rgba(85, 205, 255, 0.3);
		background: rgba(7, 74, 161, 0.36);
		padding: 0.68vh 0.5vw;
	}

	.feature-name {
		color: #c3f6ff;
		font-size: 0.9em;
	}

	.feature-desc {
		margin-top: 0.35vh;
		color: #dffbff;
		opacity: 0.9;
		font-size: 0.82em;
		line-height: 1.45;
	}
}
</style>