const API_URL = "http://localhost:3000";

/**
 * Crea una reserva en el servidor simulado y descuenta los cupos de la función.
 */
export async function crearReserva(reservaData) {
  try {
    // 1. Traer los datos actuales de la función de cine elegida
    const resFuncion = await fetch(`${API_URL}/funciones/${reservaData.funcionId}`);
    const funcion = await resFuncion.json();

    if (funcion.estado === "Cancelada") {
      alert("No puedes reservar en una función cancelada");
      return;
    }

    if (funcion.cuposDisponibles < reservaData.cantidadEntradas) {
      alert("No hay suficientes cupos disponibles");
      return;
    }

    // Aseguramos que la fecha se extraiga limpia como texto plano 'AAAA-MM-DD'
    let fechaFormateada = reservaData.fechaReserva;
    if (Array.isArray(reservaData.fechaReserva)) {
      fechaFormateada = reservaData.fechaReserva[0];
    }

    // 2. Guardar la nueva reserva con las claves EXACTAS del db.json
    await fetch(`${API_URL}/reservas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario: String(reservaData.usuario),
        userId: String(reservaData.userId), // Mantenemos el String directo ("3") para la query exacta
        funcionId: String(reservaData.funcionId),
        pelicula: String(reservaData.pelicula || funcion.pelicula), 
        cantidadEntradas: Number(reservaData.cantidadEntradas),
        fechaReserva: String(fechaFormateada), 
        estado: "Confirmada"
      })
    });

    // 3. Calcular los nuevos cupos disponibles
    const nuevosCupos = funcion.cuposDisponibles - reservaData.cantidadEntradas;

    // 4. Actualizar la función en el servidor con los nuevos cupos (PATCH)
    await fetch(`${API_URL}/funciones/${funcion.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cuposDisponibles: nuevosCupos })
    });

    alert("¡Reserva creada con éxito!");
  } catch (error) {
    console.error("Error en el servicio crearReserva:", error);
    alert("Ocurrió un error al procesar tu reserva en el servidor.");
  }
}

/**
 * Elimina una reserva del sistema y le devuelve los cupos a la función de cine.
 */
export async function cancelarReservaBackend(reservaId, funcionId, cantidadEntradas) {
  try {
    const resFuncion = await fetch(`${API_URL}/funciones/${funcionId}`);
    const funcion = await resFuncion.json();

    const nuevosCupos = funcion.cuposDisponibles + cantidadEntradas;

    await fetch(`${API_URL}/funciones/${funcionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cuposDisponibles: nuevosCupos })
    });

    await fetch(`${API_URL}/reservas/${reservaId}`, {
      method: "DELETE"
    });

    alert("¡Reserva cancelada con éxito! Tus cupos han sido liberados.");
    return true;
  } catch (error) {
    console.error("Error al cancelar la reserva:", error);
    alert("No se pudo procesar la cancelación.");
    throw error;
  }
}
