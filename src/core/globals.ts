import { Router } from 'vue-router';

const globals = {
  router: null as null | Router,
  /** Rutas a las que el kit redirige ante errores de sesión/permisos. Se pueden cambiar desde la app. */
  routes: {
    forbidden: '/forbidden',
    auth: '/auth',
    home: '/',
  },
};

export default globals;
