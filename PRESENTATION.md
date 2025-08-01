# Presentación: Seguridad del Sistema de Login y Conexión a Base de Datos

Este documento describe las medidas de seguridad y los protocolos de conexión para el sistema de autenticación de usuarios.

---

## 1. Conexión a la Base de Datos

- **Tecnología**: La aplicación se conecta a una base de datos **PostgreSQL** utilizando el **ORM Prisma**.
- **Configuración Segura**: La cadena de conexión de la base de datos (`DATABASE_URL`) se almacena como una variable de entorno en el archivo `.env`. Este archivo está incluido en `.gitignore` y **nunca** se versiona, evitando que las credenciales sensibles se expongan en el código fuente.
- **Proceso de Conexión**: Prisma utiliza la `DATABASE_URL` para establecer una conexión segura y eficiente con la base de datos para todas las operaciones de datos.

---

## 2. Seguridad en el Registro de Usuarios

- **Endpoint**: `POST /api/auth/register`
- **Hashing de Contraseñas**: Antes de crear un nuevo usuario, su contraseña no se guarda directamente. En su lugar, se hashea de forma segura utilizando la librería **`bcryptjs`**.
  - Se genera un "salt" único para cada contraseña, lo que protege contra ataques de tablas precalculadas (rainbow tables).
  - Solo el hash resultante se almacena en el campo `hashPassword` de la tabla `Cliente`.

---

## 3. Seguridad en el Login y la Autenticación

- **Endpoint**: `POST /api/auth/login`

### Paso 1: Búsqueda del Usuario
- El sistema busca en la base de datos un usuario que coincida con el `email` proporcionado.

### Paso 2: Comparación Segura de Contraseñas
- La contraseña introducida por el usuario se compara con el hash almacenado mediante `bcrypt.compare()`.
- Esta función realiza la comparación de forma segura sin necesidad de desencriptar nunca el hash de la contraseña almacenada.
- **Medida de Seguridad**: Para evitar ataques de enumeración de usuarios (donde un atacante intenta adivinar correos electrónicos válidos), la API devuelve un mensaje de error genérico `"Credenciales inválidas"` tanto para usuarios inexistentes como para contraseñas incorrectas.

### Paso 3: Gestión de Sesiones con JSON Web Tokens (JWT)
- Si la autenticación tiene éxito, se genera un **JWT** que se firma con una clave secreta (`JWT_SECRET`).
- **Secreto del JWT**: Este secreto también se almacena como una variable de entorno segura. La aplicación no se iniciará si falta este secreto.
- **Contenido del Token (Payload)**: El token contiene datos no sensibles del usuario, como `userId`, `nombre` y `email`.
- **Expiración del Token**: Cada token está configurado para expirar en **1 hora**. Esta es una buena práctica de seguridad que limita el tiempo que un atacante podría usar un token comprometido.

### Paso 4: Respuesta al Cliente
- El JWT firmado se envía de vuelta al cliente. La aplicación cliente debe entonces incluir este token en la cabecera `Authorization` para cualquier solicitud posterior que requiera autenticación.

---

Este enfoque de múltiples capas garantiza que el proceso de autenticación sea robusto y que las credenciales de los usuarios estén protegidas en todo momento.
