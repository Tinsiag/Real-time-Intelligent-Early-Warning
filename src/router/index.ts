import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import Layout from '@/components/Layout.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login/index.vue'),
    meta: {
      title: '登录'
    }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard/index.vue'),
        meta: {
          title: '综合监控大屏',
          icon: 'Monitor'
        }
      },
      {
        path: 'device',
        name: 'DeviceAssets',
        component: () => import('@/views/DeviceAssets/index.vue'),
        meta: {
          title: '设备管理',
          icon: 'Setting'
        }
      },
      {
        path: 'alert',
        name: 'AlertCenter',
        component: () => import('@/views/AlertCenter/index.vue'),
        meta: {
          title: '预警中心',
          icon: 'Warning'
        }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()
  if (to.name !== 'Login' && !userStore.token) {
    next({ name: 'Login' })
  } else if (to.name === 'Login' && userStore.token) {
    next({ name: 'Dashboard' })
  } else {
    next()
  }
})

export default router
