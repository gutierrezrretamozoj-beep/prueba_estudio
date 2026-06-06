import { getCurrentUser } from "../services/auth.js";
import { renderLogin } from "../views/login.js";
import { renderProjects } from "../views/projects.js";
import { renderDashboard } from "../views/dashboard.js";

export function handleRouting() {
  const container = document.getElementById("app");
  if (!container) return;

  // Limpieza preventiva del parpadeo del Yeti
  if (typeof container._yetiCleanup === "function") {
    container._yetiCleanup();
    container._yetiCleanup = null;
  }

  const hash = window.location.hash || "#login";
  const user = getCurrentUser();

  //  Guard de seguridad básico
  if (!user && hash !== "#login") {
    window.location.hash = "#login";
    return;
  }

  // Limpiamos el contenedor antes de inyectar la nueva pantalla
  container.innerHTML = ""; 

  // Rutas mapeadas de forma limpia para evitar errores de llaves en el switch
  if (hash === "#login") {
    renderLogin(container);
  } 
  else if (hash === "#dashboard") {
    renderDashboard(container);
  } 
  else if (hash === "#projects") {
    renderProjects(container);
  } 
  else {
    container.innerHTML = `<h1 style="padding: 32px; font-family: sans-serif;">404 - No Encontrado</h1>`;
  }
}

export function initRouter() {
  window.addEventListener("hashchange", handleRouting);
  window.addEventListener("DOMContentLoaded", handleRouting);
}

export function navigate(targetHash) {
  window.location.hash = targetHash;
}
