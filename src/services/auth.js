/**
 * Guarda los datos del usuario logueado en el LocalStorage.
 * @param {Object} user - Objeto con los datos del usuario.
 */
export function saveSession(user) {
  // Convertimos el objeto a texto para guardarlo en el navegador
  localStorage.setItem("userSession", JSON.stringify(user));
}

/**
 * Obtiene el usuario que tiene la sesión activa actualmente.
 * Retorna null si no hay nadie logueado.
 */
export function getCurrentUser() {
  const session = localStorage.getItem("userSession");
  return session ? JSON.parse(session) : null;
}

/**
 * Borra por completo los datos de la sesión del navegador.
 */
export function clearSession() {
  localStorage.removeItem("userSession");
}
