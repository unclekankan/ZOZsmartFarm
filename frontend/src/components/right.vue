<template>
  <div class="right">
    <Transition name="fade-slide" mode="out-in">
      <layer v-if="senceStore.scence === 1" :key="1" class="layer" />
      <weather v-else-if="senceStore.scence === 2" :key="2" class="layer" />
      <query v-else-if="senceStore.scence === 3" :key="4" class="layer" />
      <tools v-else-if="senceStore.scence === 4" :key="5" class="layer" />
      <analysis v-else-if="senceStore.scence === 5" :key="3" class="layer" />
      <about v-else-if="senceStore.scence === 6" :key="6" class="layer" />
      <content v-else :key="contentRenderKey" class="layer" />
    </Transition>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import layer from './layer.vue'
import weather from './weather.vue';
import analysis from './analysis.vue';
import query from './query.vue';
import tools from './tools.vue';
import about from './about.vue';
import content from './content.vue';
import { useSenceStore } from '../stores/index'

const senceStore = useSenceStore()

const contentRenderKey = computed(() => {
  const c = senceStore.content
  return `${c.code}-${c.name}-${c.baseName}-${c.area}-${c.crop}-${c.moisture}-${c.temperature}`
})
</script>

<style scoped lang="scss">
.right {
  margin-top: 9vh;
  width: 20vw;
  height: 90.35vh;
  background: url('../assets/images/大屏左.png') no-repeat;
  background-size: cover;
  transition: all 0.3s;

  .layer {
    width: 100%;
    height: 100%;
  }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
</style>
