<template>
  <div class="query">
    <div class="name">查询</div>

    <div class="item">
      <button type="button" class="feature" @click="togglePanel">
        关键字查询
      </button>

      <transition name="drawer">
        <div v-if="panelVisible" class="search-panel">
          <div class="search-row">
            <input
              v-model="keyword"
              class="search-input"
              type="text"
              placeholder="请输入地块/基地/设备关键字"
              @keyup.enter="handleSearch"
            />
            <button type="button" class="search-btn" @click="handleSearch">
              查询
            </button>
          </div>
        </div>
      </transition>
    </div>

    <div class="result-panel" :class="{ active: panelVisible }">
      <div class="result-title">搜索结果</div>
      <div class="result-list">
        <div v-if="!panelVisible" class="empty">点击上方“关键字查询”开始检索</div>
        <div v-else-if="searchResult.length === 0" class="empty">暂无匹配数据</div>
        <div v-for="item in searchResult" v-else :key="item.id" class="result-item">
          <div class="result-name">{{ item.name }}</div>
          <div class="result-meta">{{ item.type }} | {{ item.location }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

type SearchItem = {
  id: number
  name: string
  type: string
  location: string
}

const panelVisible = ref(false)
const keyword = ref('')

const dataSource: SearchItem[] = [
  { id: 1, name: '1号地块土壤站', type: '监测设备', location: '万谷农场基地-A区' },
  { id: 2, name: '3号地块灌溉阀门', type: '控制设备', location: '万谷农场基地-B区' },
  { id: 3, name: '温室二号棚', type: '设施单元', location: '龙岗示范基地-温室区' },
  { id: 4, name: '东侧气象站', type: '监测设备', location: '大足基地-东侧入口' }
]

const searchResult = ref<SearchItem[]>([])

const togglePanel = () => {
  panelVisible.value = !panelVisible.value

  if (panelVisible.value) {
    searchResult.value = dataSource
  }
}

const handleSearch = () => {
  const value = keyword.value.trim().toLowerCase()

  if (!value) {
    searchResult.value = dataSource
    return
  }

  searchResult.value = dataSource.filter((item) => {
    return `${item.name}${item.type}${item.location}`.toLowerCase().includes(value)
  })
}

</script>

<style scoped lang="scss">
.query {
  width: 100%;
  height: 100%;
  padding: 0.5vh 0.6vw 1.2vh;
  display: flex;
  flex-direction: column;

  .name {
    height: 4vh;
    margin-top: 1.5vh;
    margin-left: 10px;
    text-align: center;
    width: 80%;
    background: url('../assets/images/title.png') no-repeat;
    background-size: cover;
    line-height: 3ch;
    color: aqua;
    font-size: 1.5em;
  }

  .item {
    margin-top: 1.6vh;
    padding: 0 0.3vw;
  }

  .feature {
    width: 80%;
    height: 5vh;
    margin-left: 10px;
    border: 1px solid rgba(40, 192, 255, 0.35);
    background: linear-gradient(135deg, rgba(3, 24, 131, 0.7), rgba(1, 71, 185, 0.5));
    color: #0eefff;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 1.3em;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: linear-gradient(135deg, rgba(10, 63, 199, 0.85), rgba(7, 124, 224, 0.65));
      color: #fff;
      box-shadow: 0 0 14px rgba(15, 149, 255, 0.45);
    }
  }

  .search-panel {
    width: 82%;
    margin-top: 1vh;
    margin-left: 10px;
    padding: 1vh 0.6vw;
    border-radius: 10px;
    border: 1px solid rgba(91, 209, 255, 0.45);
    background: linear-gradient(180deg, rgba(2, 35, 137, 0.55), rgba(3, 24, 103, 0.32));
    backdrop-filter: blur(2px);
  }

  .drawer-enter-active,
  .drawer-leave-active {
    transition: max-height 0.3s ease, opacity 0.3s ease, transform 0.3s ease;
    overflow: hidden;
    transform-origin: top;
  }

  .drawer-enter-from,
  .drawer-leave-to {
    max-height: 0;
    opacity: 0;
    transform: translateY(-8px);
  }

  .drawer-enter-to,
  .drawer-leave-from {
    max-height: 12vh;
    opacity: 1;
    transform: translateY(0);
  }

  .search-row {
    display: flex;
    gap: 0.5vw;
    align-items: center;
  }

  .search-input {
    flex: 1;
    height: 3.8vh;
    padding: 0 0.6vw;
    border-radius: 8px;
    border: 1px solid rgba(64, 189, 255, 0.45);
    background: rgba(0, 31, 115, 0.65);
    color: #d9f8ff;
    outline: none;

    &::placeholder {
      color: rgba(148, 226, 255, 0.75);
    }

    &:focus {
      border-color: rgba(116, 230, 255, 0.95);
      box-shadow: 0 0 8px rgba(62, 184, 255, 0.4);
    }
  }

  .search-btn {
    min-width: 4vw;
    height: 3.8vh;
    border: 1px solid rgba(110, 234, 255, 0.6);
    border-radius: 8px;
    background: rgba(5, 121, 218, 0.7);
    color: #fff;
    cursor: pointer;
    transition: all 0.25s;

    &:hover {
      background: rgba(16, 156, 236, 0.9);
      box-shadow: 0 0 10px rgba(33, 183, 255, 0.55);
    }
  }

  .result-panel {
    width: calc(100% - 0.6vw);
    margin: 1.2vh 0.3vw 0;
    border-radius: 12px;
    border: 1px solid rgba(88, 202, 255, 0.35);
    background: linear-gradient(180deg, rgba(3, 31, 122, 0.46), rgba(2, 21, 86, 0.36));
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    opacity: 0.9;
    transition: border-color 0.3s ease, box-shadow 0.3s ease, opacity 0.3s ease;

    &.active {
      opacity: 1;
      border-color: rgba(121, 230, 255, 0.85);
      box-shadow: inset 0 0 14px rgba(0, 146, 255, 0.2), 0 0 15px rgba(18, 150, 255, 0.3);
    }
  }

  .result-title {
    padding: 1vh 0.8vw 0.4vh;
    color: #78e8ff;
    font-size: 1.02em;
    border-bottom: 1px solid rgba(90, 206, 255, 0.25);
  }

  .result-list {
    flex: 1;
    min-height: 0;
    margin-top: 0.6vh;
    padding: 0 0.6vw 0.8vh;
    overflow-y: auto;

    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(97, 201, 255, 0.6);
      border-radius: 4px;
    }
  }

  .result-item {
    margin-bottom: 0.8vh;
    padding: 1vh 0.55vw;
    border-radius: 8px;
    border: 1px solid rgba(80, 193, 255, 0.3);
    background: linear-gradient(135deg, rgba(3, 45, 128, 0.6), rgba(3, 78, 147, 0.45));
    transition: all 0.25s;

    &:hover {
      border-color: rgba(127, 227, 255, 0.85);
      box-shadow: 0 0 10px rgba(43, 169, 255, 0.38);
    }
  }

  .result-name {
    color: #dbfbff;
    font-size: 1em;
  }

  .result-meta {
    margin-top: 0.4vh;
    color: rgba(149, 227, 255, 0.85);
    font-size: 0.86em;
  }

  .empty {
    padding: 2vh 0;
    text-align: center;
    color: rgba(142, 216, 255, 0.9);
  }
}
</style>