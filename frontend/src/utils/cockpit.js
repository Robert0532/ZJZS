import { computed } from 'vue'
import { useUserStore } from '@/store/user'

/**
 * 生成驾驶舱 iframe 地址，附带当前账号权限参数 p：
 *   admin -> p=all；其他账号 -> p=逗号分隔的权限标识（如 cockpit:mkt:view）
 * 驾驶舱页面据此控制右上角板块导航按钮（整体经营仅 admin 可访问）。
 */
export function useCockpitFrame(path, hash = '') {
  const store = useUserStore()
  return computed(() => {
    const p = store.isAdmin ? 'all' : store.perms.join(',')
    return `${path}?p=${encodeURIComponent(p)}${hash ? '#' + hash : ''}`
  })
}
