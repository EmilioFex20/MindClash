# MindClash

MindClash es una aplicación desarrollada con **React Native** y **Expo**, con un backend totalmente gestionado en **Firebase**.  
Actualmente, la app tiene soporte exclusivo para **Android**, aunque se planea expandirla próximamente a **iOS** y **Web** (una vez se disponga de un entorno MacOS y se adapte la compatibilidad con Firebase Web).

---

##  Requisitos previos

Para ejecutar el proyecto, asegúrate de tener instalado y configurado lo siguiente:

- **JDK 17**  
- **Android Studio** (con un emulador configurado) o un **dispositivo Android físico**
- **Node.js** y **Expo CLI**

Además, debes crear un archivo `local.properties` dentro del directorio `/android`, especificando la ruta de tu SDK de Android.  
Ejemplo:

```bash
sdk.dir=C:/Users/{TuUsuario}/AppData/Local/Android/Sdk
```
---
## Archivo de configuración

El archivo google-services.json es requerido para que Firebase funcione correctamente.
Solo los colaboradores del proyecto tienen acceso a la versión actualizada de este archivo.
Asegúrate de colocarlo dentro de la carpeta:

```bash
/mindclash-app/android/app/google-services.json
```

---

## Soporte multiplataforma

Aunque el proyecto fue desarrollado con React Native, no tiene soporte web en este momento debido al uso de las librerías React Native Firebase, que no son compatibles con el entorno web.
En versiones futuras se planea refactorizar la base de código para integrar compatibilidad con Firebase Web y así habilitar el soporte multiplataforma.

---

## Ejecución del proyecto
Una vez tengas todo configurado:
```bash
# Instalar dependencias
npm install

# Iniciar el proyecto
npx expo run:android
```

Si usas un emulador de Android Studio, asegúrate de que esté corriendo antes de ejecutar el comando anterior.


---
## Licencia
Este proyecto es de uso académico y colaborativo dentro del ecosistema FoxCoding.
Cualquier reproducción o distribución requiere autorización de los autores.
