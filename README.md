# HomeApp - Aplicación Móvil

Frontend de la plataforma HomeApp. Es una aplicación nativa diseñada para ofrecer una experiencia fluida, permitiendo al usuario gestionar tareas, ver el precio de la luz y consultar el clima.

## Tecnologías

*   **React Native & Expo:** Desarrollo multiplataforma (iOS y Android).
*   **Nativewind:** Estilado rápido y consistente basado en Tailwind CSS.
*   **Axios:** Cliente HTTP para la comunicación con el Backend.

## Guía de Instalación Rápida

### 1. Requisitos
*   Tener la aplicación **Expo Go** instalada en tu teléfono físico (iOS o Android) o un emulador configurado.
*   Node.js (v18+)
*   [pnpm](https://pnpm.io/) (Recomendado)
*   Asegúrate de que tu dispositivo y tu ordenador están conectados a la **misma red WiFi**.

### 2. Configuración del Entorno
Para que la app funcione, **el servidor backend debe estar ejecutándose**. Además, asegúrate de que en tu cliente HTTP (Axios) estás apuntando a la IP local de tu ordenador (ej. `http://192.168.1.X:3000`) y no a `localhost`.

### 3. Instalación de Dependencias
Abre una terminal en la carpeta del frontend y ejecuta:
```bash
pnpm install
```

### 4. Ejecutar la Aplicación
Para levantar el servidor de desarrollo de Expo, ejecuta:
```bash
# Levantar el servidor de Expo (limpiando caché)
pnpm expo start -c
```