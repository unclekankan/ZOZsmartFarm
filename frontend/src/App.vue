<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import axios from 'axios'
import * as Cesium from 'cesium'
import login from './pages/Login.vue'
import Home from './pages/Home.vue'

const cesiumContainer = ref(null)
const viewerRef = ref(null)
const buildings = ref([])
const selectedBuilding = ref(null)
const searchText = ref('')
const infoMessage = ref('')

let clickHandler

const initialCamera = {
  destination: Cesium.Cartesian3.fromDegrees(116.3914, 39.9074, 2200),
  orientation: {
    heading: Cesium.Math.toRadians(0),
    pitch: Cesium.Math.toRadians(-50),
    roll: 0
  }
}

const createBuildingEntities = () => {
  if (!viewerRef.value) return

  buildings.value.forEach((item) => {
    const entity = viewerRef.value.entities.add({
      name: item.name,
      position: Cesium.Cartesian3.fromDegrees(item.longitude, item.latitude, item.height),
      point: {
        pixelSize: 13,
        color: Cesium.Color.fromCssColorString('#ff7043'),
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        heightReference: Cesium.HeightReference.NONE
      },
      label: {
        text: item.name,
        font: '15px sans-serif',
        fillColor: Cesium.Color.WHITE,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        outlineWidth: 2,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -18),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 5000)
      }
    })

    entity.campusInfo = item
  })
}

const bindMapClick = () => {
  if (!viewerRef.value) return

  clickHandler = new Cesium.ScreenSpaceEventHandler(viewerRef.value.scene.canvas)
  clickHandler.setInputAction((movement) => {
    const picked = viewerRef.value.scene.pick(movement.position)

    if (Cesium.defined(picked) && picked.id && picked.id.campusInfo) {
      selectedBuilding.value = picked.id.campusInfo
      infoMessage.value = `已选中: ${picked.id.campusInfo.name}`
      viewerRef.value.flyTo(picked.id, {
        duration: 1.2,
        offset: new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-35), 900)
      })
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
}

const loadBuildings = async () => {
  const { data } = await axios.get('/api/buildings')
  buildings.value = data
  createBuildingEntities()
}

const searchAndFly = async () => {
  const name = searchText.value.trim()
  if (!name) {
    infoMessage.value = '请输入建筑名称后再搜索。'
    return
  }

  try {
    const { data } = await axios.get('/api/buildings/search', { params: { name } })
    selectedBuilding.value = data
    infoMessage.value = `已定位到: ${data.name}`

    viewerRef.value.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(data.longitude, data.latitude, 1400),
      orientation: {
        heading: Cesium.Math.toRadians(0),
        pitch: Cesium.Math.toRadians(-45),
        roll: 0
      },
      duration: 1.5
    })
  } catch (_err) {
    infoMessage.value = '未找到该建筑，请检查输入名称。'
  }
}

onMounted(async () => {
  viewerRef.value = new Cesium.Viewer(cesiumContainer.value, {
    animation: false,
    timeline: false,
    geocoder: false,
    sceneModePicker: false,
    baseLayerPicker: false,
    homeButton: false,
    navigationHelpButton: false,
    fullscreenButton: false,
    terrainProvider: new Cesium.EllipsoidTerrainProvider()
  })

  viewerRef.value.camera.flyTo({ ...initialCamera, duration: 0.1 })

  try {
    await loadBuildings()
    bindMapClick()
    infoMessage.value = '地图已加载，点击校园建筑点查看详情。'
  } catch (_err) {
    infoMessage.value = '数据加载失败，请确认后端服务已启动。'
  }
})

onUnmounted(() => {
  if (clickHandler) {
    clickHandler.destroy()
  }
  if (viewerRef.value) {
    viewerRef.value.destroy()
  }
})
</script>

<template>
  <!-- <div class="page-shell">
    <header class="top-bar fade-in">
      <div>
        <h1>智慧校园 WebGIS</h1>
        <p>Vue3 + Cesium + Express</p>
      </div>
      <div class="search-panel">
        <input
          v-model="searchText"
          type="text"
          placeholder="输入建筑名称，例如: 图书馆"
          @keyup.enter="searchAndFly"
        />
        <button @click="searchAndFly">定位并飞行</button>
      </div>
    </header>

    <main class="map-layout">
      <section ref="cesiumContainer" class="map-canvas slide-in"></section>

      <aside class="info-card slide-in-delay">
        <h2>建筑详情</h2>
        <p class="message">{{ infoMessage || '等待交互...' }}</p>

        <div v-if="selectedBuilding" class="detail-list">
          <p><strong>名称:</strong> {{ selectedBuilding.name }}</p>
          <p><strong>类型:</strong> {{ selectedBuilding.category }}</p>
          <p><strong>描述:</strong> {{ selectedBuilding.description }}</p>
          <p><strong>经纬度:</strong> {{ selectedBuilding.longitude }}, {{ selectedBuilding.latitude }}</p>
          <p><strong>管理单位:</strong> {{ selectedBuilding.manager }}</p>
          <p><strong>联系电话:</strong> {{ selectedBuilding.phone }}</p>
        </div>
      </aside>
    </main>
  </div> -->
  <Home/>
</template>
<style>
</style>