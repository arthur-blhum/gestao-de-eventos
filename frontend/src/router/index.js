import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'selecao-persona',
    component: () => import('../views/selecaoPersona.vue')
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../views/admin.vue'),
    children: [
      {
        path: 'criar-eventos',
        name: 'admin-criar-eventos',
        component: () => import('../views/admin/criarEventos.vue')
      },
      {
        path: 'eventos',
        name: 'admin-eventos',
        component: () => import('../views/admin/eventos.vue')
      },
      {
        path: 'inscricoes',
        name: 'admin-inscricoes',
        component: () => import('../views/admin/inscricoes.vue')
      }
    ]
  },
  {
    path: '/usuario',
    name: 'usuario',
    component: () => import('../views/usuario.vue'),
    children: [
      {
        path: 'home',
        name: 'Usuario-home',
        component: () => import('../views/usuario/home.vue')
      },
      {
        path: 'eventos',
        name: 'Usuario-eventos',
        component: () => import('../views/usuario/eventos.vue')
      },
      {
        path: 'inscricoes',
        name: 'Usuario-inscricoes',
        component: () => import('../views/usuario/inscricoes.vue')
      }
    ]
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router