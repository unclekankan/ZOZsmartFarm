<template>
  <div class="left">
    <div class="alarm">
      <div class="farm">报警信息</div>
      <div class="alarm-item">
        <el-popover
          v-for="item in itemData"
          :key="`${item.name}-${item.date}`"
          placement="right"
          :width="500"
          trigger="click"
          popper-class="alarm-popover"
        >
          <template #reference>
            <div class="item">
              <span>{{ item.name }}</span>
              <div>{{ item.date }}</div>
            </div>
          </template>

          <el-table border :data="alarmData" style="width: 100%">
            <el-table-column prop="name" label="所属基地" />
            <el-table-column prop="project" label="报警项目" />
            <el-table-column prop="date" label="报警时间" />
            <el-table-column prop="offset" label="偏移量" />
          </el-table>
        </el-popover>
      </div>
    </div>

    <div class="chart-title">统计图表</div>
    <el-carousel
      class="filed"
      direction="vertical"
      :autoplay="true"
      :interval="5000"
      @change="handleCarouselChange"
    >
      <el-carousel-item
        v-for="chart in chartList"
        :key="chart.id"
        style="height: 30vh; margin-top: 40px;"
      >
        <div :ref="(el) => setChartRef(el, chart.id)" class="chart-container"></div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script lang="ts" setup>
import { nextTick, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import type { ECharts, EChartsOption } from 'echarts'

type AlarmItem = {
  name: string
  date: string
}

type AlarmDetail = {
  name: string
  project: string
  date: string
  offset: string
}

const chartList = [
  { id: 0, title: '报警次数统计' },
  { id: 1, title: '报警类型分布' },
  { id: 2, title: '报警趋势分析' }
]

const itemData: AlarmItem[] = [
  { name: '6号地块', date: '11:30' },
  { name: '11号地块', date: '14:45' }
]

const alarmData: AlarmDetail[] = [
  { name: '万谷农场基地', project: '土壤湿度过低', date: '2026-01-01', offset: '20%' },
  { name: '万谷农场基地', project: '土壤湿度过高', date: '2026-01-01', offset: '15%' }
]

const chartRefs = new Map<number, HTMLDivElement>()
const chartInstances = new Map<number, ECharts>()

const chartOptions: Record<number, EChartsOption> = {
  0: {
    title: {
      text: '报警次数统计',
      left: 'center',
      textStyle: { color: '#fff', fontSize: 14 }
    },
    xAxis: {
      type: 'category',
      data: ['大足基地', '万古基地', '龙岗基地', '石柱基地', '璧山基地', '铜梁基地'],
      axisLabel: {
        interval: 0,
        rotate: 45,
        fontSize: 11,
        color: '#24b0f6'
      },
      axisLine: { lineStyle: { color: '#24b0f6' } }
    },
    yAxis: {
      type: 'value',
      name: '报警次数',
      nameTextStyle: { color: '#fff' },
      axisLabel: { color: '#fff' },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } }
    },
    series: [
      {
        type: 'bar',
        data: [5, 20, 36, 10, 10, 20],
        itemStyle: { borderRadius: [8, 8, 0, 0] },
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#6a9eff' },
            { offset: 1, color: '#3b6ed6' }
          ]
        },
        label: { show: true, position: 'top', color: '#fff', fontSize: 11 }
      }
    ],
    grid: { top: 60, bottom: 40, left: 20, right: 20, containLabel: true },
    backgroundColor: 'transparent'
  },
  1: {
    title: {
      text: '报警类型分布',
      left: 'center',
      textStyle: { color: '#fff', fontSize: 14 }
    },
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: '55%',
        center: ['50%', '55%'],
        data: [
          { value: 15, name: '土壤湿度过低' },
          { value: 8, name: '土壤湿度过高' },
          { value: 12, name: '温度异常' },
          { value: 6, name: '设备故障' },
          { value: 4, name: '网络异常' }
        ],
        label: { color: '#fff' },
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        }
      }
    ],
    backgroundColor: 'transparent'
  },
  2: {
    title: {
      text: '报警趋势分析',
      left: 'center',
      textStyle: { color: '#fff', fontSize: 14 }
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLabel: { color: '#24b0f6' },
      axisLine: { lineStyle: { color: '#24b0f6' } }
    },
    yAxis: {
      type: 'value',
      name: '报警次数',
      nameTextStyle: { color: '#fff' },
      axisLabel: { color: '#fff' },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } }
    },
    series: [
      {
        type: 'line',
        data: [12, 18, 25, 22, 30, 28],
        smooth: true,
        lineStyle: { width: 3, color: '#6a9eff' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(106, 158, 255, 0.5)' },
              { offset: 1, color: 'rgba(106, 158, 255, 0.1)' }
            ]
          }
        },
        itemStyle: { color: '#6a9eff' },
        label: { show: true, position: 'top', color: '#fff' }
      }
    ],
    grid: { top: 60, bottom: 30, left: 20, right: 20, containLabel: true },
    backgroundColor: 'transparent'
  }
}

const setChartRef = (element: Element | null, index: number) => {
  if (element instanceof HTMLDivElement) {
    chartRefs.set(index, element)
    return
  }

  chartRefs.delete(index)
}

const initChart = (index: number) => {
  const chartElement = chartRefs.get(index)
  if (!chartElement) {
    return
  }

  let chart = chartInstances.get(index)

  if (!chart) {
    chart = echarts.init(chartElement)
    chartInstances.set(index, chart)
  }

  chart.setOption(chartOptions[index])
  chart.resize()
}

const initAllCharts = () => {
  chartList.forEach(({ id }) => initChart(id))
}

const resizeCharts = () => {
  chartInstances.forEach((chart) => chart.resize())
}

const handleCarouselChange = (currentIndex: number) => {
  nextTick(() => {
    initChart(currentIndex)
  })
}

onMounted(() => {
  requestAnimationFrame(() => {
    initAllCharts()
  })

  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  chartInstances.forEach((chart) => chart.dispose())
  chartInstances.clear()
  window.removeEventListener('resize', resizeCharts)
})
</script>

<style scoped lang="scss">
.left {
  margin-top: 9vh;
  width: 20vw;
  height: 90.35vh;
  background: url('../assets/images/大屏左.png') no-repeat;
  background-size: cover;

  .alarm {
    width: 100%;
    height: 45%;

    .farm {
      position: relative;
      top: 5%;
      left: 25%;
      width: 50%;
      height: 5%;
      border-radius: 30px;
      background-color: #02befdb6;
      color: rgb(6, 234, 255);
      font-size: 1em;
      line-height: 2vh;
      text-align: center;
    }

    .alarm-item {
      width: 90%;
      height: 88%;
      margin: 25px 18px;
      padding-top: 15px;
      overflow-y: auto;
      border: 3px solid #02067f;
      border-radius: 30px;
      background-color: #07bce47a;
      background-size: cover;

      .item {
        display: flex;
        justify-content: space-between;
        width: 95%;
        height: 12%;
        margin-top: 10px;
        margin-left: 10px;
        padding: 0 10px;
        border: 1px solid #ff0101;
        border-radius: 10px;
        background-color: #ff01016f;
        color: #fff;
        font-size: 1.2em;
        line-height: 4.1vh;
      }

      &::-webkit-scrollbar {
        width: 6px;
        background-color: transparent;
      }

      &::-webkit-scrollbar-track {
        background-color: transparent;
      }

      &::-webkit-scrollbar-thumb {
        background-color: rgba(255, 255, 255, 0.6);
        border-radius: 3px;
      }

      &::-webkit-scrollbar-thumb:hover {
        background-color: rgba(255, 255, 255, 0.9);
      }
    }
  }

  .chart-title {
    width: 50%;
    height: 2vh;
    margin-top: 25px;
    margin-bottom: -27px;
    margin-left: 25%;
    border-radius: 30px;
    background-color: #02befdb6;
    color: rgb(6, 234, 255);
    font-size: 1em;
    line-height: 2vh;
    text-align: center;
  }

  .filed {
    width: 90%;
    height: 45%;
    margin: 30px 18px;
    border: 3px solid #02067f;
    border-radius: 30px;
    background-color: #000000c1;
    background-size: cover;

    .chart-container {
      width: 100%;
      height: 100%;
    }
  }
}
</style>

<style lang="scss">
.alarm-popover {
  background-color: #00216898 !important;

  .el-popper__inner {
    background-color: #00216898 !important;
  }

  .el-popper__arrow::before {
    background-color: #00216898 !important;
  }

  .el-table {
    background-color: transparent;
  }

  .el-table__header-wrapper th {
    background-color: #f80000 !important;
    color: #000;
  }

  .el-table__body-wrapper {
    background-color: rgba(49, 3, 3, 0.8) !important;
  }

  .el-table__row {
    background-color: #310303 !important;
  }

  .el-table__body-wrapper td {
    background-color: #310303 !important;
    color: #fff;
  }

  .el-table__body-wrapper tr:hover > td {
    background-color: #5a0a0a !important;
  }

  .el-table__empty-block {
    background-color: #310303;
  }
}
</style>
