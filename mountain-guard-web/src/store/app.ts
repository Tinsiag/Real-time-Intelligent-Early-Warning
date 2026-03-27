import { defineStore } from 'pinia'
import { generateUUID, randomNum } from '@/utils'
import dayjs from 'dayjs'

export interface Device {
  sn: string
  address: string
  region: string
  lng: number
  lat: number
  status: 'online' | 'offline'
  installTime: string
}

export interface Alert {
  id: string
  deviceSn: string
  level: 'low' | 'medium' | 'high'
  reason: string
  time: string
  status: 'pending' | 'resolved'
}

export const useAppStore = defineStore('app', {
  state: () => ({
    devices: [] as Device[],
    alerts: [] as Alert[],
    isCollapse: false,
  }),
  getters: {
    totalDevices: (state) => state.devices.length,
    onlineDevices: (state) => state.devices.filter(d => d.status === 'online').length,
    onlineRate: (state) => {
      if (state.devices.length === 0) return 0
      return Math.round((state.devices.filter(d => d.status === 'online').length / state.devices.length) * 100)
    }
  },
  actions: {
    initMockData() {
      // Init some devices
      const mockDevices: Device[] = [
        { sn: 'SN-X1-001', address: '南坡1号观测点', region: 'A区', lng: 103.8, lat: 30.6, status: 'online', installTime: dayjs().subtract(10, 'day').format('YYYY-MM-DD HH:mm:ss') },
        { sn: 'SN-X1-002', address: '南坡2号观测点', region: 'A区', lng: 103.81, lat: 30.62, status: 'online', installTime: dayjs().subtract(9, 'day').format('YYYY-MM-DD HH:mm:ss') },
        { sn: 'SN-Y2-001', address: '北坡悬崖区', region: 'B区', lng: 103.78, lat: 30.65, status: 'offline', installTime: dayjs().subtract(5, 'day').format('YYYY-MM-DD HH:mm:ss') },
      ]
      this.devices = mockDevices

      // Init some alerts
      const mockAlerts: Alert[] = [
        { id: generateUUID(), deviceSn: 'SN-X1-001', level: 'low', reason: '设备离线', time: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), status: 'resolved' },
        { id: generateUUID(), deviceSn: 'SN-X1-002', level: 'high', reason: '磁场倾斜角 > 15°', time: dayjs().subtract(10, 'minute').format('YYYY-MM-DD HH:mm:ss'), status: 'pending' },
      ]
      this.alerts = mockAlerts
    },
    addDevice(device: Omit<Device, 'status' | 'installTime'>) {
      this.devices.push({
        ...device,
        status: 'online',
        installTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
      })
    },
    removeDevice(sn: string) {
      this.devices = this.devices.filter(d => d.sn !== sn)
    },
    addRandomAlert() {
      if (this.devices.length === 0) return
      const randomDevice = this.devices[randomNum(0, this.devices.length - 1)]
      const levels: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high']
      const reasons = ['磁场倾斜角 > 15°', 'T > 60°C', '电压过低', '通讯异常', 'Z轴位移异常']
      
      this.alerts.unshift({
        id: generateUUID(),
        deviceSn: randomDevice.sn,
        level: levels[randomNum(0, 2)],
        reason: reasons[randomNum(0, reasons.length - 1)],
        time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        status: 'pending'
      })
      
      // Keep only recent 100 alerts
      if (this.alerts.length > 100) {
        this.alerts.pop()
      }
    },
    resolveAlert(id: string) {
      const alert = this.alerts.find(a => a.id === id)
      if (alert) {
        alert.status = 'resolved'
      }
    },
    toggleSidebar() {
      this.isCollapse = !this.isCollapse
    }
  }
})
