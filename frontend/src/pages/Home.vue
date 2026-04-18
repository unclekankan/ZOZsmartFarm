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
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as Cesium from 'cesium'
import top from '../components/top.vue'
import left from '../components/left.vue'
import right from '../components/right.vue'
import { useSenceStore } from '../stores/index'
const senceStore = useSenceStore()
declare global {
  interface Window {
    CESIUM_BASE_URL: string
  }
}

const DESIGN_WIDTH = 1920
const DESIGN_HEIGHT = 1080

const screenRef = ref<HTMLElement | null>(null)
let viewer: Cesium.Viewer | null = null
let clickHandler: Cesium.ScreenSpaceEventHandler | null = null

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

onMounted( async () => {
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
    navigationHelpButton: false,
    //添加地形
    // terrainProvider: await Cesium.createWorldTerrainAsync(),
  })
 senceStore.setViewer(viewer);
viewer.camera.setView({
  destination: Cesium.Cartesian3.fromDegrees(104.675, 30.0935, 60000),
  orientation: {
    heading: Cesium.Math.toRadians(90),
    pitch: Cesium.Math.toRadians(-25),
    roll: Cesium.Math.toRadians(0)
  },
});
// 加载潼南GeoJSON数据
  const dataSource = await Cesium.GeoJsonDataSource.load('http://127.0.0.1:8000/api/borders', {
  stroke: Cesium.Color.RED,
  fill: Cesium.Color.TRANSPARENT,
  strokeWidth: 2
});
viewer.dataSources.add(dataSource);
dataSource.entities.values.forEach((entity) => {
  if (entity.polygon) {
    entity.polygon.outlineWidth = new Cesium.CallbackProperty(() => 2, false);
    entity.polygon.extrudedHeight = 50; // 设置挤压高度，形成3D效果
    entity.polygon.material = Cesium.Color.PINK.withAlpha(0.2);
  }
})
// 加载地块GeoJSON数据
const lotDataSource = await Cesium.GeoJsonDataSource.load('http://127.0.0.1:8000/api/feature', {
  stroke: Cesium.Color.YELLOW,
  fill: Cesium.Color.TRANSPARENT,
  strokeWidth: 2,markerColor: Cesium.Color.TRANSPARENT, // 点标记完全透明
});
viewer.dataSources.add(lotDataSource);
//图元加载函数
function addCylinderPrimitive(viewer:any, position: any, radius: number, height: number, color: Cesium.Color, properties: any) {
  // 将经纬度坐标转换为笛卡尔坐标
  const center = Cesium.Cartesian3.fromDegrees(position.longitude, position.latitude, 0);
  
  // 创建圆柱体几何体（其实是拉伸的椭圆）
  const geometry = new Cesium.EllipseGeometry({
    center: center,
    semiMajorAxis: radius,
    semiMinorAxis: radius,
    height: 0,                    // 底面高度
    extrudedHeight: height,       // 顶面高度
    vertexFormat: Cesium.PerInstanceColorAppearance.VERTEX_FORMAT
  });
  // 创建几何实例，并携带自定义属性（用于点击识别）
  const instance = new Cesium.GeometryInstance({
    geometry: geometry,
    attributes: {
      color: Cesium.ColorGeometryInstanceAttribute.fromColor(color)
    },
    id: { properties: properties }   // 存储地块属性，供拾取时使用
  });
  
  // 创建外观（半透明带轮廓）
  const appearance = new Cesium.PerInstanceColorAppearance({
    flat: false,
    translucent: true,
    closed: true
  });
  
  const primitive = new Cesium.Primitive({
    geometryInstances: instance,
    appearance: appearance,
    asynchronous: false
  });
  
  viewer.scene.primitives.add(primitive);
  return primitive;
}
// 创建随机闪烁材质的函数
function createRandomBlinkingMaterial(frequency = 2.0,color = Cesium.Color.RED) {
  let lastIndex = -1;
  const colors = [color,Cesium.Color.WHEAT];
  return new Cesium.ColorMaterialProperty(
    new Cesium.CallbackProperty(() => {
      const now = Date.now();
      const periodMs = 1000 / frequency; // 每次变化的间隔毫秒
      const index = Math.floor(now / periodMs) % colors.length;
      if (index !== lastIndex) {
        lastIndex = index;
      }
      return colors[index];
    }, false)
  );
}
lotDataSource.entities.values.forEach((entity) =>{
  
  if(entity.properties && entity.properties.type.getValue() === 'plot'){
    let baseColor
    switch (entity.properties.crop.getValue()) {
      case '水稻': baseColor = Cesium.Color.LIME; break;
      case '蔬菜': baseColor = Cesium.Color.YELLOW; break;
      case '玉米': baseColor = Cesium.Color.ORANGE; break;
      case '柑橘': baseColor = Cesium.Color.GOLD; break;
      case '柠檬': baseColor = Cesium.Color.YELLOWGREEN; break;
      default: baseColor = Cesium.Color.GRAY;
    }
    const cartographic = Cesium.Cartographic.fromCartesian(entity.position.getValue());
    const longitude = Cesium.Math.toDegrees(cartographic.longitude);
    const latitude = Cesium.Math.toDegrees(cartographic.latitude);
    const positionObj = { longitude, latitude };
    addCylinderPrimitive(viewer, positionObj, 100, 100, baseColor, entity.properties)
    viewer?.entities.add({
    position: entity.position,
    billboard: {
      image: `/images/${entity.properties.crop.getValue()}.jpg`, // 根据作物类型选择不同的图标
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      scale: 0.1,
      distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 10000),
      pixelOffset: new Cesium.Cartesian2(0, -50)
    },
    properties: entity.properties
  })
  }
  else if(entity.properties && entity.properties.type.getValue() === 'base_boundary'){
    const baseName = entity.properties.base_name?.getValue() || '';
    let fillColor;
    switch (baseName) {
      case '玉溪米心农业基地': fillColor = Cesium.Color.LIGHTSEAGREEN.withAlpha(0.8); break;
      case '宝龙古溪北部农业区': fillColor = Cesium.Color.CORNFLOWERBLUE.withAlpha(0.8); break;
      case '上和龙形生态农业区': fillColor = Cesium.Color.MEDIUMSEAGREEN.withAlpha(0.8); break;
      case '崇龛花岩粮油基地': fillColor = Cesium.Color.SANDYBROWN.withAlpha(0.8); break;
      case '柏梓崇龛柠檬特色基地': fillColor = Cesium.Color.ROSYBROWN.withAlpha(0.8); break;
      case '寿桥小渡生态农业区': fillColor = Cesium.Color.PALEVIOLETRED.withAlpha(0.8); break;
      case '太安柏梓南片农业区': fillColor = Cesium.Color.PLUM.withAlpha(0.8); break;
      case  '双江花岩生态农业区': fillColor = Cesium.Color.LIGHTPINK.withAlpha(0.8); break;
      default: fillColor = Cesium.Color.GRAY.withAlpha(0.2);
    }
      if (entity.polygon) {
        entity.polygon.material = Cesium.Color.TRANSPARENT;
        entity.polygon.outlineColor = fillColor;
        entity.polygon.outlineWidth = new Cesium.CallbackProperty(() => 2, false);
      }
  }
})
// 抓取鼠标点击事件
clickHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
clickHandler.setInputAction((movement: any) => {
  const pickedObject = (viewer as { scene: { pick: (pos: any) => any } }).scene.pick(movement.position)
  if (!Cesium.defined(pickedObject)) {
    return
  }
  console.log(pickedObject);
  
  // Cesium 的拾取结果字段是 primitive（小写），不是 Primitive
  const pickedPrimitive = (pickedObject as any).primitive
  if (pickedPrimitive instanceof Cesium.Primitive && pickedObject.id && !pickedObject.id.id) {
    const sestatus = ()=>{
      const moisture = pickedObject.id.properties.soil_humidity?.getValue() || 0
      if(moisture < 30) return 'critical'
      else if(moisture < 60) return 'warning'
      else return 'normal'
    }
    senceStore.setContent({
      name: pickedObject.id.properties.name?.getValue() || '未知地块',
      crop: pickedObject.id.properties.crop?.getValue() || '未知作物',
      area: pickedObject.id.properties.area_mu?.getValue() || '未知面积',
      baseName: pickedObject.id.properties.base_name?.getValue() || '未知基地',
      code: pickedObject.id.properties.plot_id?.getValue() || '未知ID',
      moisture: pickedObject.id.properties.soil_humidity?.getValue() || '未知湿度',
      temperature: pickedObject.id.properties.temperature?.getValue() || '未知温度',
      status: sestatus()
    })
    senceStore.scence = 0
  }
}, Cesium.ScreenSpaceEventType.LEFT_CLICK)

// 固定视角
// const controller = viewer.scene.screenSpaceCameraController;
// controller.enableRotate = false;
// controller.enableZoom = false;
// controller.enableTilt = false;
// controller.enableTranslate = false;
  window.addEventListener('resize', updateScreenScale)
  //
})
// watch(()=>senceStore.content.status,(newstatus)=>{})
watch(()=> senceStore.location, (newLocation) => {
  if (viewer && newLocation) {
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(newLocation[1], newLocation[0], 5000),
      orientation: {
        heading: Cesium.Math.toRadians(90),
        pitch: Cesium.Math.toRadians(-90),
        roll: Cesium.Math.toRadians(0)
      },
      duration: 2
    })
  }
},{ deep: true })
onUnmounted(() => {
  window.removeEventListener('resize', updateScreenScale)

  if (clickHandler) {
    clickHandler.destroy()
    clickHandler = null
  }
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
