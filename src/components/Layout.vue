<template>
  <el-container class="layout-container">
    <el-aside :width="appStore.isCollapse ? '64px' : '200px'" class="aside">
      <div class="logo">
        <span v-if="!appStore.isCollapse">山区卫士系统</span>
        <span v-else>卫士</span>
      </div>
      <el-menu
        :default-active="route.path"
        class="el-menu-vertical"
        :collapse="appStore.isCollapse"
        background-color="transparent"
        text-color="#bfcbd9"
        active-text-color="#a0d8b3"
        router
      >
        <el-menu-item index="/dashboard">
          <el-icon><Monitor /></el-icon>
          <template #title>综合监控大屏</template>
        </el-menu-item>
        <el-menu-item index="/device">
          <el-icon><Setting /></el-icon>
          <template #title>设备管理</template>
        </el-menu-item>
        <el-menu-item index="/alert">
          <el-icon><Warning /></el-icon>
          <template #title>预警中心</template>
        </el-menu-item>
      </el-menu>
    </el-aside>
    
    <el-container class="main-container">
      <el-header class="header">
        <div class="header-left">
          <el-icon class="toggle-icon" @click="appStore.toggleSidebar">
            <Fold v-if="!appStore.isCollapse" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <el-dropdown trigger="click">
            <span class="el-dropdown-link userinfo-inner">
              <img src="https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif" />
              {{ userStore.username }}<el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Monitor, Setting, Warning, Fold, Expand, ArrowDown } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()

const logout = () => {
  ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.logout()
    router.push('/login')
    ElMessage.success('注销成功')
  }).catch(() => {})
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  width: 100%;
}

.aside {
  background-color: rgba(24, 39, 29, 0.8);
  border-right: 1px solid rgba(60, 112, 81, 0.5);
  transition: width 0.28s;
  overflow: hidden;
  backdrop-filter: blur(10px);
}

.logo {
  height: 50px;
  line-height: 50px;
  text-align: center;
  color: #a0d8b3;
  font-weight: 600;
  font-size: 16px;
  background-color: rgba(0, 0, 0, 0.2);
  border-bottom: 1px solid rgba(60, 112, 81, 0.5);
}

.el-menu-vertical {
  border-right: none;
  background-color: transparent !important;
}

:deep(.el-menu-item) {
  color: #fff;
}

:deep(.el-menu-item.is-active) {
  color: #a0d8b3 !important;
  background-color: rgba(60, 112, 81, 0.4) !important;
  border-right: 3px solid #a0d8b3;
}

:deep(.el-menu-item:hover) {
  background-color: rgba(60, 112, 81, 0.3) !important;
}

.main-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  height: 50px;
  line-height: 50px;
  border-bottom: 1px solid rgba(60, 112, 81, 0.5);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  background-color: rgba(24, 39, 29, 0.8);
  backdrop-filter: blur(10px);
}

.header-left {
  display: flex;
  align-items: center;
}

.toggle-icon {
  font-size: 20px;
  cursor: pointer;
  margin-right: 15px;
  color: #a0d8b3;
}

:deep(.el-breadcrumb__inner) {
  color: #ccc !important;
}
:deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: #fff !important;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
}

.userinfo-inner {
  cursor: pointer;
  color: #a0d8b3;
  display: flex;
  align-items: center;
}

.userinfo-inner img {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  margin-right: 10px;
  border: 1px solid #a0d8b3;
}

.main-content {
  background-color: transparent;
  padding: 20px;
  overflow-y: auto;
}

.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all .5s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
