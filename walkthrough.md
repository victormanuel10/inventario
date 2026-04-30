# Sistema de Inventario y Préstamos Completado

Se ha finalizado con éxito la implementación del sistema "Inventario" (Inventario y Préstamos), cumpliendo con los requisitos de la base de datos y utilizando buenas prácticas en React y Node.js.

## Cambios Realizados

> [!NOTE]
> Todos los módulos (Backend y Frontend) están instalados, configurados y ejecutándose actualmente en segundo plano en tu entorno web local (Frontend usualmente en `http://localhost:5173`).

### 1. Sistema de Autenticación y Seguridad
- **Backend:** Se integró `bcrypt` para el cifrado seguro de contraseñas y `jsonwebtoken` para la protección de endpoints.
- **Frontend:** Creamos un `AuthContext` sólido que intercepta peticiones locales y redirige a la vista de `/login` si las credenciales fallan, utilizando un diseño de *Glassmorphism*.
- **Semilla de Base de Datos (Seeding):** Se creó la base de datos con tu esquema customizado y se sembró con categorías, ubicaciones y un usuario administrador inicial:
  * **Usuario:** `admin@empresa.com`
  * **Contraseña:** `123456`

### 2. Módulo de Inventario (Assets)
- **Carga de Imágenes:** Integrado con `multer` para guardar imágenes de los equipos.
- **Campos Estrictos:** Inclusión de campos `codigo` y control de bajas temporales (Baja Lógica / Soft Delete).
- **Interfaz UI:** Cuadrícula dinámica interactiva y tarjetas responsivas que permiten Ver, Filtrar, y Crear dispositivos.

### 3. Módulo de Préstamos Transaccional
- **Disponibilidad:** Reglas que impiden prestar un equipo en reparación, dado de baja, o que ya se encuentra prestado.
- **Registro a Proyectos:** Requerimiento del destinatario final («receptor», su «cédula» y el «proyecto» relacionado).
- **Trazabilidad de Operador:** El sistema extrae de forma segura y automática la identidad del usuario a través del token y graba sus transacciones.
- **Devoluciones Controladas:** El sistema actualiza el estado del inventario dependiendo del "Estado" ingresado en la devolución e incrusta un registro del momento real de entrega con anotaciones (ej. Si la pantalla ahora está rota).

## Cómo Validar (Verification)

> [!TIP]
> **Procesos en Ejecución**: Tu aplicación ya se encuentra levantada en dos servidores locales en tu máquina:
> 1. Servidor Node/Express en el **Puerto 3001**
> 2. Servidor Vite/React (normalmente en **localhost:5173** o similares)

Puedes abrir tu navegador e ingresar en la URL de frontend que generó Vite y seguir estos pasos para comprobar la funcionalidad:

1. **Inicia Sesión:** 
   - Utiliza `admin@empresa.com` y `123456`.
2. **Carga un Equipo:**
   - Haz clic en `Nuevo Equipo`. Añade un código placa, selecciona una foto y regístralo.
   - Verifica que el registro aparece listado.
3. **Crea un Préstamo:** 
   - Ve a la pestaña **Préstamos** usando la barra de navegación en la parte superior.
   - Haz clic en *Registrar Salida*.
   - Comprueba que solo aparecen unidades en tu select con el *estado* Disponible.
   - Llena los datos y el proyecto, y valida el guardado.
4. **Devuelve un Equipo:**
   - En el historial, identifica el préstamo con ícono de "En Préstamo".
   - Presiona devolver y verifica que su estado posterior regrese a la disponibilidad en la vista de *Inventarios*.
