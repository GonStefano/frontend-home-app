###  Frontend
Este va en la carpeta donde tienes tu código de móvil. Explica a otros cómo levantar la app en sus propios teléfonos.

**Nombre del archivo:** `README.md` (dentro de la carpeta `/frontend` o `/mobile`)

```markdown
# HomeApp - Aplicación Móvil

Frontend de la plataforma HomeApp. Es una aplicación nativa diseñada para ofrecer una experiencia fluida, permitiendo al usuario gestionar tareas, ver el precio de la luz y consultar el clima.

## Tecnologías

*   **React Native & Expo:** Desarrollo multiplataforma (iOS y Android).
*   **Nativewind:** Estilado rápido y consistente basado en Tailwind CSS.
*   **Axios:** Cliente HTTP para la comunicación con el Backend.

## Guía de Instalación Rápida

### 1. Requisitos
*   Tener la aplicación **Expo Go** instalada en tu teléfono físico (iOS o Android).
*   Asegúrate de que tu teléfono y tu ordenador están conectados a la **misma red WiFi**.

### 2. Configuración del Backend
Para que la app funcione, **el servidor backend debe estar ejecutándose**. Además, asegúrate de que en tu cliente HTTP (Axios) estás apuntando a la IP local de tu ordenador (ej. `192.168.1.X:3000`) y no a `localhost`.

### 3. Ejecutar la Aplicación
Abre una terminal en esta carpeta y ejecuta:
```bash
# Instalar dependencias
pnpm install 

# Levantar el servidor de Expo
pnpm expo start -c