<template>
  <div class="cockpit-shell">
    <iframe :src="frameSrc" class="cockpit-frame" frameborder="0" scrolling="auto" allowfullscreen></iframe>
    <button class="admin-fab" @click="goAdmin" title="进入管理后台">
      <span class="fab-ico">⚙</span> 管理后台
    </button>
  </div>
</template>

<script setup>
// 数智驾驶舱 —— 全屏展示，右下角进入管理后台
import { useRouter } from 'vue-router'
import { useCockpitFrame } from '@/utils/cockpit'
const router = useRouter()
const frameSrc = useCockpitFrame('/cockpit.html', 'home')
const goAdmin = () => router.push('/dashboard')
</script>

<style scoped>
.cockpit-shell { position: fixed; inset: 0; width: 100vw; height: 100vh; background: #0b2a52; overflow: hidden; z-index: 3000; }
.cockpit-frame { width: 100%; height: 100%; border: 0; display: block; }
.admin-fab {
  position: fixed; right: 18px; bottom: 18px; z-index: 9999;
  display: flex; align-items: center; gap: 6px;
  padding: 8px 14px; border: 1px solid rgba(90,180,255,.55); border-radius: 6px;
  background: rgba(10,35,70,.82); color: #dff0ff; font-size: 12px; cursor: pointer;
  box-shadow: 0 6px 20px rgba(0,0,0,.35); transition: .18s;
}
.admin-fab:hover { background: rgba(24,100,190,.92); box-shadow: 0 6px 24px rgba(72,166,255,.55); }
.fab-ico { font-size: 14px; }
</style>