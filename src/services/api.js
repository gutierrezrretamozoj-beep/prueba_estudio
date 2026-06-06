const API_URL = "http://localhost:3000";
/**
 * Busca un usuario en la base de datos simulada que coincida con las credenciales.
 */
export async function loginUser(email, password) {
  try {
    const response = await fetch(`${API_URL}/users?username=${email}&password=${password}`);
    
    if (!response.ok) {
      throw new Error("No se pudo conectar con el servidor de base de datos.");
    }

    const data = await response.json();

    if (data.length === 0) {
      throw new Error("El correo o la contraseña son incorrectos.");
    }

    // CORRECCIÓN CRUCIAL: Retornamos data[0] para extraer el objeto limpio y quitar el array []
    return data[0]; 
  } catch (error) {
    throw error;
  }
}


/**
 * Obtiene la lista completa de funciones o proyectos desde json-server.
 */
export async function obtenerProyectos() {
  try {
    const response = await fetch(`${API_URL}/funciones`); 
    if (!response.ok) throw new Error("No se pudo cargar la lista de proyectos.");
    return await response.json();
  } catch (error) {
    console.error("Error al obtener datos:", error);
    throw error;
  }
}

/**
 * Crea una nueva función de cine en el servidor.
 */
export async function crearFuncion(funcionData) {
  try {
    const response = await fetch(`${API_URL}/funciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(funcionData)
    });
    if (!response.ok) throw new Error("No se pudo crear la función.");
    return await response.json();
  } catch (error) {
    console.error("Error al crear función:", error);
    throw error;
  }
}

/**
 * Modifica parcialmente una función (cambiar su estado a 'Cancelada').
 */
export async function actualizarEstadoFuncion(id, nuevoEstado) {
  try {
    const response = await fetch(`${API_URL}/funciones/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado })
    });
    if (!response.ok) throw new Error("No se pudo actualizar la función.");
    return await response.json();
  } catch (error) {
    console.error("Error al actualizar función:", error);
    throw error;
  }
}

/**
 * Obtiene las reservas exclusivas del usuario logueado.
 * @param {string|number} userId - El ID del usuario actual.
 */
export async function obtenerMisReservas(userId) {
  try {
    // Convertimos a texto puro para garantizar compatibilidad con json-server
    const idTexto = String(userId).trim();

    // Hacemos la consulta al backend
    const response = await fetch(`${API_URL}/reservas?userId=${idTexto}`);
    if (!response.ok) throw new Error("No se pudieron cargar tus reservas.");
    
    const datos = await response.json();
    return datos;
  } catch (error) {
    console.error("Error al obtener reservas:", error);
    throw error;
  }
}

