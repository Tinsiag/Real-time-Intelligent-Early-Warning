<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input v-model="listQuery.sn" placeholder="设备 SN 码" style="width: 200px;" class="filter-item" @keyup.enter="handleFilter" />
      <el-button class="filter-item" type="primary" icon="Search" @click="handleFilter">
        搜索
      </el-button>
      <el-button class="filter-item" style="margin-left: 10px;" type="primary" icon="Edit" @click="handleCreate">
        添加设备
      </el-button>
    </div>

    <el-table
      :data="filteredData"
      border
      fit
      highlight-current-row
      style="width: 100%; margin-top: 20px;"
    >
      <el-table-column label="SN 码" prop="sn" align="center" width="150" />
      <el-table-column label="安装地址" prop="address" align="center" />
      <el-table-column label="所属区域" prop="region" align="center" width="100" />
      <el-table-column label="经度" prop="lng" align="center" width="100" />
      <el-table-column label="纬度" prop="lat" align="center" width="100" />
      <el-table-column label="状态" class-name="status-col" width="100">
        <template #default="{row}">
          <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
            {{ row.status === 'online' ? '在线' : '离线' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="安装时间" prop="installTime" align="center" width="200" />
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="{row}">
          <el-button size="small" type="danger" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog :title="textMap[dialogStatus]" v-model="dialogFormVisible">
      <el-form ref="dataForm" :rules="rules" :model="temp" label-position="left" label-width="100px" style="width: 400px; margin-left:50px;">
        <el-form-item label="SN 码" prop="sn">
          <el-input v-model="temp.sn" />
        </el-form-item>
        <el-form-item label="安装地址" prop="address">
          <el-input v-model="temp.address" />
        </el-form-item>
        <el-form-item label="所属区域" prop="region">
          <el-select v-model="temp.region" class="filter-item" placeholder="请选择">
            <el-option v-for="item in ['A区', 'B区', 'C区']" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="经度" prop="lng">
          <el-input-number v-model="temp.lng" :precision="6" :step="0.01" />
        </el-form-item>
        <el-form-item label="纬度" prop="lat">
          <el-input-number v-model="temp.lat" :precision="6" :step="0.01" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="createData">确认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useAppStore } from '@/store/app'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'

const appStore = useAppStore()

const listQuery = reactive({
  sn: ''
})

const filteredData = computed(() => {
  return appStore.devices.filter(d => d.sn.includes(listQuery.sn))
})

const handleFilter = () => {
  // handled by computed
}

const dialogFormVisible = ref(false)
const dialogStatus = ref('create')
const textMap: Record<string, string> = {
  update: '编辑',
  create: '添加设备'
}

const temp = reactive({
  sn: '',
  address: '',
  region: '',
  lng: 103.8,
  lat: 30.6
})

const rules = {
  sn: [{ required: true, message: '必填项', trigger: 'blur' }],
  address: [{ required: true, message: '必填项', trigger: 'blur' }],
  region: [{ required: true, message: '必选项', trigger: 'change' }]
}

const dataForm = ref<FormInstance>()

const resetTemp = () => {
  temp.sn = ''
  temp.address = ''
  temp.region = ''
  temp.lng = 103.8
  temp.lat = 30.6
}

const handleCreate = () => {
  resetTemp()
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  dataForm.value?.clearValidate()
}

const createData = () => {
  dataForm.value?.validate((valid) => {
    if (valid) {
      if (appStore.devices.some(d => d.sn === temp.sn)) {
        ElMessage.error('SN 码已存在')
        return
      }
      appStore.addDevice({ ...temp })
      dialogFormVisible.value = false
      ElMessage.success('添加成功')
    }
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该设备?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    appStore.removeDevice(row.sn)
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>

<style scoped>
.filter-container {
  padding-bottom: 10px;
}
</style>
