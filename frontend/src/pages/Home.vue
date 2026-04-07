<template>
<div class="container">
  <div class="screen" ref="screen">
    
    <left class="left"/>
    <div class="cesiumContainer" id="cesiumContainer">
      <top class="top"/>
    </div>
    <right class="right"/>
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

let screen = ref()
onMounted(() => {
  screen.value.style.transform = `scale(${getScale()}) translate(-50%, -50%)`
  Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJjNzg5OGE1Mi1mMGYzLTRhNmUtOTM1ZC1iYmU4YzY3OGZmYWEiLCJpZCI6NDA4MjQ5LCJpYXQiOjE3NzQzMzcxNzN9.R2sQiLA-Mv8Xg6XEFnuOwNHoGWxgpFVE2yTthLmWivw'
  window.CESIUM_BASE_URL = '/';
  const viewer = new Cesium.Viewer('cesiumContainer', {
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
})

// 定义大屏缩放的比例
function getScale(w = 1920, h = 1080) {
  const ww = window.innerWidth / w
  const wh = window.innerHeight / h
  return ww < wh ? ww : wh
}

// 监听视口的变化
window.onresize = () => {
  screen.value.style.transform = `scale(${getScale()}) translate(-50%, -50%)`
}
</script>

<style scoped lang="scss">
.container {
  display: flex;
  width: 100vw;
  height: 100vh;
  background-size: cover;
  .screen {
    display: flex;
    position: fixed;
    width: 1920px;
    height: 1080px;
    left: 50%;
    top: 50%;
    transform-origin: left top;
    .cesiumContainer {
      position: relative;
      width: 100%;
      height: 100%;
      .top{
      position:absolute;
      top: 2vh;
      z-index: 10;
  }
    }
    
  }
}
</style>