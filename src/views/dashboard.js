import { obtenerProyectos, crearFuncion, actualizarEstadoFuncion } from "../services/api.js";
import { getCurrentUser } from "../services/auth.js";

/**
 * Renderiza el Panel de Administración para Managers.
 * @param {HTMLElement} container - El contenedor principal (#app)
 */
export async function renderDashboard(container) {
  const user = getCurrentUser();

  // ESTRUCTURA BASE HTML
  container.innerHTML = `
    <div style="font-family: sans-serif; background-color: #f3f4f6; min-height: 100vh;">
      
      <!-- Navbar Superior -->
      <nav style="background-color: #0f172a; color: white; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 20px; font-weight: bold;">ProjectHub - Panel Manager</span>
        <div style="display: flex; align-items: center; gap: 16px;">
          <span style="font-size: 14px; color: #cbd5e1;">Administrador: <strong>${user?.username}</strong></span>
          <button id="btn-cerrar-admin" style="background-color: #ef4444; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-weight: 600;">
            Salir
          </button>
        </div>
      </nav>

      <!-- Panel de Contenido de Dos Columnas -->
      <div style="padding: 32px; max-width: 1400px; margin: 0 auto; display: grid; grid-template-columns: 1fr 2fr; gap: 32px;">
        
        <!-- COLUMNA 1: Formulario para Agregar Función -->
        <div style="background-color: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); height: fit-content;">
          <h3 style="margin-top: 0; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">Crear Nueva Función</h3>
          
          <form id="form-nueva-funcion" style="display: flex; flex-direction: column; gap: 12px; margin-top: 16px;">
            <div>
              <label style="display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 4px;">Nombre de la Película</label>
              <input type="text" id="peli-nombre" required style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 4px;">
            </div>
            <div>
              <label style="display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 4px;">Sala de Proyección</label>
              <input type="text" id="peli-sala" placeholder="Ej: Sala 1 o IMAX" required style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 4px;">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <div>
                <label style="display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 4px;">Fecha</label>
                <input type="date" id="peli-fecha" required style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 4px;">
              </div>
              <div>
                <label style="display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 4px;">Hora</label>
                <input type="time" id="peli-hora" required style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 4px;">
              </div>
            </div>
            <div>
              <label style="display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 4px;">Capacidad Total (Asientos)</label>
              <input type="number" id="peli-capacidad" min="1" required style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 4px;">
            </div>
            <button type="submit" style="background-color: #059669; color: white; border: none; padding: 10px; font-weight: bold; border-radius: 4px; cursor: pointer; margin-top: 8px;">
              Guardar Función
            </button>
          </form>
        </div>

        <!-- COLUMNA 2: Listado de Control y Monitoreo -->
        <div style="background-color: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
          <h3 style="margin-top: 0; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">Control de Cartelera</h3>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px; text-align: left;">
            <thead>
              <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0; color: #64748b;">
                <th style="padding: 12px;">Película</th>
                <th style="padding: 12px;">Sala</th>
                <th style="padding: 12px;">Horario</th>
                <th style="padding: 12px;">Cupos (Disp/Total)</th>
                <th style="padding: 12px;">Estado</th>
                <th style="padding: 12px; text-align: center;">Acciones</th>
              </tr>
            </thead>
            <tbody id="tabla-funciones-body">
              <tr>
                <td colspan="6" style="padding: 12px; color: #64748b;">Cargando cartelera...</td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  `;

  // BOTÓN CERRAR SESIÓN
  document.getElementById("btn-cerrar-admin").addEventListener("click", () => {
    localStorage.removeItem("userSession");
    window.location.hash = "#login";
  });

  // REFERENCIAS LOCALES DEL DOM
  const tablaBody = document.getElementById("tabla-funciones-body");
  const formNuevaFuncion = document.getElementById("form-nueva-funcion");

  // FUNCIÓN INTERNA PARA PINTAR LA TABLA DE CONTROL
  async function cargarTablaFunciones() {
    try {
      const funciones = await obtenerProyectos();
      if (funciones.length === 0) {
        tablaBody.innerHTML = `<tr><td colspan="6" style="padding: 12px; text-align: center; color: #64748b;">No hay funciones programadas.</td></tr>`;
        return;
      }

      tablaBody.innerHTML = "";
      funciones.forEach((f) => {
        const fila = document.createElement("tr");
        fila.style.borderBottom = "1px solid #e2e8f0";
        
        // Estilo condicional para el badge de estado
        const esActiva = f.estado !== "Cancelada";
        const badgeColor = esActiva ? "background-color: #d1fae5; color: #065f46;" : "background-color: #fee2e2; color: #991b1b;";

        fila.innerHTML = `
          <td style="padding: 12px; font-weight: bold; color: #1e293b;">${f.pelicula}</td>
          <td style="padding: 12px; color: #475569;">${f.sala}</td>
          <td style="padding: 12px; color: #475569;">${f.fecha}<br><small style="color:#94a3b8;">${f.hora}</small></td>
          <td style="padding: 12px; color: #475569;">${f.cuposDisponibles} / ${f.capacidadTotal}</td>
          <td style="padding: 12px;"><span style="padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: bold; ${badgeColor}">${f.estado || 'Activa'}</span></td>
          <td style="padding: 12px; text-align: center;">
            <button class="btn-cancelar-funcion" data-id="${f.id}" ${!esActiva ? 'disabled' : ''} style="background-color: ${esActiva ? '#ef4444' : '#cbd5e1'}; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: ${esActiva ? 'pointer' : 'not-allowed'}; font-weight: 600;">
              ${esActiva ? 'Cancelar' : 'Ya Cancelada'}
            </button>
          </td>
        `;
        tablaBody.appendChild(fila);
      });

      // ESCUCHADOR PARA EL BOTÓN DE CANCELAR FUNCIÓN (Regla de examen de Riwi)
      tablaBody.querySelectorAll(".btn-cancelar-funcion").forEach(btn => {
        btn.addEventListener("click", async (e) => {
          const id = e.target.getAttribute("data-id");
          if (confirm("¿Estás seguro de que deseas cancelar esta función del cine? (No se permitirán más reservas)")) {
            await actualizarEstadoFuncion(id, "Cancelada");
            cargarTablaFunciones(); // Refrescamos la tabla inmediatamente
          }
        });
      });

    } catch (err) {
      tablaBody.innerHTML = `<tr><td colspan="6" style="padding: 12px; text-align: center; color: #ef4444;">Error al cargar datos del servidor.</td></tr>`;
    }
  }

  // ACCIÓN DE ENVIAR EL FORMULARIO (CREAR FUNCIÓN)
  formNuevaFuncion.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const capacidad = parseInt(document.getElementById("peli-capacidad").value);
    
    const nuevaData = {
      pelicula: document.getElementById("peli-nombre").value.trim(),
      sala: document.getElementById("peli-sala").value.trim(),
      fecha: document.getElementById("peli-fecha").value,
      hora: document.getElementById("peli-hora").value,
      capacidadTotal: capacidad,
      cuposDisponibles: capacidad, // Al crearse, todos los cupos están libres
      estado: "Activa"
    };

    try {
      await crearFuncion(nuevaData);
      alert("¡Función creada con éxito en la cartelera!");
      formNuevaFuncion.reset(); // Limpia los inputs del formulario
      cargarTablaFunciones(); // Recarga la tabla para ver la nueva película sin recargar la página SPA
    } catch (error) {
      alert("Hubo un fallo al intentar guardar la función.");
    }
  });

  // Ejecución inicial al abrir la vista
  await cargarTablaFunciones();
}
