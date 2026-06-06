import { loginUser } from "../services/api.js";
import { saveSession } from "../services/auth.js";
import { navigate } from "../utils/router.js";
import { showToast } from "../utils/toast.js";

/**
 * Renderiza un formulario de inicio de sesión limpio y funcional.
 * @param {HTMLElement} container - El contenedor de la SPA (#app)
 */
export function renderLogin(container) {
  // Inyectamos el HTML estructurado directamente con estilos en línea fáciles de leer
  container.innerHTML = `
    <div style="display: flex; min-height: 100vh; align-items: center; justify-content: center; background-color: #f3f4f6; font-family: sans-serif; padding: 20px;">
      <div style="background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); width: 100%; max-width: 400px;">
        
        <!-- Encabezado -->
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="font-size: 28px; font-weight: bold; color: #1f2937; margin: 0 0 8px 0;">ProjectHub</h2>
          <p style="font-size: 14px; color: #6b7280; margin: 0;">Ingresa tus credenciales para acceder</p>
        </div>

        <!-- Alerta de Error (Oculta por defecto) -->
        <div id="login-error" style="display: none; background-color: #fee2e2; color: #dc2626; padding: 12px; border-radius: 6px; font-size: 14px; font-weight: 500; margin-bottom: 16px; text-align: center;">
        </div>

        <!-- Formulario -->
        <form id="form-login" style="display: flex; flex-direction: column; gap: 16px;">
          <div>
            <label style="display: block; font-size: 14px; font-weight: 500; color: #374151; margin-bottom: 6px;" for="email">Correo electrónico</label>
            <input type="email" id="email" required style="width: 100%; padding: 10px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 15px; box-sizing: border-box;" placeholder="usuario@cine.com">
          </div>

          <div>
            <label style="display: block; font-size: 14px; font-weight: 500; color: #374151; margin-bottom: 6px;" for="password">Contraseña</label>
            <input type="password" id="password" required style="width: 100%; padding: 10px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 15px; box-sizing: border-box;" placeholder="••••••••">
          </div>

          <button type="submit" id="login-btn" style="width: 100%; background-color: #2563eb; color: white; border: none; padding: 12px; font-size: 16px; font-weight: 600; border-radius: 6px; cursor: pointer; margin-top: 8px; transition: background-color 0.2s;">
            Iniciar Sesión
          </button>
        </form>

        <!-- Pistas de credenciales conectadas a tu db.json real -->
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; line-height: 1.6;">
          <strong style="color: #4b5563; display: block; margin-bottom: 4px;">Usuarios de prueba disponibles:</strong>
          • Admin/Manager: <code style="background-color: #f3f4f6; padding: 2px 4px; border-radius: 4px;">admin@cine.com</code> / <code>A123456</code><br>
          • Colaborador 1: <code style="background-color: #f3f4f6; padding: 2px 4px; border-radius: 4px;">user1@cine.com</code> / <code>B123456</code><br>
          • Colaborador 2: <code style="background-color: #f3f4f6; padding: 2px 4px; border-radius: 4px;">user2@cine.com</code> / <code>C123456</code>
        </div>

      </div>
    </div>
  `;

  // ── Captura de Referencias del DOM ───────────────────────
  const loginForm = document.getElementById("form-login");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const errorMsg = document.getElementById("login-error");
  const loginBtn = document.getElementById("login-btn");

  // ── Gestión del Evento Submit ────────────────────────────
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const emailValue = emailInput.value.trim();
    const passwordValue = passwordInput.value.trim();

    try {
      errorMsg.style.display = "none";
      errorMsg.innerText = "";
      loginBtn.disabled = true;
      loginBtn.style.backgroundColor = "#93c5fd";
      loginBtn.innerText = "Validando acceso...";

      const userData = await loginUser(emailValue, passwordValue);
      saveSession(userData);

      // ¡AQUÍ VA EL TOAST DE ÉXITO! Solo saldrá cuando ingresen bien los datos
      showToast("¡Bienvenido al sistema!", "success");

      if (userData.role === "manager" || userData.role === "admin") {
        navigate("#dashboard");
      } else {
        navigate("#projects");
      }

    } catch (error) {
      errorMsg.innerText = error.message || "Credenciales incorrectas o fallo de conexión.";
      errorMsg.style.display = "block";

      // ¡AQUÍ VA EL TOAST DE ERROR! Solo saldrá si las credenciales fallan
      showToast("Correo o contraseña incorrectos", "error");

      loginBtn.disabled = false;
      loginBtn.style.backgroundColor = "#2563eb";
      loginBtn.innerText = "Iniciar Sesión";
    }
  });
}
