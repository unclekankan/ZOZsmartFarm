<template>
  <div class="container">
    <div ref="screenRef" class="screen">
      <div id="cesiumContainer" class="cesium-container" v-show="senceStore.mode == '3D'">
        <top class="top" />
        <left class="left" />
        <right class="right" />
      </div>
      <div id='map' class="cesium-container" v-show="senceStore.mode === '2D'">
        <top class="top" />
        <left class="left" />
        <right class="right" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch ,computed} from 'vue'
import * as Cesium from 'cesium'
import top from '../components/top.vue'
import left from '../components/left.vue'
import right from '../components/right.vue'
import { useSenceStore } from '../stores/index'
import { fromLonLat } from 'ol/proj'
import Map from 'ol/Map'
import View from 'ol/View'
import TileLayer from 'ol/layer/Tile'
import OSM from 'ol/source/OSM'
import XYZ from 'ol/source/XYZ'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import GeoJSON from 'ol/format/GeoJSON'
import { Style, Circle, Fill, Stroke, Icon} from 'ol/style'

const senceStore = useSenceStore()
declare global {
  interface Window {
    CESIUM_BASE_URL: string
  }
}
const DESIGN_WIDTH = 1920
const DESIGN_HEIGHT = 1080
//ol
const vectorSource = new VectorSource()
//潼南数据
const myKey = "f3d29392f79e17190742644052afc5bc"
const TNsource = new VectorSource({
  url: 'http://127.0.0.1:8000/api/borders',
  format: new GeoJSON()
})
const TNLayer = new VectorLayer({
  source: TNsource,
  style: new Style({
    fill: new Fill({
      color: 'rgba(0, 197, 253, 0.2)'
    }),
    stroke: new Stroke({
      color: 'rgba(0, 197, 253, 1)',
      width: 2
    })
  }),
  zIndex: 998
})
//潼南地块数据
const plotSource = new VectorSource({
  url: 'http://127.0.0.1:8000/api/feature',
  format: new GeoJSON()
})
const plotLayer = new VectorLayer({
  source: plotSource,
  style: (feature) => {
    const properties = feature.getProperties()
    let baseColor
    let fillColor
    const sestatus = ()=>{
          const moisture = properties.soil_humidity || 0
          const temperature = properties.temperature || 0
          if(moisture < 30 || temperature > 40) return 'critical'
          else if(moisture < 60 || temperature > 35) return 'warning'
          else return 'normal'
        }
    if (feature.getGeometry()?.getType() === 'Polygon') {
      const baseName = properties.base_name || '未知地块'
       switch (baseName) {
      case '玉溪米心农业基地': fillColor = 'rgba(0, 255, 0, 0.8)'; break;
      case '宝龙古溪北部农业区': fillColor = 'rgba(0, 0, 255, 0.8)'; break;
      case '上和龙形生态农业区': fillColor = 'rgba(0, 255, 0, 0.8)'; break;
      case '崇龛花岩粮油基地': fillColor = 'rgba(255, 165, 0, 0.8)'; break;
      case '柏梓崇龛柠檬特色基地': fillColor = 'rgba(255, 192, 203, 0.8)'; break;
      case '寿桥小渡生态农业区': fillColor = 'rgba(255, 105, 180, 0.8)'; break;
      case '太安柏梓南片农业区': fillColor = 'rgba(138, 43, 226, 0.8)'; break;
      case  '双江花岩生态农业区': fillColor = 'rgba(255, 182, 193, 0.8)'; break;
      default: fillColor = 'rgba(128, 128, 128, 0.2)'; break;
       }
      return new Style({
        fill: new Fill({
          color: 'rgba(0, 197, 253, 0)'
        }),
        stroke: new Stroke({
          color: fillColor,
          width: 1
        })
      })
    } else if (feature.getGeometry()?.getType() === 'Point') {
      if(sestatus() === 'normal'){
         switch (properties.crop){
      case '水稻': baseColor = 'rgb(0, 255, 0)'; break;
      case '蔬菜': baseColor = 'rgb(255, 255, 0)'; break;
      case '玉米': baseColor = 'rgb(255, 165, 0)'; break;
      case '柑橘': baseColor = 'rgb(255, 215, 0)'; break;
      case '柠檬': baseColor = 'rgb(147, 112, 219)'; break;
      default: baseColor = 'rgb(128, 128, 128)'; break;
       }
      }else{
        baseColor = 'rgba(255, 0, 0, 0.5)'
      }
      return new Style({
        image: new Circle({
          radius: 6,
          fill: new Fill({ color: baseColor }),
          stroke: new Stroke({ color: 'rgba(255, 0, 0, 1)', width: 1 })
        })
      })
    }
  },
  zIndex: 999
})
senceStore.myLayer = [plotLayer, TNLayer]; // 将图层实例存储到 Pinia 中
const vectorLayer = new VectorLayer({
  source: vectorSource,
  zIndex: 999
})
//底图图层
const vecLayer = new TileLayer({
  source: new XYZ({
    url: `http://t{0-7}.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${myKey}`
  }),
  name: 'vecLayer',
  visible: true
})
let map = ref<Map | null>(null)
watch(()=> senceStore.location, (newLocation) => { 
  if (map.value && newLocation) {
    map.value.getView().animate({
      center: [newLocation[1], newLocation[0]],
      zoom: 14,
      duration: 1000
    })
  }
},{ deep: true })
const screenRef = ref<HTMLElement | null>(null)
let viewer: Cesium.Viewer | null = null
let clickHandler: Cesium.ScreenSpaceEventHandler | null = null
let intervalId: number | null = null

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
  window.addEventListener('resize', updateScreenScale)
  //ol
  map.value = new Map({
    target: 'map',
    layers: [vecLayer, vectorLayer, TNLayer, plotLayer],
    view: new View({
      center: [105.8, 30.15],
      zoom: 11,
      projection: 'EPSG:4326',
      rotation: Math.PI / 2.5
    })
  })
  senceStore.setOlMap(map.value) // 将地图实例存储到 Pinia 中
  map.value.on('click', (evt) => {
    if(map.value){
      const features = map.value.getFeaturesAtPixel(evt.pixel)
    if (features && features.length > 0 && features[0].getProperties().plot_id) {
      const feature = features[0]
      const properties = feature.getProperties()
      const sestatus = ()=>{
      const moisture = properties.soil_humidity || 0
      const temperature = properties.temperature || 0
      if(moisture < 30 || temperature > 40) return 'critical'
      else if(moisture < 60 || temperature > 35) return 'warning'
      else return 'normal'
    }
    senceStore.setContent({
      name: properties.name|| '未知地块',
      crop: properties.crop || '未知作物',
      area: properties.area_mu || '未知面积',
      baseName: properties.base_name || '未知基地',
      code: properties.plot_id || '未知ID',
      moisture: properties.soil_humidity || '未知湿度',
      temperature: properties.temperature || '未知温度',
      status: sestatus()
    })
      senceStore.scence = 0
    }
    }
  })
  let currentFeature = null; // 记录当前高亮的要素

map.value.on('pointermove', (evt) => {
  if (!map.value) return;
  
  const features = map.value.getFeaturesAtPixel(evt.pixel);
  const hoveredFeature = features && features.length > 0 ? features[0] : null;
  const properties = hoveredFeature?.getProperties();
  const hasCrop = properties?.crop;

  // 鼠标移到不同要素上，才更新样式
  if (hoveredFeature !== currentFeature) {
    // 恢复上一个要素的原样式
    if (currentFeature) {
      currentFeature.setStyle(undefined); // 恢复为默认样式
    }
    
    // 设置新要素的样式
    if (hoveredFeature && hasCrop) {
      const crop = properties.crop;
      const iconStyle = new Style({
        image: new Icon({
          src: `/images/${crop}.jpg`,
          scale: 0.05,
          anchor: [0.5, 1]
        })
      });
      hoveredFeature.setStyle(iconStyle);
      currentFeature = hoveredFeature;
    } else {
      currentFeature = null;
    }
    
    // 改变鼠标样式
    map.value.getTargetElement().style.cursor = hoveredFeature && hasCrop ? 'pointer' : '';
  }
})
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
const updateData = async () => {
  // 加载地块GeoJSON数据
  const lotDataSource = await Cesium.GeoJsonDataSource.load('http://127.0.0.1:8000/api/feature', {
    stroke: Cesium.Color.YELLOW,
    fill: Cesium.Color.TRANSPARENT,
    strokeWidth: 2,markerColor: Cesium.Color.TRANSPARENT, // 标点记完全透明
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
  // 遍历地块数据，根据作物类型设置不同颜色，并添加圆柱体和图标
  lotDataSource.entities.values.forEach((entity) =>{
    
  if(entity.properties && entity.properties.type.getValue() === 'plot'){
    let baseColor
    const sestatus = ()=>{
          const moisture = entity.properties.soil_humidity.getValue() || 0
          const temperature = entity.properties.temperature.getValue() || 0
          if(moisture < 30 || temperature > 40) return 'critical'
          else if(moisture < 60 || temperature > 35) return 'warning'
          else return 'normal'
        }
    if(sestatus() === 'normal'){
    switch (entity.properties.crop.getValue()) {
      case '水稻': baseColor = Cesium.Color.LIME; break;
      case '蔬菜': baseColor = Cesium.Color.YELLOW; break;
      case '玉米': baseColor = Cesium.Color.ORANGE; break;
      case '柑橘': baseColor = Cesium.Color.GOLD; break;
      case '柠檬': baseColor = Cesium.Color.YELLOWGREEN; break;
      default: baseColor = Cesium.Color.GRAY;
    }
      }
    else{
      baseColor = Cesium.Color.RED.withAlpha(0.5)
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
  }
intervalId = setInterval(updateData, 10000);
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
    if (intervalId) {
      clearInterval(intervalId)
    }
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
