# Documentación Técnica del Proyecto: Closetly
**Sistema Móvil de Comercio Electrónico Multiplataforma**

---

## Ficha del Proyecto

| Campo | Detalle |
| :--- | :--- |
| **Nombre de la Aplicación** | Closetly |
| **Repositorio / Paquete** | `tienda-ropa-app` (`frontend_proyecto`) |
| **Tipo de Sistema** | Aplicación Móvil Híbrida Multiplataforma (Android / iOS / Web) |
| **Versión** | 1.0.0 |
| **Framework Base** | Expo SDK 58 / React Native 0.88.0 / React 19.3.0 |
| **Enrutamiento** | Expo Router (File-based routing con tipado estricto) |
| **Arquitectura de Comunicación** | Cliente-Servidor desacoplado mediante API REST (Django / DRF) |

---

## 1. Resumen Ejecutivo (Abstract)

**Closetly** es una solución móvil de comercio electrónico enfocada en el sector retail de moda y calzado. La aplicación resuelve la necesidad de una experiencia de compra ágil, intuitiva y visualmente atractiva para el consumidor final, integrando a su vez herramientas de gestión comercial y administración de inventario en tiempo real para el personal de la tienda (*Staff*).

El sistema está construido bajo una arquitectura modular y reactiva, garantizando alta fidelidad en animaciones, persistencia segura de credenciales respaldada por hardware, carga eficiente de recursos multimedia y una gestión de stock atómica para prevenir ventas inconsistentes.

---

## 2. Objetivos del Proyecto

### 2.1. Objetivo General
Desarrollar una aplicación móvil multiplataforma completa que digitalice el ciclo de comercialización de prendas de vestir y calzado, integrando navegación por catálogo, carrito de compras, seguimiento de pedidos y administración de catálogo en un único entorno seguro.

### 2.2. Objetivos Específicos
1. **Garantizar la seguridad de las sesiones:** Implementar autenticación basada en tokens protegidos en almacenamiento seguro del dispositivo (*Hardware Keystore / Keychain*).
2. **Brindar una experiencia de compra personalizada:** Segmentar productos por categorías, marcas, rangos de precio, colores y escalas de tallas heterogéneas (alfanuméricas como XS-XL, numéricas en calzado MX y edades infantiles).
3. **Optimizar el rendimiento en red:** Reducir la sobrecarga en transferencias mediante paginación, filtros con *debounce* y construcción binaria manual de solicitudes *multipart*.
4. **Empoderar al personal administrativo:** Proveer interfaces seguras dentro de la misma aplicación para crear, editar y eliminar prendas y categorías, incluyendo la carga directa de fotografías.

---

## 3. Arquitectura del Sistema

### 3.1. Diagrama de Capas del Software

```mermaid
flowchart TD
    subgraph UI["Capa de Presentación (UI / UX)"]
        A1["Pantallas de Autenticación (Login / Registro)"]
        A2["Pestañas Principales (Inicio, Catálogo, Carrito, Favoritos, Perfil)"]
        A3["Panel de Administración (Prendas, Categorías, Formulario)"]
        A4["Detalles Modales y Secundarios (Prenda, Pedido, Ajustes)"]
    end

    subgraph State["Capa de Estado Global (Context API)"]
        B1["AuthContext: Token, Usuario, Rol isStaff"]
        B2["CartContext: Contador de piezas y mapa de ítems"]
        B3["CatalogoContext: Categorías y marcas en memoria"]
        B4["SettingsContext: Tamaño de página preferido"]
    end

    subgraph Service["Capa de Servicios y Red"]
        C1["http.ts: Fetch con timeout y manejo de errores"]
        C2["api.ts: Inyección de cabecera Token y captura de 401"]
        C3["multipart.ts: Constructor binario de imágenes en Uint8Array"]
        C4["tokenStorage.ts: Abstracción de expo-secure-store"]
    end

    subgraph Backend["Servidor Central (API REST)"]
        D1["Django REST Framework (:8000)"]
        D2["Base de Datos Relacional"]
        D3["Almacenamiento de Media / Imágenes"]
    end

    UI --> State
    State --> Service
    Service --> Backend
```

---

## 4. Requerimientos del Sistema

### 4.1. Requerimientos Funcionales (RF)

| Código | Módulo | Descripción | Rol |
| :--- | :--- | :--- | :--- |
| **RF-01** | Autenticación | El sistema debe permitir registrar nuevos clientes validando usuario, email y contraseña. | Todos |
| **RF-02** | Autenticación | El sistema debe autenticar usuarios y persistir el token de sesión de forma segura. | Todos |
| **RF-03** | Catálogo | El usuario debe poder explorar el listado de prendas con soporte para paginación infinita. | Cliente / Staff |
| **RF-04** | Catálogo | El sistema debe permitir filtrar prendas por categoría, público (adulto/niño), talla, color y precio. | Cliente / Staff |
| **RF-05** | Catálogo | Búsqueda en vivo de productos por texto con retardo controlado (*debounce* de 400ms). | Cliente / Staff |
| **RF-06** | Favoritos | El cliente puede marcar o desmarcar prendas como favoritas y consultarlas en una pestaña dedicada. | Cliente |
| **RF-07** | Carrito | Adición de prendas al carrito validando que no se exceda el stock físico reportado por el backend. | Cliente |
| **RF-08** | Checkout | Ejecución de compra que descuenta el stock de inmediato y genera una orden de pedido. | Cliente |
| **RF-09** | Pedidos | Consulta de historial de compras con estados (*Confirmado, Enviado, Entregado, Cancelado*). | Cliente |
| **RF-10** | Admin | Los administradores pueden dar de alta prendas adjuntando fotos desde la cámara o galería. | Staff |
| **RF-11** | Admin | Modificación y eliminación individual o en lote de prendas existentes en catálogo. | Staff |
| **RF-12** | Admin | Alta, edición y eliminación de categorías con asignación de tipo de escala de talla. | Staff |

### 4.2. Requerimientos No Funcionales (RNF)

| Código | Criterio | Especificación Técnica |
| :--- | :--- | :--- |
| **RNF-01** | **Seguridad** | Tokens almacenados con cifrado asimétrico nativo vía `expo-secure-store` (Keystore en Android, Keychain en iOS). |
| **RNF-02** | **Rendimiento** | Las imágenes se renderizan mediante `expo-image`, incorporando caché en disco y transiciones de carga. |
| **RNF-03** | **Disponibilidad** | Control de peticiones huérfanas mediante *abort controllers* con tiempo límite (*timeout* de 12 segundos). |
| **RNF-04** | **Usabilidad** | Soporte completo y automático para esquemas de color Claro (*Light Mode*) y Oscuro (*Dark Mode*). |
| **RNF-05** | **Modularidad** | Estilo visual centralizado en *tokens* de diseño (`Colors`, `FontFamily`, `Radius`, `Spacing`). |

---

## 5. Módulos y Flujo de Navegación

### 5.1. Diagrama de Enrutamiento (Expo Router)

```mermaid
flowchart TD
    Root["src/app/_layout.tsx\n(Carga Fuentes Poppins + Settings + AuthProvider)"]
    
    CheckToken{"¿Token válido en SecureStore?"}
    
    AuthGroup["src/app/(auth)/_layout.tsx\n(Rutas Públicas)"]
    Login["login.tsx"]
    Register["register.tsx"]
    
    AppGroup["src/app/(app)/_layout.tsx\n(Rutas Protegidas con CartProvider & CatalogoProvider)"]
    Tabs["(tabs)/_layout.tsx\nBarra Inferior"]
    TabHome["index.tsx (Inicio)"]
    TabCat["catalogo.tsx (Catálogo)"]
    TabCart["carrito.tsx (Carrito con Badge)"]
    TabFav["favoritos.tsx (Favoritos)"]
    TabProfile["perfil.tsx (Perfil & Accesos)"]
    
    SubRoutes["Rutas Auxiliares"]
    DetPrenda["prenda/[id].tsx"]
    DetCat["categoria/[id].tsx"]
    Buscar["buscar.tsx"]
    PedidosList["pedidos/index.tsx"]
    PedidoDet["pedidos/[id].tsx"]
    Ajustes["ajustes.tsx"]
    
    AdminGroup["Rutas de Administración (Staff)"]
    AdminPrendas["admin/prendas.tsx"]
    AdminForm["admin/prenda-form.tsx"]
    AdminCat["admin/categorias.tsx"]

    Root --> CheckToken
    CheckToken -- "No" --> AuthGroup
    AuthGroup --> Login
    AuthGroup --> Register
    
    CheckToken -- "Sí" --> AppGroup
    AppGroup --> Tabs
    Tabs --> TabHome
    Tabs --> TabCat
    Tabs --> TabCart
    Tabs --> TabFav
    Tabs --> TabProfile
    
    AppGroup --> SubRoutes
    SubRoutes --> DetPrenda
    SubRoutes --> DetCat
    SubRoutes --> Buscar
    SubRoutes --> PedidosList
    SubRoutes --> PedidoDet
    SubRoutes --> Ajustes
    
    AppGroup --> AdminGroup
    AdminGroup --> AdminPrendas
    AdminGroup --> AdminForm
    AdminGroup --> AdminCat
```

---

## 6. Modelado de Datos y Tipos TypeScript

### 6.1. Estructura de Prenda (`Prenda`)
```typescript
export type Prenda = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;               // Representación monetaria decimal
  talla: string;                // Código interno guardado
  talla_nombre: string;         // Etiqueta legible ("M", "26 MX", "Unitalla")
  publico: "adulto" | "infantil";
  color: string;
  color_nombre: string;
  marca: string | null;
  stock: number;
  imagen: string | null;        // URL remota de la portada
  categoria: number;
  categoria_nombre: string;
  categoria_tipo_talla: "ropa" | "calzado" | "unitalla";
  es_favorito: boolean;
  imagenes: ImagenPrenda[];     // Galería complementaria
  creado: string;               // Timestamp ISO
};
```

### 6.2. Estructura de Pedido (`Pedido`)
```typescript
export type PedidoItem = {
  id: number;
  prenda: number | null;        // Permite historial aún si la prenda se dio de baja
  nombre: string;               // Instantánea (snapshot) de los datos al comprar
  talla: string;
  color: string;
  precio_unitario: string;
  cantidad: number;
  subtotal: string;
  imagen: string | null;
};

export type Pedido = {
  id: number;
  total: string;
  estado: "confirmado" | "enviado" | "entregado" | "cancelado";
  creado: string;
  piezas: number;
  items: PedidoItem[];
};
```

---

## 7. Soluciones de Ingeniería Sobresalientes

### 7.1. Construcción Binaria `Multipart` a Bajo Nivel (`src/services/multipart.ts`)
* **Problema:** En React Native, el objeto estándar `FormData` presenta fallas de codificación al operar en conjunto con APIs de fetch nativas como `expo/fetch`, provocando que los archivos binarios lleguen dañados al backend.
* **Solución Implementada:** Se diseñó una función que arma la trama HTTP multipart directamente en memoria binaria:
  1. Se genera un `boundary` aleatorio único.
  2. Los campos de texto se codifican con `TextEncoder`.
  3. La imagen local se lee en un arreglo de bytes utilizando `new File(uri).bytes()`.
  4. Se ensambla un único bloque `Uint8Array` listo para el cuerpo de la petición.

### 7.2. Interceptor y Cierre de Sesión Automatizado
En `src/services/api.ts`, si cualquier consulta autenticada recibe un código `401 Unauthorized` (por ejemplo, token revocado o caducado), el interceptor llama a `setUnauthorizedHandler`, eliminando el token de `SecureStore` y forzando a la interfaz a redirigir al Login de manera reactiva y sin errores no controlados.

### 7.3. Adaptación Dinámica de IP en Desarrollo
El módulo `src/config/api.ts` resuelve la IP de la máquina de desarrollo de manera automática evaluando `Constants.expoConfig?.hostUri`. Esto elimina la necesidad de editar archivos de configuración cada vez que el desarrollador cambia de red local o alterna entre celular físico y emulador.

---

## 8. Guion de Exposición para el Estudiante

> **Presentador:** *"Buenos días profesor y compañeros. Hoy les presentamos **Closetly**, una solución de comercio electrónico móvil desarrollada con React Native y Expo SDK 58, integrada a un backend de servicios RESTful."*

### Estructura sugerida para la presentación (10 a 15 minutos):

1. **Minuto 0:00 - 2:00 | Justificación y Problema:**
   * Explicar el propósito de Closetly: experiencia de compra limpia y moderna en dispositivos móviles para tiendas de ropa y calzado.
   * Resaltar el reto de manejar tallas dispares (ropa por letras, calzado numérico mexicano y accesorios unitalla).
2. **Minuto 2:00 - 5:00 | Demostración en Vivo (Flujo del Cliente):**
   * Mostrar el registro e inicio de sesión.
   * Recorrer el catálogo, aplicar filtros combinados (color + talla + categoría) y mostrar el funcionamiento del buscador con *debounce*.
   * Abrir una prenda, agregar piezas al carrito y completar la compra.
   * Mostrar el historial de pedidos con el comprobante recién generado.
3. **Minuto 5:00 - 8:00 | Demostración en Vivo (Flujo de Administrador):**
   * Ingresar con cuenta de *Staff*.
   * Mostrar cómo el perfil revela el botón del **Panel Administrativo**.
   * Agregar una prenda nueva tomando/cargando una foto desde el dispositivo móvil.
   * Explicar la selección múltiple para eliminación rápida de inventario.
4. **Minuto 8:00 - 11:00 | Aspectos Técnicos Destacados:**
   * Persistencia segura del Token mediante microprocesador de seguridad (`SecureStore`).
   * Arquitectura de rutas declarativas con `expo-router`.
   * Solución técnica al manejo de imágenes en `multipart/form-data`.
5. **Minuto 11:00 - Final | Sesión de Preguntas y Respuestas:**
   * Utilizar la tabla de preguntas clave del jurado para responder cualquier inquietud sobre concurrencia, rendimiento o diseño.

---

## 9. Respuestas Maestras a Preguntas del Jurado Evaluador

* **Profesor: ¿Qué pasa si dos clientes compran la última prenda al mismo tiempo?**  
  * **Respuesta:** *"El control de concurrencia está protegido a nivel transaccional en el backend. Aunque ambos clientes hayan añadido el ítem al carrito, al momento de hacer el POST a `/api/carrito/comprar/`, el servidor valida atómicamente la disponibilidad. Quien procese primero obtiene la confirmación, y el segundo recibe un error 400 con un detalle descriptivo que la aplicación muestra al usuario indicando que el producto se agotó."*

* **Profesor: ¿Por qué eligieron TypeScript estricto para todo el frontend?**  
  * **Respuesta:** *"TypeScript previene errores de ejecución garantizando que los datos devueltos por el backend coincidan exactamente con lo que esperan los componentes. Al estar combinado con las rutas tipadas de Expo Router (`typedRoutes: true`), el compilador detecta enlaces rotos o parámetros faltantes antes de ejecutar la aplicación."*

* **Profesor: ¿Cómo manejan el consumo de batería y datos con tantas imágenes?**  
  * **Respuesta:** *"Utilizamos la librería nativa `expo-image`, la cual guarda en caché de disco local las imágenes descargadas, evitando solicitudes de red repetidas. Además, el catálogo implementa paginación infinita en lotes configurables desde el panel de ajustes, evitando cargar todo el inventario de golpe."*
