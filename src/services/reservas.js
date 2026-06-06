// Función para crear una reserva y actualizar cupos de la función
export async function crearReserva(reservaData) {
  // 1. Traer los datos actuales de la función de cine elegida
  const resFuncion = await fetch(`http://localhost:3000/funciones/${reservaData.funcionId}`);
  const funcion = await resFuncion.json();

  // Regla de negocio: Verificar si la función está activa
  if (funcion.estado === "Cancelada") {
    alert("No puedes reservar en una función cancelada");
    return;
  }

  // Regla de negocio: Verificar si hay asientos suficientes
  if (funcion.cuposDisponibles < reservaData.cantidadEntradas) {
    alert("No hay suficientes cupos disponibles");
    return;
  }

  // 2. Guardar la nueva reserva en el servidor (POST)
  await fetch(`http://localhost:3000/reservas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reservaData)
  });

  // 3. Calcular los nuevos cupos disponibles
  const nuevosCupos = funcion.cuposDisponibles - reservaData.cantidadEntradas;

  // 4. Actualizar la función en el servidor con los nuevos cupos (PATCH)
  await fetch(`http://localhost:3000/funciones/${funcion.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cuposDisponibles: nuevosCupos })
  });

  alert("¡Reserva creada con éxito!");
}
