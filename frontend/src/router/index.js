import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/layout/index.vue'
import { useUserStore } from '@/store/user'
import { joinPath } from '@/utils/path'

const modules = import.meta.glob('../views/**/*.vue')

const loadView = (component) => {
  if (!component) return () => import('@/views/error/404.vue')
  const key = `../views/${component}.vue`
  return modules[key] || (() => import('@/views/error/404.vue'))
}

export const constantRoutes = [
  { path: '/login', component: () => import('@/views/login/index.vue'), meta: { public: true } },
  {
    path: '/cockpit',
    name: 'Cockpit',
    component: () => import('@/views/cockpit/index.vue'),
    meta: { title: '公司级经营驾驶舱' }
  },
  {
    path: '/',
    name: 'Layout',
    component: Layout,
    redirect: '/cockpit',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页' }
      }
    ]
  }
]

/** 把后端菜单（M 目录 / C 菜单）摊平成 Layout 的子路由 */
export function buildRoutes(menus, parentPath = '') {
  const routes = []
  for (const menu of menus || []) {
    const path = menu.path || ''
    const fullPath = path.startsWith('/') ? path : `${parentPath}/${path}`.replace(/\/+/g, '/')
    if (menu.menuType === 'C') {
      routes.push({
        path: fullPath.replace(/^\//, ''),
        name: `menu-${menu.id}`,
        component: loadView(menu.component),
        meta: { title: menu.menuName, perms: menu.perms, icon: menu.icon }
      })
    } else if (menu.children && menu.children.length) {
      routes.push(...buildRoutes(menu.children, fullPath))
    }
  }
  return routes
}

/** 收集菜单树中所有 C 类型菜单的完整路径 */
function collectMenuPaths(menus, parentPath = '', acc = []) {
  for (const menu of menus || []) {
    const path = menu.path || ''
    const fullPath = path.startsWith('/') ? path : `${parentPath}/${path}`.replace(/\/+/g, '/')
    if (menu.menuType === 'C') {
      acc.push(fullPath.replace(/\/+$/, '') || '/')
    } else if (menu.children && menu.children.length) {
      collectMenuPaths(menu.children, fullPath, acc)
    }
  }
  return acc
}

const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes
})

let dynamicAdded = false

router.beforeEach(async (to, from, next) => {
  const store = useUserStore()
  if (to.meta.public) {
    return next()
  }
  if (!store.token) {
    return next(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
  const loaded = !!(store.user && store.user.userId)
  if (!loaded) {
    try {
      const data = await store.getInfo()
      if (!dynamicAdded) {
        buildRoutes(data.menus).forEach((route) => router.addRoute('Layout', route))
        router.addRoute({
          path: '/:pathMatch(.*)*',
          component: () => import('@/views/error/404.vue'),
          meta: { public: true }
        })
        dynamicAdded = true
      }
      // 非超级管理员：只能访问被授权菜单对应的路由；/dashboard（管理后台工作台，侧边栏仅显示其授权菜单）所有登录用户可访问
      if (!store.isAdmin) {
        const allowed = collectMenuPaths(store.menus)
        const target = to.path.replace(/\/+$/, '') || '/'
        if (target !== '/dashboard' && !allowed.includes(target)) {
          const home = allowed[0]
          if (home && home !== target) {
            return next(home)
          }
        }
      }
      return next({ ...to, replace: true })
    } catch (e) {
      store.reset()
      dynamicAdded = false
      return next('/login')
    }
  }
  if (!store.isAdmin) {
    const allowed = collectMenuPaths(store.menus)
    const target = to.path.replace(/\/+$/, '') || '/'
    if (target !== '/dashboard' && allowed.length && !allowed.includes(target)) {
      return next(allowed[0])
    }
  }
  return next()
})

export function resetRouter() {
  dynamicAdded = false
}

export default router
