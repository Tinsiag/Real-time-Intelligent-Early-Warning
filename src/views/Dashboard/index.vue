<template>
  <div class="dashboard-container">
    <!-- 上半部分：3D 监测视图 (16:9 比例) -->
    <el-row style="margin-bottom: 20px;">
      <el-col :span="24">
        <el-card shadow="hover" :body-style="{ padding: 0 }">
          <template #header>
            <div class="clearfix">
              <span>3D 监测视图</span>
            </div>
          </template>
          <div class="iframe-container">
            <iframe src="https://admin.sovitjs.com/publish_3d/4074989318135873537" frameborder="0" allowfullscreen></iframe>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 下半部分：统计数据与图表 -->
    <el-row :gutter="20">
      <!-- 左下：四个指标卡片 -->
      <el-col :span="12">
        <el-row :gutter="20" style="margin-bottom: 20px;">
          <el-col :span="12">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <div class="clearfix">
                  <span>总设备数</span>
                </div>
              </template>
              <div class="stat-value">{{ appStore.totalDevices }}</div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <div class="clearfix">
                  <span>在线设备</span>
                </div>
              </template>
              <div class="stat-value" style="color: #67C23A">{{ appStore.onlineDevices }}</div>
            </el-card>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <div class="clearfix">
                  <span>在线率</span>
                </div>
              </template>
              <div class="stat-value" style="color: #E6A23C">{{ appStore.onlineRate }}%</div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <div class="clearfix">
                  <span>当前预警数</span>
                </div>
              </template>
              <div class="stat-value" style="color: #F56C6C">{{ pendingAlerts }}</div>
            </el-card>
          </el-col>
        </el-row>
      </el-col>

      <!-- 右下：磁场强度趋势 -->
      <el-col :span="12">
        <el-card shadow="hover" style="height: 100%; display: flex; flex-direction: column;" :body-style="{ flex: 1, padding: '10px' }">
          <template #header>
            <div class="clearfix">
              <span>磁场强度趋势</span>
            </div>
          </template>
          <div id="magneticChart" style="width: 100%; height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, computed, nextTick } from 'vue'
import { useAppStore } from '@/store/app'
import * as echarts from 'echarts'

const appStore = useAppStore()

const pendingAlerts = computed(() => appStore.alerts.filter(a => a.status === 'pending').length)

let magneticChartInstance: echarts.ECharts | null = null
let timer: ReturnType<typeof setInterval>

const initMagneticChart = () => {
  const chartDom = document.getElementById('magneticChart')
  if (!chartDom) return
  magneticChartInstance = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['X轴', 'Y轴', 'Z轴'],
      textStyle: {
        color: '#ccc'
      }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [] as string[],
      axisLabel: {
        color: '#ccc'
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      axisLabel: {
        color: '#ccc'
      }
    },
    series: [
      {
        name: 'X轴',
        type: 'line',
        data: [] as number[],
        smooth: true,
        itemStyle: { color: '#5470c6' }
      },
      {
        name: 'Y轴',
        type: 'line',
        data: [] as number[],
        smooth: true,
        itemStyle: { color: '#91cc75' }
      },
      {
        name: 'Z轴',
        type: 'line',
        data: [] as number[],
        smooth: true,
        itemStyle: { color: '#fac858' }
      }
    ]
  }

  magneticChartInstance.setOption(option)

  // Mock real-time data
  let timeAxis: string[] = []
  let xData: number[] = []
  let yData: number[] = []
  let zData: number[] = []

  timer = setInterval(() => {
    const now = new Date()
    const timeStr = [now.getHours(), now.getMinutes(), now.getSeconds()].join(':')

    timeAxis.push(timeStr)
    
    // Simulate normal fluctuation
    let valX = 50 + Math.random() * 5
    let valY = 50 + Math.random() * 5
    let valZ = 50 + Math.random() * 5

    // Random spike to simulate collapse
    if (Math.random() > 0.95) {
      valX += (Math.random() > 0.5 ? 1 : -1) * 30
      valY += (Math.random() > 0.5 ? 1 : -1) * 30
      valZ += (Math.random() > 0.5 ? 1 : -1) * 30
    }

    xData.push(valX)
    yData.push(valY)
    zData.push(valZ)

    if (timeAxis.length > 20) {
      timeAxis.shift()
      xData.shift()
      yData.shift()
      zData.shift()
    }

    magneticChartInstance?.setOption({
      xAxis: { data: timeAxis },
      series: [
        { data: xData },
        { data: yData },
        { data: zData }
      ]
    })
  }, 1000)
}

onMounted(async () => {
  await nextTick()
  initMagneticChart()

  window.addEventListener('resize', () => {
    magneticChartInstance?.resize()
  })
})

onUnmounted(() => {
  clearInterval(timer)
  magneticChartInstance?.dispose()
})

</script>

<style scoped>
.dashboard-container {
  padding: 10px;
}
.stat-card {
  text-align: center;
}
.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #a0d8b3;
}
/* 16:9 iframe 容器 */
.iframe-container {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%; /* 16:9 Aspect Ratio */
  height: 0;
  overflow: hidden;
}
.iframe-container iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
</style>
