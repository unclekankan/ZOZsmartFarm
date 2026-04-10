<template>
  <div class="layer">
    <section v-for="group in layerGroups" :key="group.name" class="group">
      <div class="name">{{ group.name }}</div>
      <div class="items" :class="`grid-${group.items.length}`">
        <div
          v-for="item in group.items"
          :key="item.value"
          class="layer-card"
          @click="selectedLayer = item.value"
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
import { ref } from 'vue'
import darkImage from '../assets/images/dark.png'
import photoImage from '../assets/images/photo.jpg'
import shilianImage from '../assets/images/shilian.jpg'
import terrianImage from '../assets/images/terrian.jpg'

const selectedLayer = ref('dark')

const layerGroups = [
  {
    name: '天地图',
    items: [
      { label: '深色底图', value: 'dark', image: darkImage },
      { label: '影像底图', value: 'photo', image: photoImage },
      { label: '矢量底图', value: 'shilian', image: shilianImage },
      { label: '地形晕渲', value: 'terrian', image: terrianImage }
    ]
  },
  {
    name: '高德地图',
    items: [
      { label: '深色底图', value: 'gd_dark', image: darkImage },
      { label: '矢量底图', value: 'gd_shilian', image: shilianImage }
    ]
  }
]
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
    flex: 1;
    min-height: 0;
    padding: 5.5vh 0.5vw 1vh;
  }

  .name {
    position: absolute;
    top: 1vh;
    left: 1vw;
    padding: 0.2em 0.5em;
    border-radius: 20px;
    background: #034bdcb5;
    color: rgb(0, 166, 255);
    font-size: 1.3em;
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
