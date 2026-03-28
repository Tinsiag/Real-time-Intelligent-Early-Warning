<template>
  <div class="login-container">
    <div class="login-box">
      <h2 class="title">山区卫士</h2>
      <p class="subtitle">基于网状分布的山体滑坡智能预警系统</p>
      
      <el-form :model="form" :rules="rules" ref="loginFormRef" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名 (admin)"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码 (123456)" @keyup.enter="handleLogin"></el-input>
        </el-form-item>
        <el-button type="primary" class="login-btn" @click="handleLogin" :loading="loading">
          登 录
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import { generateUUID } from '@/utils'
import type { FormInstance } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate((valid) => {
    if (valid) {
      if (form.username === 'admin' && form.password === '123456') {
        loading.value = true
        setTimeout(() => {
          userStore.login(generateUUID(), form.username)
          ElMessage.success('登录成功')
          router.push('/')
          loading.value = false
        }, 1000) // mock network delay
      } else {
        ElMessage.error('用户名或密码错误！')
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(to bottom, #3c7051, #18271d);
  background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
}

.login-box {
  width: 400px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
}

.title {
  color: #fff;
  text-align: center;
  margin: 0;
  font-size: 24px;
}

.subtitle {
  color: #aaa;
  text-align: center;
  margin: 10px 0 30px;
  font-size: 14px;
}

:deep(.el-form-item__label) {
  color: #eee;
}

:deep(.el-input__wrapper) {
  background-color: rgba(255, 255, 255, 0.1);
  box-shadow: none;
}
:deep(.el-input__inner) {
  color: #fff;
}

.login-btn {
  width: 100%;
  margin-top: 20px;
}
</style>
