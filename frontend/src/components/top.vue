<template>
  <div class="top">
    <div class="logo">
      智慧农场决策平台
      <button
        v-for="item in navItems"
        :key="item.value"
        class="nav-button"
        :class="item.className"
        type="button"
        @click="senceStore.changeScence(item.value)"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useSenceStore } from '../stores'

const senceStore = useSenceStore()

const navItems = [
  { label: '图源', value: 1, className: 'bt6 left-button' },
  { label: '天气', value: 2, className: 'bt1 left-button' },
  { label: '查询', value: 3, className: 'bt2 left-button' },
  { label: '工具', value: 4, className: 'bt3 right-button' },
  { label: '分析', value: 5, className: 'bt4 right-button' },
  { label: '关于', value: 6, className: 'bt5 right-button' }
]
</script>

<style scoped lang="scss">
.top {
  width: 100%;
  height: 7vh;

  .logo {
    position: relative;
    width: 100%;
    height: 100%;
    background: url('../assets/images/大屏头.png') no-repeat;
    background-size: cover;
    color: rgba(0, 197, 253, 1);
    font-size: 1.5em;
    line-height: 8vh;
    text-align: center;

    .nav-button {
      position: absolute;
      top: 1.5vh;
      width: 5vw;
      height: 3vh;
      border: 0;
      background-color: transparent;
      color: #fff;
      cursor: pointer;
      font-size: 0.7em;
      line-height: 3vh;
      text-align: center;
      transition: all 0.3s;
    }

    .nav-button:hover {
      background-color: rgba(0, 255, 221, 0.6);
      border-radius: 50%;
    }

    .left-button {
      background: url('../assets/images/bt_l.png') no-repeat;
      background-size: cover;
    }

    .right-button {
      background: url('../assets/images/bt_r.png') no-repeat;
      background-size: cover;
    }

    .bt6 {
      left: 12vw;
    }

    .bt1 {
      left: 20vw;
    }

    .bt2 {
      left: 28vw;
    }

    .bt3 {
      left: 68.2vw;
    }

    .bt4 {
      left: 76.2vw;
    }

    .bt5 {
      left: 84.2vw;
    }
  }
}
</style>
