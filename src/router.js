import { createRouter, createWebHistory } from 'vue-router';
import { state } from './store/state';
import { ADMIN_ROLES, hasAnyRole } from './store/roles';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('./views/Login.vue')
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('./views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/estadisticas',
    name: 'estadisticas',
    component: () => import('./views/Estadisticas.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/comparador',
    name: 'comparador',
    component: () => import('./views/Comparador.vue'),
    meta: { requiresAuth: true, roles: ["SUPERUSER", "PRESIDENTE", "DESIGNADOR"] }
  },
  {
    path: '/canchas',
    name: 'canchas',
    component: () => import('./views/Canchas.vue'),
    meta: { requiresAuth: true, roles: ADMIN_ROLES }
  },
  {
    path: '/arbitros',
    name: 'arbitros',
    component: () => import('./views/Arbitros.vue'),
    meta: { requiresAuth: true, roles: ADMIN_ROLES }
  },
  {
    path: '/arbitros/:id/estadisticas',
    redirect: to => ({ path: '/estadisticas', query: { arbitro: to.params.id } }),
    meta: { requiresAuth: true }
  },
  {
    path: '/suspensiones',
    name: 'suspensiones',
    component: () => import('./views/Suspensiones.vue'),
    meta: { requiresAuth: true, roles: ADMIN_ROLES }
  },
  {
    path: '/designaciones',
    name: 'designaciones',
    component: () => import('./views/Designaciones.vue'),
    meta: { requiresAuth: true, roles: ADMIN_ROLES }
  },
  {
    path: '/buscar',
    name: 'buscar',
    component: () => import('./views/BuscarDesignaciones.vue'),
    meta: { requiresAuth: true, roles: ADMIN_ROLES }
  },
  {
    path: '/designaciones-viejas',
    name: 'designaciones-viejas',
    component: () => import('./views/DesignacionesViejas.vue'),
    meta: { requiresAuth: true, roles: ["SUPERUSER", "PRESIDENTE", "DESIGNADOR"] }
  },
  // Redireccionar cualquier otra ruta al dashboard
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !state.isAuthenticated) {
    next('/login');
  } else if (to.name === 'login' && state.isAuthenticated) {
    next('/');
  } else if (to.meta.roles && to.meta.roles.length > 0 && !hasAnyRole(to.meta.roles)) {
    next('/');
  } else {
    next();
  }
});

export default router;
