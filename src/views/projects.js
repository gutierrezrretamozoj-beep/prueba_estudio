import { obtenerProyectos, obtenerMisReservas } from "../services/api.js";
import { getCurrentUser } from "../services/auth.js";
import { crearReserva } from "../services/bookingService.js";
import { cancelarReservaBackend } from "../services/bookingService.js";
import { showToast } from "../utils/toast.js";

/**
 * Renderiza la cartelera y el historial de reservas con opción de cancelación.
 * @param {HTMLElement} container - El contenedor principal (#app)
 */
export async function renderProjects(container) {
  // Nos aseguramos de extraer el objeto puro si la sesión se guardó como un array de la API
  const rawUser = getCurrentUser();
  const user = Array.isArray(rawUser) ? rawUser[0] : rawUser;

  container.innerHTML = `
    <div style="font-family: sans-serif; background-color: #f3f4f6; min-height: 100vh;">
      
      <!-- Navbar -->
      <nav style="background-color: #1e293b; color: white; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 20px; font-weight: bold;">ProjectHub - Cartelera</span>
        <div style="display: flex; align-items: center; gap: 16px;">
          <span style="font-size: 14px; color: #cbd5e1;">Usuario: <strong>${user?.username || 'Usuario'}</strong></span>
          <button id="btn-cerrar-sesion" style="background-color: #ef4444; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: 600;">
            Salir
          </button>
        </div>
      </nav>

      <!-- Contenido Principal -->
      <div style="padding: 32px; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 40px;">
        
        <!-- SECCIÓN 1: CARTELERA -->
        <div>
          <h2 style="color: #1f2937; margin-bottom: 24px;">Funciones Disponibles</h2>
          <div id="lista-tarjetas" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px;">
            <p style="color: #6b7280;">Cargando cartelera...</p>
          </div>
        </div>

        <!-- SECCIÓN 2: HISTORIAL DEL USUARIO -->
        <div style="background-color: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
          <h2 style="color: #1f2937; margin-top: 0; margin-bottom: 16px; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px;">Mis Reservas Realizadas</h2>
          <div id="tabla-reservas-contenedor">
            <p style="color: #6b7280;">Cargando tus reservas...</p>
          </div>
        </div>

      </div>
    </div>
  `;

  // ── Evento de Cerrar Sesión ──────────────────────────────
  document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
    localStorage.removeItem("userSession");
    window.location.hash = "#login";
  });

  const listaContenedor = document.getElementById("lista-tarjetas");
  const tablaContenedor = document.getElementById("tabla-reservas-contenedor");

  // ── FUNCIÓN PARA CARGAR LA CARTELERA ─────────────────────
  async function cargarCartelera() {
    try {
      const proyectos = await obtenerProyectos();
      if (proyectos.length === 0) {
        listaContenedor.innerHTML = `<p style="color: #6b7280;">No hay funciones registradas.</p>`;
        return;
      }

      listaContenedor.innerHTML = "";
      proyectos.forEach((proyecto) => {
        if (proyecto.estado === "Cancelada") return;

        const tarjeta = document.createElement("div");
        tarjeta.style.backgroundColor = "white";
        tarjeta.style.padding = "20px";
        tarjeta.style.borderRadius = "8px";
        tarjeta.style.boxShadow = "0 2px 4px rgba(0,0,0,0.05)";
        tarjeta.style.display = "flex";
        tarjeta.style.flexDirection = "column";
        tarjeta.style.justifyContent = "space-between";

        const tituloPelicula = proyecto.pelicula || proyecto.nombre || "Película sin título";

        tarjeta.innerHTML = `
          <div>
            <h3 style="margin: 0 0 8px 0; color: #111827; font-size: 18px;">${tituloPelicula}</h3>
            <p style="margin: 4px 0; font-size: 14px; color: #4b5563;"><strong>Sala:</strong> ${proyecto.sala}</p>
            <p style="margin: 4px 0; font-size: 14px; color: #4b5563;"><strong>Horario:</strong> ${proyecto.fecha} - ${proyecto.hora}</p>
            <p style="margin: 12px 0 4px 0; font-size: 14px; color: #1f2937;">
              <strong>Cupos Disponibles:</strong> 
              <span style="color: ${proyecto.cuposDisponibles > 0 ? '#16a34a' : '#dc2626'}; font-weight: bold;">
                ${proyecto.cuposDisponibles}
              </span>
            </p>
          </div>
          <button class="btn-reservar" data-id="${proyecto.id}" style="width: 100%; margin-top: 16px; padding: 10px; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; background-color: #2563eb; color: white;">
            Reservar Entrada
          </button>
        `;

        tarjeta.querySelector(".btn-reservar").addEventListener("click", async (e) => {
          const cantidadInput = prompt(`¿Cuántas entradas deseas reservar para ${tituloPelicula}?`, "1");
          if (cantidadInput === null) return;

          const cantidad = parseInt(cantidadInput);
          if (isNaN(cantidad) || cantidad <= 0) {
            alert("Ingresa una cantidad válida.");
            return;
          }

          try {
            e.target.disabled = true;
            e.target.innerText = "Procesando...";

            const nuevaReserva = {
              usuario: user.username,
              userId: String(user.id),
              funcionId: proyecto.id,
              pelicula: tituloPelicula, 
              cantidadEntradas: cantidad,
              fechaReserva: "2026-06-05", 
              estado: "Confirmada"
            };

            await crearReserva(nuevaReserva);

            // ¡ACTIVADO AQUÍ EL TOAST! Solo sale al finalizar con éxito
            showToast("¡Reserva confirmada con éxito!", "success");

            renderProjects(container);
          } catch (err) {
            alert("Error al procesar la reserva.");
            e.target.disabled = false;
            e.target.innerText = "Reservar Entrada";
          }
        });

        listaContenedor.appendChild(tarjeta);
      });

    } catch (error) {
      listaContenedor.innerHTML = `<p style="color: #dc2626;">Error al conectar con el servidor.</p>`;
    }
  }

  // ── FUNCIÓN PARA CARGAR LAS RESERVAS CON BOTÓN CANCELAR ──
  async function cargarMisReservas() {
    try {
      const reservas = await obtenerMisReservas(String(user.id));

      if (reservas.length === 0) {
        tablaContenedor.innerHTML = `<p style="color: #6b7280; font-style: italic;">Aún no has realizado ninguna reserva.</p>`;
        return;
      }

      tablaContenedor.innerHTML = `
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px;">
          <thead>
            <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0; color: #64748b;">
              <th style="padding: 12px;">Película</th>
              <th style="padding: 12px;">Cantidad Entradas</th>
              <th style="padding: 12px;">Fecha de Compra</th>
              <th style="padding: 12px; text-align: center;">Acciones</th>
            </tr>
          </thead>
          <tbody>
            ${reservas.map(r => `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 12px; font-weight: bold; color: #1e293b;">${r.pelicula || "Película de Cine"}</td>
                <td style="padding: 12px; color: #475569;">${r.cantidadEntradas} ticket(s)</td>
                <td style="padding: 12px; color: #475569;">${r.fechaReserva}</td>
                <td style="padding: 12px; text-align: center;">
                  <button class="btn-cancelar-reserva" data-id="${r.id}" data-funcion="${r.funcionId}" data-cantidad="${r.cantidadEntradas}" style="background-color: #ef4444; color: white; border: none; padding: 6px 10px; border-radius: 4px; font-weight: bold; cursor: pointer; font-size: 12px;">
                    Cancelar Reserva
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

      // ── ESCUCHADOR PARA LOS BOTONES DE CANCELAR RESERVA ──
      tablaContenedor.querySelectorAll(".btn-cancelar-reserva").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          const idReserva = e.target.getAttribute("data-id");
          const idFuncion = e.target.getAttribute("data-funcion");
          const cantidad = parseInt(e.target.getAttribute("data-cantidad"));

          if (confirm("¿Estás seguro de que deseas cancelar esta reserva?")) {
            try {
              e.target.disabled = true;
              e.target.innerText = "Cancelando...";
              
              await cancelarReservaBackend(idReserva, idFuncion, cantidad);

              // ¡ACTIVADO AQUÍ EL TOAST! Solo sale al borrar con éxito
              showToast("Reserva eliminada. Cupos liberados.", "info");

              renderProjects(container);
            } catch (err) {
              e.target.disabled = false;
              e.target.innerText = "Cancelar Reserva";
            }
          }
        });
      });

    } catch (error) {
      tablaContenedor.innerHTML = `<p style="color: #dc2626;">No se pudo cargar tu historial de reservas.</p>`;
    }
  }

  await Promise.all([cargarCartelera(), cargarMisReservas()]);
}
