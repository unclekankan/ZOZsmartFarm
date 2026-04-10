<template>
  <div class="container">
    <div ref="screenRef" class="screen">
      <div id="cesiumContainer" class="cesium-container">
        <top class="top" />
        <left class="left" />
        <right class="right" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import * as Cesium from 'cesium'
import top from '../components/top.vue'
import left from '../components/left.vue'
import right from '../components/right.vue'

declare global {
  interface Window {
    CESIUM_BASE_URL: string
  }
}

const DESIGN_WIDTH = 1920
const DESIGN_HEIGHT = 1080

const screenRef = ref<HTMLElement | null>(null)
let viewer: Cesium.Viewer | null = null

const getScale = (width = DESIGN_WIDTH, height = DESIGN_HEIGHT) => {
  const widthScale = window.innerWidth / width
  const heightScale = window.innerHeight / height
  return Math.min(widthScale, heightScale)
}

const updateScreenScale = () => {
  if (!screenRef.value) {
    return
  }

  screenRef.value.style.transform = `scale(${getScale()}) translate(-50%, -50%)`
}

onMounted(() => {
  updateScreenScale()

  Cesium.Ion.defaultAccessToken =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJjNzg5OGE1Mi1mMGYzLTRhNmUtOTM1ZC1iYmU4YzY3OGZmYWEiLCJpZCI6NDA4MjQ5LCJpYXQiOjE3NzQzMzcxNzN9.R2sQiLA-Mv8Xg6XEFnuOwNHoGWxgpFVE2yTthLmWivw'
  window.CESIUM_BASE_URL = '/'

  viewer = new Cesium.Viewer('cesiumContainer', {
    animation: false,
    timeline: false,
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    infoBox: false,
    sceneModePicker: false,
    selectionIndicator: false,
    navigationHelpButton: false
  })

  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(105.939973, 29.678667, 1000),
    orientation: {
      heading: Cesium.Math.toRadians(0),
      pitch: Cesium.Math.toRadians(-45),
      roll: 0
    }
  })

  window.addEventListener('resize', updateScreenScale)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateScreenScale)

  if (viewer && !viewer.isDestroyed()) {
    viewer.destroy()
  }

  viewer = null
})
</script>

<style scoped lang="scss">
.container {
  width: 100vw;
  height: 100vh;

  .screen {
    position: fixed;
    left: 50%;
    top: 50%;
    width: 1920px;
    height: 1080px;
    transform-origin: left top;

    .cesium-container {
      position: relative;
      width: 100%;
      height: 100%;

      .top {
        position: absolute;
        top: 2vh;
        left: 0;
        right: 0;
        z-index: 10;
      }

      .left {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 10;
      }

      .right {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        z-index: 10;
      }
    }
  }
}
</style>
