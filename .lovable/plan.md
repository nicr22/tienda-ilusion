

# 🎁 Tienda Online de Regalos - Plan de Implementación

## 📋 Resumen del Proyecto

Una tienda ecommerce premium para regalos de aniversarios y ocasiones especiales, con panel administrativo completo, sistema de cuentas de clientes, pasarela de pagos y gestión de inventario automática.

---

## 🎨 Diseño y Estética

- **Paleta de colores**: Rosa suave, blanco y dorado
- **Estilo**: Moderno, elegante, premium
- **Enfoque**: Mobile-first con diseño responsivo
- **Animaciones**: Transiciones suaves y elegantes
- **Tipografía**: Limpia y sofisticada

---

## 🔐 Sistema de Autenticación

### Roles de Usuario
- **Administrador**: Acceso completo al panel de gestión
- **Cliente**: Puede registrarse, ver historial de pedidos, comprar

### Funcionalidades
- Login y registro con email/contraseña
- Sesión persistente
- Rutas protegidas según rol
- Recuperación de contraseña

---

## 🏠 Páginas Públicas de la Tienda

### Página Principal (Home)
- Banner principal personalizable
- Sección de categorías destacadas
- Grid de productos destacados
- Botón flotante de WhatsApp
- Buscador de productos

### Catálogo de Productos
- Filtrado por categorías
- Ordenamiento (precio, nombre, popularidad)
- Cards de producto con imagen, nombre, precio
- Indicador de stock disponible
- Botones "Pedir por WhatsApp" y "Comprar ahora"

### Página de Producto Individual
- Galería de imágenes
- Descripción completa
- Precio y disponibilidad
- Agregar al carrito
- Productos relacionados

### Carrito de Compras
- Lista de productos seleccionados
- Modificar cantidades
- Eliminar productos
- Subtotal y total
- Botón para proceder al checkout

---

## 💳 Proceso de Compra (Checkout)

### Formulario de Datos
- Nombre completo
- Teléfono
- Dirección de entrega
- Ciudad
- Notas adicionales

### Métodos de Pago
- **Integración con MercadoPago** para pagos online
- Yape/Plin (manual)
- Transferencia bancaria
- Efectivo contra entrega

### Confirmación
- Resumen del pedido
- Estado del pago
- Opción de enviar detalle por WhatsApp
- Reducción automática de stock

---

## 👤 Portal del Cliente

- Ver historial de pedidos
- Estado de pedidos actuales
- Gestionar datos personales
- Cerrar sesión

---

## 🧑‍💻 Panel de Administración (/admin)

### Dashboard
- Resumen de ventas del día/semana/mes
- Pedidos pendientes
- Productos con bajo stock
- Accesos rápidos

### Gestión de Productos
- Crear, editar, eliminar productos
- Subir múltiples imágenes (Supabase Storage)
- Activar/desactivar productos
- Marcar como destacado
- Gestión de stock

### Gestión de Categorías
- CRUD completo de categorías
- Ordenamiento de categorías

### Gestión de Pedidos
- Lista de todos los pedidos
- Filtrar por estado (pendiente, procesando, enviado, entregado, cancelado)
- Ver detalle completo
- Cambiar estado del pedido
- Botón para contactar cliente por WhatsApp

### Configuración de la Tienda
- Número de WhatsApp
- Nombre de la tienda
- Logo y banner (subida de imágenes)
- Colores primarios
- Configuración de métodos de pago

---

## 💬 Integración WhatsApp

- Número por defecto: +51 913 033 869
- Configurable desde panel admin
- Mensajes pre-formateados con datos del producto/pedido
- Botón flotante en toda la tienda

---

## 🗄️ Base de Datos (Supabase)

### Tablas
- **productos**: información completa de productos
- **categorias**: categorías de productos
- **pedidos**: pedidos con productos en JSON
- **configuracion**: ajustes de la tienda
- **profiles**: perfiles de usuarios (clientes y admin)
- **user_roles**: roles de usuarios (admin/cliente)

### Seguridad
- RLS (Row Level Security) en todas las tablas
- Solo admin puede: crear/editar productos, ver todos los pedidos, modificar configuración
- Clientes pueden: ver productos, crear pedidos propios, ver su historial

---

## ☁️ Almacenamiento (Supabase Storage)

- **Bucket productos**: imágenes de productos
- **Bucket banners**: banners de la tienda
- **Bucket logos**: logos de la tienda

---

## ⚙️ Funcionalidades Extra

- Buscador de productos con autocompletado
- Estados de carga (skeletons)
- Notificaciones toast
- Confirmaciones de acciones
- SEO básico (meta tags)
- Validación de formularios con Zod
- Manejo de errores elegante

---

## 🏗️ Tecnologías

- **Frontend**: React + Vite + TypeScript
- **Estilos**: TailwindCSS + componentes shadcn/ui
- **Estado**: Zustand para carrito y estado global
- **Base de datos**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Storage**: Supabase Storage
- **Pagos**: MercadoPago (vía Edge Functions)
- **Routing**: React Router

