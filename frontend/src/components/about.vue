<template>
	<div :class="['about', senceStore.mode === '2D' ? 'mode-2D' : 'mode-3D']">
		<div class="name">切换视图</div>

		<div class="mode-toggle" role="group" aria-label="地图视图切换">
			<button
				:class="['mode-btn', { active: senceStore.mode === '2D' }]"
				aria-pressed="false"
				@click="setMode('2D')"
			>
				2D
			</button>

			<button
				:class="['mode-btn', { active: senceStore.mode === '3D' }]"
				aria-pressed="false"
				@click="setMode('3D')"
			>
				3D
			</button>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useSenceStore } from '../stores'
const senceStore = useSenceStore()
function setMode(m: '2D' | '3D') {
	senceStore.setMode(m)
}
</script>

<style scoped lang="scss">
.about {
	width: 100%;
	height: 100%;
	padding: 1vh 1vw;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0.9rem;

	/* 名称卡片：更低调的玻璃质感 */
	.name {
		width: 94%;
		padding: 0.5rem 0.8rem;
		text-align: center;
		border-radius: 10px;
		background: linear-gradient(180deg, rgba(6, 30, 80, 0.18), rgba(6, 30, 80, 0.08));
		border: 1px solid rgba(120, 200, 255, 0.06);
		color: #bff6ff;
		font-size: 1.02rem;
		font-weight: 600;
		box-shadow: 0 6px 18px rgba(4, 18, 50, 0.18);
		backdrop-filter: blur(6px) saturate(120%);
	}

	/* 切换容器：柔和背景与内边距，使按钮更像控件组 */
	.mode-toggle {
		display: inline-flex;
		gap: 12px;
		padding: 0.25rem;
		border-radius: 999px;
		background: rgba(255,255,255,0.02);
		border: 1px solid rgba(255,255,255,0.02);
	}

	/* 按钮样式：更大、更友好的触控区域，清晰的 active/focus 效果 */
	.mode-btn {
		min-width: 88px;
		padding: 0.56rem 1.2rem;
		border-radius: 10px;
		border: 1px solid rgba(8,100,170,0.18);
		background: linear-gradient(180deg, rgba(10,110,210,0.94), rgba(6,70,150,0.9));
		color: #ffffff;
		font-size: 1.08rem;
		font-weight: 700;
		cursor: pointer;
		transition: transform 120ms ease, box-shadow 160ms ease, background 160ms ease;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 6px 18px rgba(4,20,50,0.28);
	}

	.mode-btn:hover {
		transform: translateY(-3px);
	}

	.mode-btn:focus {
		outline: 2px solid rgba(16, 9, 224, 0.26);
		background: rgba(36, 3, 228, 0.04);
		outline-offset: 3px;
	}

	.mode-btn.active {
		background: linear-gradient(180deg, rgba(20,155,255,1), rgba(8,95,200,1));
		box-shadow: 0 14px 36px rgba(6,50,110,0.34);
		transform: translateY(-2px) scale(1.03);
		color: #fff;
	}

	/* 强化选中视觉：发光环、内阴影与边框高光 */
	.mode-btn.active {
		position: relative;
		z-index: 2;
		border: 1px solid rgba(255,255,255,0.12);
		box-shadow: 0 14px 36px rgba(6,50,110,0.34), inset 0 -4px 10px rgba(255,255,255,0.03);
	}

	.mode-btn.active::after {
		content: '';
		position: absolute;
		left: -8px;
		top: -8px;
		right: -8px;
		bottom: -8px;
		border-radius: 14px;
		background: radial-gradient(ellipse at center, rgba(20,155,255,0.18) 0%, rgba(20,155,255,0.06) 30%, rgba(20,155,255,0.00) 60%);
		filter: blur(8px);
		z-index: -1;
		pointer-events: none;
	}

	.mode-btn.active:focus {
		outline: none;
		box-shadow: 0 18px 42px rgba(10,120,220,0.28), inset 0 -3px 8px rgba(255,255,255,0.03);
	}

	/* 保留轻微视觉差别的根类（便于扩展） */
	&.mode-2D .name {
		border-left: 4px solid rgba(80,200,255,0.22);
	}

	&.mode-3D .name {
		border-left: 4px solid rgba(10,140,220,0.28);
	}
}
</style>