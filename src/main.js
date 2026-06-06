import { initRouter } from "./utils/router.js";;

// Cuando el DOM esté completamente cargado, iniciamos el router.
// DOMContentLoaded garantiza que el elemento #app ya existe en el HTML.
document.addEventListener("DOMContentLoaded", () => {
  initRouter();
});
