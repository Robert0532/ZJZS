<template>
  <router-view />
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 驾驶舱 iframe 右上角导航（如「商务采购」）请求跳转到应用内全屏路由
const onCockpitMessage = (e) => {
  const path = e && e.data && e.data.cockpitGo
  if (typeof path === 'string' && path.startsWith('/cockpit-')) {
    router.push(path)
  }
}

onMounted(() => window.addEventListener('message', onCockpitMessage))
onBeforeUnmount(() => window.removeEventListener('message', onCockpitMessage))
</script>
