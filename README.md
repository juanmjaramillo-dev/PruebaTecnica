# Atlas Signal Room

Aplicación web desarrollada en Angular para la gestión visual de estrategias de capital. El flujo permite consultar estrategias disponibles, abrir una posición si se cumple el monto mínimo, cerrar una posición activa, revisar el historial y seleccionar canal de contacto por email o SMS.

La implementación fue rediseñada visualmente para que se vea muy distinta al estado anterior: nueva paleta aqua con acentos oscuros, tipografías Instrument Serif + Space Grotesk, tarjetas editoriales, navegación renovada y una interfaz responsive para escritorio y móvil.

## Alcance funcional

- Panel general con caja disponible, capital asignado, patrimonio y posiciones activas.
- Radar de estrategias con estado visual para posiciones ya abiertas.
- Apertura de posiciones con validación de ticket mínimo y saldo disponible.
- Cierre de posiciones activas con reintegro a caja.
- Historial cronológico de entradas y salidas de capital.
- Selección de canal de contacto durante la apertura: email o SMS.
- Feedback visual con skeletons, loading states y toasts.
- Navegación superior para desktop y barra inferior fija para móvil.

## Stack técnico

- Angular 18 con componentes standalone.
- TypeScript.
- Angular Router con lazy loading por vista.
- Angular Signals para estado local.
- RxJS para operaciones asíncronas simuladas.
- Tailwind CSS para layout y sistema visual.
- Jest + Angular Testing Library para pruebas unitarias.

## Requisitos previos

- Node.js 18 o superior.
- npm 9 o superior.

## Instalación y ejecución

```bash
npm install
npm start
```

La aplicación queda disponible normalmente en:

```bash
http://localhost:4200/
```

## Scripts disponibles

```bash
npm start           # servidor de desarrollo con Angular CLI
npm run build       # build de producción
npm run watch       # build en modo watch
npm test            # pruebas unitarias con Jest
npm run test:coverage
```

## Datos base

La aplicación asume un único usuario con saldo inicial de COP $500.000.

Estrategias configuradas en el mock:

| ID | Nombre | Monto mínimo | Categoría |
| --- | --- | ---: | --- |
| ATLAS_TESORERIA_FLEX | Atlas Tesoreria Flexible | COP $75.000 | Reserva |
| ORBITA_ENERGIA_ANDINA | Orbita Energia Andina | COP $125.000 | Crecimiento |
| NEXO_CREDITO_PRIVADO | Nexo Credito Privado | COP $50.000 | Reserva |
| AURORA_ACCIONES_GLOBALES | Aurora Acciones Globales | COP $250.000 | Crecimiento |
| PULSO_TACTICO_LOCAL | Pulso Tactico Local | COP $100.000 | Reserva |

## Navegación actual

- `/panel`: resumen general del portafolio.
- `/fondos`: radar de estrategias y gestión de posiciones activas.
- `/historial`: historial de actividad.

## Arquitectura actual

```text
src/app/
  app.component.ts                shell principal y navegación
  app.routes.ts                   definición de rutas
  core/
    models/
      fondo.model.ts              tipos base del catálogo y posiciones activas
      transaccion.model.ts        tipos del historial y canales de contacto
    pipes/
      cop-currency.pipe.ts        formato monetario COP
    services/
      gestion-fondos.service.ts   estado y reglas de negocio
      mock-fondos-api.service.ts  acceso al mock local
  features/
    live-overview/                panel general
      panel-general.component.ts
    scenario-catalog/             radar y cierre de posiciones
      catalogo-fondos.component.ts
    allocation-panel/             modal de apertura
      modal-suscripcion.component.ts
    activity-log/                 actividad
      historial-transacciones.component.ts
  shared/
    components/
      app-icon/                   iconografía reutilizable
      toast/                      toasts globales
    services/
      toast.service.ts            gestión de mensajes
public/mock-api/
  funds.json                      catálogo base de fondos
```

## Decisiones de implementación

- El estado principal se centraliza en `PortfolioPulseService` usando Angular Signals.
- La capa mock está separada en `PortfolioPulseApiService`, lo que evita mezclar acceso a datos con reglas de negocio.
- Las validaciones críticas se ejecutan en dos niveles: formulario reactivo en UI y validación final en servicio.
- El formato monetario se centraliza en `CopCurrencyPipe` para asegurar consistencia en todas las vistas.
- La iconografía del shell se encapsula en `AppIconComponent` para evitar SVG duplicados en plantillas.
- La nueva identidad visible e interna evita depender del branding original del caso técnico.

## Flujo funcional

### Apertura

Al intentar abrir una posición, la aplicación valida:

- que el monto ingresado sea mayor o igual al ticket mínimo de la estrategia,
- que el usuario tenga saldo suficiente,
- que se capture el canal de contacto elegido.

Si la operación es exitosa:

- descuenta el valor del saldo disponible,
- registra la estrategia como posición activa,
- agrega un evento al historial,
- informa el resultado mediante un toast.

### Cierre

Al cerrar una posición activa:

- elimina la estrategia del listado de activos,
- reintegra el monto invertido a caja,
- registra una nueva salida en el historial,
- muestra feedback visual durante el procesamiento.

## Simulación de API

La aplicación consume un mock local separado de la lógica de negocio.

- El catálogo se sirve desde [public/mock-api/funds.json](public/mock-api/funds.json).
- `PortfolioPulseApiService` encapsula la simulación de carga, apertura y cierre.
- `PortfolioPulseService` conserva el estado y las reglas del dominio dentro de la app.

No existe backend real ni persistencia externa. Al recargar la página, el estado vuelve a su valor inicial.

## Calidad y pruebas

- Rutas lazy por pantalla.
- Componentes standalone.
- Cobertura base con Jest y Angular Testing Library.
- Build de producción validado con `npm run build`.
- Diseño responsive con variantes específicas para escritorio y móvil.

## Build de producción

```bash
npm run build
```

Salida generada en:

```text
dist/btg-funds
```

## Consideraciones

- El proyecto está centrado en un escenario de usuario único.
- La persistencia es en memoria.
- No se incluye autenticación, backend real ni integración con servicios reales de mensajería.
- Los nombres internos del servicio, algunos métodos y algunos tipos fueron renombrados para diferenciar el código, pero el comportamiento funcional sigue respondiendo al enunciado original.
