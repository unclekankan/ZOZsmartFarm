<template>
  <div class="weather">
    <div class="name">天气控制</div>

    <div class="weather-list">
      <button
        v-for="item in weatherItems"
        :key="item.value"
        type="button"
        class="weather-item"
        :class="{ active: senceStore.currentWeather === item.value }"
        @click="senceStore.currentWeather = item.value"
      >
        <span class="label">{{ item.label }}</span>
        <span class="desc">{{ item.desc }}</span>
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref , onMounted , watch} from 'vue'
import { useSenceStore } from '../stores/index'
const senceStore = useSenceStore()
type WeatherType = 'snow' | 'rain' | 'fog' | 'clear'

type WeatherItem = {
  label: string
  value: WeatherType
  desc: string
}
onMounted(() => {
  // 监听天气变化
  watch(() => senceStore.currentWeather, (newWeather) => {
    senceStore.changeweather(newWeather)
  })
})
const weatherItems: WeatherItem[] = [
  { label: '雪天', value: 'snow', desc: '低温降雪模拟' },
  { label: '雨天', value: 'rain', desc: '中雨云层效果' },
  { label: '雾天', value: 'fog', desc: '近地薄雾覆盖' },
  { label: '清除效果', value: 'clear', desc: '恢复默认天空' }
]
</script>

<style scoped lang="scss">
.weather {
  width: 100%;
  height: 100%;
  padding: 1.2vh 0.8vw;
  display: flex;
  flex-direction: column;

  .name {
    width: 80%;
    height: 4vh;
    margin-top: 1.5vh;
    margin-left: 10px;
    text-align: center;
    line-height: 3.3vh;
    font-size: 1.5em;
    color: aqua;
    background: url('../assets/images/title.png') no-repeat;
    background-size: cover;
    text-shadow: 0 0 8px rgba(18, 220, 255, 0.6);
  }

  .weather-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.2vh;
    margin-top: 2vh;
    padding: 0 0.2vw;
  }

  .weather-item {
    width: 100%;
    min-height: 8vh;
    padding: 1vh 0.9vw;
    border: 1px solid rgba(63, 187, 255, 0.35);
    border-radius: 10px;
    background: linear-gradient(135deg, rgba(5, 16, 103, 0.85), rgba(2, 52, 161, 0.55));
    color: #86e7ff;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease;

    .label {
      font-size: 1.15em;
      line-height: 1.2;
      letter-spacing: 0.5px;
    }

    .desc {
      margin-top: 0.6vh;
      font-size: 0.9em;
      color: rgba(132, 232, 255, 0.8);
    }

    &:hover {
      transform: translateY(-2px);
      border-color: rgba(102, 222, 255, 0.9);
      box-shadow: 0 0 14px rgba(39, 164, 255, 0.45);
      background: linear-gradient(135deg, rgba(10, 44, 170, 0.9), rgba(14, 95, 217, 0.65));
    }

    &.active {
      color: #f2ffff;
      border-color: rgba(24, 248, 255, 0.95);
      box-shadow: 0 0 18px rgba(20, 223, 255, 0.55);
      background: linear-gradient(135deg, rgba(14, 96, 217, 0.95), rgba(7, 172, 234, 0.72));

      .desc {
        color: rgba(230, 252, 255, 0.9);
      }
    }
  }
}
</style>