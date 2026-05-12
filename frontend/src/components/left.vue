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

          <el-table border :data="alarmData.filter(a => a.fieldId === item.fieldId)" style="width: 100%">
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
import { nextTick, onMounted, onUnmounted ,ref} from 'vue'
import * as echarts from 'echarts'
import type { ECharts, EChartsOption } from 'echarts'
import { getAlerts, getFieldName , getMonthlyAlerts, getAlertTypeDistribution, getAlertTrends } from '../API/query'

type AlarmItem = {
  name: string
  date: string
  fieldId: number
}

type AlarmDetail = {
  name: string
  project: string
  date: string
  offset: string
  fieldId: number
}

const byBaseData = ref({ baseList: [], data: [] });
const byTypeData = ref({ typeList: [], data: [] });
const trendData = ref({ monthList: [], data: [] });



const chartList = [
  { id: 0, title: '报警次数统计' },
  { id: 1, title: '报警类型分布' },
  { id: 2, title: '报警趋势分析' }
]
let pollingTimer: ReturnType<typeof setInterval> | null = null;

// 获取最新传感器数据并更新地图
async function fetchAndUpdateSensorData() {
  try{
    const res = await getAlerts();
    checkAlerts(res);
  }
    catch(error){
      console.error('获取传感器数据失败:', error);
      return;
    }
  }
let lastDataStr = '';
async function checkAlerts(Data: any[]) {
  // 根据 field_id 和 alert_type 进行去重，只保留同一个地块、同一种报警类型的最新一条数据
  const uniqueAlertsMap = new Map();
  Data.forEach(alert => {
    const key = `${alert.field_id}-${alert.alert_type}`;
    // 后面遍历到的会覆盖前面的，从而保留最新的那一条报警记录
    uniqueAlertsMap.set(key, alert);
  });
  const uniqueAlerts = Array.from(uniqueAlertsMap.values());

  const currentDataStr = JSON.stringify(uniqueAlerts);
  if (currentDataStr === lastDataStr) {
    return; // 去重后数据无变化，跳过
  }
  lastDataStr = currentDataStr;

  const newItems = await Promise.all(
    uniqueAlerts.map(async (alert) => {
      const fieldName = await getFieldName(alert.field_id);
      return { 
        fieldId: alert.field_id,
        name: fieldName && fieldName.length > 0 ? fieldName[0].base_name || fieldName[0].name : '未知基地', 
        date: new Date(alert.occurred_at).toLocaleString() 
      };
    })
  );
  
  itemData.value = newItems;

  const alertTypeMap: Record<string, string> = {
    soil_low: '土壤湿度过低',
    soil_high: '土壤湿度过高',
    temp_abnormal: '温度异常',
    device_fault: '设备故障',
    network_error: '网络异常'
  };

  const newAlarmData = await Promise.all(
    uniqueAlerts.map(async (alert) => {
      const fieldName = await getFieldName(alert.field_id);
      const name = fieldName && fieldName.length > 0 ? fieldName[0].base_name || fieldName[0].name : '未知基地';
      const project = alertTypeMap[alert.alert_type] || alert.alert_type;
      const date = new Date(alert.occurred_at).toLocaleString();
      let offsetStr = '--';
      
      if (alert.alert_value !== undefined && alert.threshold_value !== undefined) {
        const val = Number(alert.alert_value);
        const threshold = Number(alert.threshold_value);
        if (!isNaN(val) && !isNaN(threshold) && threshold !== 0) {
          const diff = val - threshold;
          const percentage = ((Math.abs(diff) / threshold) * 100).toFixed(2);
          offsetStr = diff > 0 ? `高出 ${percentage}%` : `低出 ${percentage}%`;
        }
      }
      return { fieldId: alert.field_id, name, project, date, offset: offsetStr };
    })
  );

  alarmData.value = newAlarmData;
}

const itemData = ref<AlarmItem[]>([])

const alarmData = ref<AlarmDetail[]>([])

const chartRefs = new Map<number, HTMLDivElement>()
const chartInstances = new Map<number, ECharts>()

const chartOptions = ref<Record<number, EChartsOption>>(
  {
  0: {
  title: {
    text: '报警次数统计',
    left: 'center',
    textStyle: { color: '#fff', fontSize: 14 }
  },
  // 添加 tooltip 配置（悬浮时显示基地名+次数）
  tooltip: {
    trigger: 'axis',        // 柱状图用 axis 触发
    axisPointer: { type: 'shadow' },
    formatter: (params) => {
      // params[0] 是第一个系列的数据
      const baseName = params[0].axisValue;   // x 轴对应的值（基地名）
      const value = params[0].value;          // 报警次数
      return `${baseName}<br/>报警次数: ${value}`;
    },
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderColor: '#6a9eff',
    textStyle: { color: '#fff', fontSize: 12 }
  },
  xAxis: {
    type: 'category',
    data: ['大足基地', '万古基地', '龙岗基地', '石柱基地', '璧山基地', '铜梁基地'],
    // 关键：隐藏 x 轴标签（不显示基地名称）
    axisLabel: {
      show: false,          // 不显示文字
      // 如果还想保留刻度线，可以保留 axisTick
    },
    axisLine: { lineStyle: { color: '#24b0f6' } },
    axisTick: { show: true, lineStyle: { color: '#24b0f6' } }  // 保留刻度线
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
        x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: '#6a9eff' },
          { offset: 1, color: '#3b6ed6' }
        ]
      },
      label: {
        show: true,          // 柱子顶部显示数值
        position: 'top',
        color: '#fff',
        fontSize: 11
      }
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
)

let intervalId: ReturnType<typeof setInterval> | null = null;
const fetchChartData = async () => {
  try {
    const [baseRes, typeRes, trendRes] = await Promise.all([
      getMonthlyAlerts(),
      getAlertTypeDistribution(),
      getAlertTrends()
    ]);
    byBaseData.value = baseRes;
    byTypeData.value = typeRes;
    trendData.value = trendRes;
    console.log(byBaseData.value);
    console.log(byTypeData.value);
    
    // Update chartOptions with fetched data
    (chartOptions.value[0].xAxis as any).data = baseRes.baseList;
    (chartOptions.value[0].series as any)[0].data = baseRes.data;

    (chartOptions.value[1].series as any)[0].data = typeRes.typeList.map((name: string, index: number) => ({
      name,
      value: typeRes.data[index]
    }));

    (chartOptions.value[2].xAxis as any).data = trendRes.monthList;
    (chartOptions.value[2].series as any)[0].data = trendRes.data;

    // Re-initialize or update charts to reflect new data
    initAllCharts();
  } catch (error) {
    console.error('获取图表数据失败:', error);
  }
};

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

  chart.setOption(chartOptions.value[index])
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
  fetchAndUpdateSensorData(); // 立即执行一次
  pollingTimer = setInterval(fetchAndUpdateSensorData, 10000); // 10秒轮询
  
  fetchChartData(); // 立即执行一次图表数据获取
  intervalId = setInterval(fetchChartData, 10000); // 10秒轮询图表数据
  
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  chartInstances.forEach((chart) => chart.dispose())
  chartInstances.clear()
  if (pollingTimer !== null) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }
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
        font-size: 0.5em;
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
