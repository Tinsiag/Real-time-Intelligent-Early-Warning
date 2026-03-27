<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <template #header>
            <div class="clearfix">
              <span>总设备数</span>
            </div>
          </template>
          <div class="stat-value">{{ appStore.totalDevices }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <template #header>
            <div class="clearfix">
              <span>在线设备</span>
            </div>
          </template>
          <div class="stat-value" style="color: #67C23A">{{ appStore.onlineDevices }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <template #header>
            <div class="clearfix">
              <span>在线率</span>
            </div>
          </template>
          <div class="stat-value" style="color: #E6A23C">{{ appStore.onlineRate }}%</div>
        </el-card>
      </el-col>
      <el-col :span="6">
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

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="clearfix">
              <span>3D 监测视图</span>
            </div>
          </template>
          <div id="earthChart" style="height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="clearfix">
              <span>磁场强度趋势</span>
            </div>
          </template>
          <div id="magneticChart" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, computed, nextTick } from 'vue'
import { useAppStore } from '@/store/app'
import * as echarts from 'echarts'
import 'echarts-gl'

const appStore = useAppStore()

const pendingAlerts = computed(() => appStore.alerts.filter(a => a.status === 'pending').length)

let earthChartInstance: echarts.ECharts | null = null
let magneticChartInstance: echarts.ECharts | null = null
let timer: ReturnType<typeof setInterval>

const initEarthChart = () => {
  const chartDom = document.getElementById('earthChart')
  if (!chartDom) return
  earthChartInstance = echarts.init(chartDom)
  
  const pointsData = appStore.devices.map(d => {
    // Determine color based on alerts
    const hasPendingAlert = appStore.alerts.some(a => a.deviceSn === d.sn && a.status === 'pending')
    return {
      value: [d.lng, d.lat, 1], // lon, lat, value
      itemStyle: {
        color: hasPendingAlert ? '#ff0000' : '#00ff00'
      }
    }
  })

  const option = {
    backgroundColor: '#000',
    globe: {
      baseTexture: 'https://cdn.jsdelivr.net/gh/apache/echarts-website@asf-site/examples/data-gl/asset/earth.jpg',
      heightTexture: 'https://cdn.jsdelivr.net/gh/apache/echarts-website@asf-site/examples/data-gl/asset/bathymetry_bw_composite_4k.jpg',
      displacementScale: 0.04,
      shading: 'realistic',
      environment: 'https://cdn.jsdelivr.net/gh/apache/echarts-website@asf-site/examples/data-gl/asset/starfield.jpg',
      realisticMaterial: {
        roughness: 0.9
      },
      postEffect: {
        enable: true
      },
      light: {
        main: {
          intensity: 5,
          shadow: true
        },
        ambientCubemap: {
          texture: 'https://cdn.jsdelivr.net/gh/apache/echarts-website@asf-site/examples/data-gl/asset/pisa.hdr',
          diffuseIntensity: 0.2
        }
      },
      viewControl: {
        autoRotate: true,
        targetCoord: [103.8, 30.6] // Center to approximate region
      }
    },
    series: [{
      type: 'scatter3D',
      coordinateSystem: 'globe',
      symbolSize: 10,
      itemStyle: {
        opacity: 1
      },
      data: pointsData
    }]
  }

  earthChartInstance.setOption(option)
}

const initMagneticChart = () => {
  const chartDom = document.getElementById('magneticChart')
  if (!chartDom) return
  magneticChartInstance = echarts.init(chartDom)

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['X轴', 'Y轴', 'Z轴']
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [] as string[]
    },
    yAxis: {
      type: 'value'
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
  initEarthChart()
  initMagneticChart()

  window.addEventListener('resize', () => {
    earthChartInstance?.resize()
    magneticChartInstance?.resize()
  })
})

onUnmounted(() => {
  clearInterval(timer)
  earthChartInstance?.dispose()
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
  color: #409EFF;
}
</style>
