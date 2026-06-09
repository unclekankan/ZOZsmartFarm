<template>
  <div class="layer">
    <section v-for="group in layerGroups" :key="group.name" class="group">
      <div class="name">{{ group.name }}</div>
      <div class="items" :class="`grid-${group.items.length}`">
        <div
          v-for="item in group.items"
          :key="item.value"
          class="layer-card"
          @click="switchMapSource(item.value as MapSourceKey)"
        >
          <img :src="item.image" :alt="item.label" />
          <h1>{{ item.label }}</h1>
          <el-radio v-model="selectedLayer" :value="item.value" class="el-radio" />
        </div>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { ref , onMounted } from 'vue'
import * as Cesium from 'cesium'
//@ts-ignore
import darkImage from '../assets/images/dark.png'
//@ts-ignore
import photoImage from '../assets/images/photo.jpg'
//@ts-ignore
import shilianImage from '../assets/images/shilian.jpg'
//@ts-ignore
import terrianImage from '../assets/images/terrian.jpg'
import { useSenceStore } from '../stores/index'
import XYZ from 'ol/source/XYZ'
import TileLayer from 'ol/layer/Tile'
import { Collection } from 'ol';
const selectedLayer = ref('dark')

const layerGroups = [
  {
    name: '天地图',
    items: [
      { label: '影像底图', value: 'tianditu_satellite', image: photoImage },
      { label: '矢量底图', value: 'tianditu_vector', image: shilianImage },
      { label: '地形晕渲', value: 'terrian', image: terrianImage }
    ]
  },
  {
    name: '高德地图',
    items: [
      { label: '矢量底图', value: 'gd_vetor', image: shilianImage }
    ]
  },
  {
    name:'DARTDB',
    items:[
      { label: '深色底图', value: 'dark', image: darkImage },
    ]
  }
]
const senceStore = useSenceStore();
const YOUR_TIANDITU_KEY = "f3d29392f79e17190742644052afc5bc"; // 替换成你自己的key

// 图源配置（单选）
export type MapSourceKey = "tianditu_satellite" | "tianditu_vector" | "dark" | "gd_vetor" | "terrian";

interface MapSource {
  name: string;
  url?: string;
  layers: (() => any)[];
}

const mapSources: Record<MapSourceKey, MapSource> = {
  dark:{
      name:"深色底图",
      layers:[
        () =>
        new Cesium.UrlTemplateImageryProvider({
              url: 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}.png',
              subdomains: ['a', 'b', 'c', 'd'],
              credit: '© <a href="https://www.carto.com/">CartoDB</a>'
              })
            ]
  },
  tianditu_satellite: {
    name: "卫星影像",
    layers: [
      // 影像底图
      () =>
        new Cesium.WebMapTileServiceImageryProvider({
          url: `http://t0.tianditu.gov.cn/img_w/wmts?tk=${YOUR_TIANDITU_KEY}`,
          layer: "img",
          style: "default",
          tileMatrixSetID: "w",
          format: "tiles",
        }),
      // 注记层（必须放在底图上面）
      () =>
        new Cesium.WebMapTileServiceImageryProvider({
          url: `http://t0.tianditu.gov.cn/cia_w/wmts?tk=${YOUR_TIANDITU_KEY}`,
          layer: "cia",
          style: "default",
          tileMatrixSetID: "w",
          format: "tiles",
        }),
    ],
  },
  tianditu_vector: {
    name: "矢量地图",
    layers: [
      () =>
        new Cesium.WebMapTileServiceImageryProvider({
          url: `https://t0.tianditu.gov.cn/vec_w/wmts?tk=${YOUR_TIANDITU_KEY}`,
          layer: "vec",
          style: "default",
          tileMatrixSetID: "w",
          format: "tiles",
        }),
      () =>
        new Cesium.WebMapTileServiceImageryProvider({
          url: `http://t0.tianditu.gov.cn/cva_w/wmts?tk=${YOUR_TIANDITU_KEY}`,
          layer: "cva",
          style: "default",
          tileMatrixSetID: "w",
          format: "tiles",
        }),
    ],
  },
  terrian: {
    name: "地形晕渲",
    layers: [
      () =>
      new Cesium.WebMapTileServiceImageryProvider({
        url: 'http://t0.tianditu.gov.cn/ter_w/wmts?tk=f3d29392f79e17190742644052afc5bc',
        layer: 'ter',
        style: 'default',
        tileMatrixSetID: 'w',
        format: 'tiles',
      }),
      () =>
      new Cesium.WebMapTileServiceImageryProvider({
        url: 'http://t0.tianditu.gov.cn/cta_w/wmts?tk=f3d29392f79e17190742644052afc5bc',
        layer: 'cta',
        style: 'default',
        tileMatrixSetID: 'w',
        format: 'tiles',
      }),
    ],
      },
  gd_vetor: {
    name: "高德地图",
    layers: [
      () =>
        new Cesium.UrlTemplateImageryProvider({
          url: "https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
          subdomains: ["01", "02", "03", "04"],
          credit: "高德地图",
        }),
    ],
  }
};
// 当前激活的图源key
const OlmapSources = {
  dark:{
    name:"深色底图",
    layers:[
      () =>
      new TileLayer({
      source: new XYZ({
      url: 'https://{1-4}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
      }),
      visible: true,
    })
    ]
  },
  tianditu_satellite: {
    name: "卫星影像",
    layers: [
      // 影像底图
      () =>
        new TileLayer({
          source: new XYZ({
          url: `https://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${YOUR_TIANDITU_KEY}`
      }),
      visible: true
}),
      // 注记层（必须放在底图上面）
      () =>
        new TileLayer({
          source: new XYZ({
            url: `http://t0.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${YOUR_TIANDITU_KEY}`,
          }),
          visible: true
        }),
    ],
  },
  tianditu_vector: {
    name: "矢量地图",
    layers: [
      () =>
        new TileLayer({
          source: new XYZ({
              url: `http://t{0-7}.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${YOUR_TIANDITU_KEY}`,
              }),
          visible: true
        }),
      () =>
        new TileLayer({
            source: new XYZ({
             url: `http://t{0-7}.tianditu.gov.cn/cva_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cva&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=${YOUR_TIANDITU_KEY}`,
            }), 
          visible: true
        }),
    ],
  },
  terrian: {
    name: "地形晕渲",
    layers: [
      () =>
      new TileLayer({
          source: new XYZ({
          url: `http://t0.tianditu.gov.cn/ter_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ter&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${YOUR_TIANDITU_KEY}`,
        }),
        visible: true
      }),
      () =>
      new TileLayer({
        source: new XYZ({
          url:`http://t0.tianditu.gov.cn/cta_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cta&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${YOUR_TIANDITU_KEY}`
        }),
        visible: true
      })
    ]
  },
  gd_vetor: {
    name: "高德地图",
    layers: [
      () =>
        new TileLayer({
          source: new XYZ({
            url: "https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
            subdomains: ["01", "02", "03", "04"],
            attributions: '© <a href="https://www.autonavi.com/">高德地图</a>',
            crossOrigin: ''
          }),
          visible: true
        }),
    ],
  }
};
// 切换图源（单选）
const switchMapSource = async (sourceKey: MapSourceKey) => {
  selectedLayer.value = sourceKey; // 更新选中状态
  if(senceStore.mode == "3D"){
    const viewer = senceStore.getViewer();
  if (!viewer) return;

  const source = mapSources[sourceKey];
  if (!source) return;

  // 1. 移除所有现有影像图层
  viewer.imageryLayers.removeAll();

  // 2. 添加新图源的所有图层（按顺序，先添加底图，后添加注记）
  source.layers.forEach((createProvider: any) => {
    const provider = createProvider();
    viewer.imageryLayers.addImageryProvider(provider);
  });
  }else{
    const map = senceStore.getOlMap();
    if (!map) return;
    const source = OlmapSources[sourceKey];
    if (!source) return;
    // 1. 移除所有现有图层
    // map.getLayers().clear();
    map.setLayers(new Collection([...senceStore.myLayer]));
    // 2. 添加新图源的所有图层（按顺序，先添加底图，后添加注记）
    source.layers.forEach((createLayer: any) => {
      const layer = createLayer();
      map.addLayer(layer);
    });
  }

  senceStore.activeSource = sourceKey;
};
onMounted(() => {
  selectedLayer.value = senceStore.activeSource; // 默认选中当前激活的图源

})
</script>

<style scoped lang="scss">
.layer {
  display: flex;
  flex-direction: column;
  gap: 1.5vh;
  width: 100%;
  height: 100%;
  padding: 1vh 0.7vw;

  .group {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    padding: 3rem 0.9vw 1.2vh; /* 缩短顶部内边距，使用固定值更可控 */
    margin-bottom: 1.2rem; /* 组间保持间距，防止重叠 */
    background: rgba(0,0,0,0.02);
    border-radius: 10px;
    padding-left: 0.9vw;
    padding-right: 0.9vw;
  }

  .name {
    position: relative; /* 让标题占据文档流，避免覆盖 */
    display: inline-block;
    margin: 0 0 0.8rem 1rem; /* 左侧对齐并给下方留出间隙 */
    padding: 0.18em 0.5em;
    border-radius: 14px;
    background: rgba(3,75,220,0.75);
    color: rgb(0, 166, 255);
    font-size: 1.05rem; /* 缩小字号，避免遮挡 */
    line-height: 1;
  }

  .items {
    display: grid;
    gap: 1.2vh 0.8vw;
    width: 100%;
    height: 100%;
  }

  .grid-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .grid-2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-content: start;
  }

  .layer-card {
    height: 12vh;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 0.4vh 0.4vw 0.7vh;
    border-radius: 10px;
    background-color: #0509ff94;
    cursor: pointer;
    transition: all 0.3s;
  }

  .layer-card:hover {
    background-color: #4362ff;
  }

  img {
    width: 100%;
    height: 8.2vh;
    border-radius: 10px;
    object-fit: cover;
  }

  h1 {
    margin: 0.4vh 0 0;
    color: rgb(0, 179, 255);
    font-size: 1em;
    font-weight: 500;
  }

  .el-radio {
    position: absolute;
    right: 10px;
    bottom: 4px;
  }
}
</style>
