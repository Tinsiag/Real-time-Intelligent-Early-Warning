<template>
  <div class="app-container">
    <div class="filter-container">
      <el-button class="filter-item" type="primary" icon="Download" @click="handleDownload" :loading="downloadLoading">
        导出数据
      </el-button>
    </div>

    <el-table
      :data="appStore.alerts"
      border
      fit
      highlight-current-row
      style="width: 100%; margin-top: 20px;"
      :row-class-name="tableRowClassName"
    >
      <el-table-column label="设备 SN" prop="deviceSn" align="center" width="150" />
      <el-table-column label="告警级别" class-name="status-col" width="100">
        <template #default="{row}">
          <el-tag :type="getLevelTag(row.level)">
            {{ getLevelText(row.level) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="触发原因" prop="reason" align="center" />
      <el-table-column label="产生时间" prop="time" align="center" width="200" />
      <el-table-column label="状态" class-name="status-col" width="100">
        <template #default="{row}">
          <el-tag :type="row.status === 'resolved' ? 'success' : 'info'">
            {{ row.status === 'resolved' ? '已处理' : '待处理' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="{row}">
          <el-button v-if="row.status === 'pending'" size="small" type="success" @click="handleResolve(row)">
            标记已处理
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/store/app'
import { exportToCsv } from '@/utils'
import { ElMessage } from 'element-plus'

const appStore = useAppStore()
const downloadLoading = ref(false)

const getLevelTag = (level: string) => {
  if (level === 'high') return 'danger'
  if (level === 'medium') return 'warning'
  return 'info'
}

const getLevelText = (level: string) => {
  if (level === 'high') return '高级'
  if (level === 'medium') return '中级'
  return '低级'
}

const tableRowClassName = ({ row }: { row: any }) => {
  if (row.status === 'pending') {
    return 'warning-row'
  }
  return ''
}

const handleResolve = (row: any) => {
  appStore.resolveAlert(row.id)
  ElMessage.success('已标记处理')
}

const handleDownload = () => {
  downloadLoading.value = true
  const list = appStore.alerts
  const data = list.map(item => [
    item.deviceSn, 
    getLevelText(item.level), 
    item.reason, 
    item.time, 
    item.status === 'resolved' ? '已处理' : '待处理'
  ])
  
  data.unshift(['设备 SN', '告警级别', '触发原因', '产生时间', '状态'])
  
  exportToCsv('alert-records.csv', data)
  downloadLoading.value = false
}
</script>

<style>
.el-table .warning-row {
  --el-table-tr-bg-color: var(--el-color-warning-light-9);
}
</style>
