# 🎮 Pokédex Interactiva - React + Tailwind CSS + React Query

Una aplicación Pokédex interactiva y moderna construida con React, TypeScript, Tailwind CSS, React Query y Biome. La aplicación consume la PokéAPI para mostrar información completa de Pokémon con búsqueda, filtrado, paginación y más.

## 🚀 **Live Demo**

La aplicación está disponible en: `http://localhost:3000/`

## 🛠️ **Tecnologías Utilizadas**

### **Frontend**
- **React 18** con **TypeScript** - UI framework con tipado estático
- **Tailwind CSS** - Framework de CSS utility-first
- **React Query** - Manejo de estado del servidor y caché
- **React Router** - Enrutamiento del lado del cliente
- **Biome** - Formateo de código y linting

### **Herramientas de Desarrollo**
- **Vite** - Herramienta de compilación rápida
- **Jest** - Framework de pruebas unitarias
- **Playwright** - Pruebas end-to-end
- **MSW** - Mocking de API para pruebas

## 🎯 **Características Principales**

### 📋 **Lista de Pokémon Avanzada**
- **Búsqueda inteligente** por nombre con debounce
- **Filtrado por tipo** (18 tipos de Pokémon)
- **Ordenamiento** por ID, nombre, peso o altura
- **Paginación** con navegación fluida
- **Diseño responsivo** para todos los dispositivos

### 📊 **Información Detallada de Pokémon**
- **Estadísticas completas** con barras visuales
- **Tipos con colores auténticos**
- **Habilidades y experiencia base**
- **Medidas** (altura y peso)
- **Imágenes oficiales de alta calidad**

### ⭐ **Sistema de Favoritos**
- **Añadir/eliminar** Pokémon de favoritos
- **Almacenamiento persistente** con localStorage
- **Contador de favoritos** en la navegación
- **Página dedicada** a favoritos

### 🔍 **Búsqueda Avanzada**
- **Búsqueda en tiempo real** con sugerencias
- **Historial de búsqueda**
- **Pokémon vistos recientemente**

### 🎨 **Diseño y Experiencia de Usuario**
- **Esquema de colores personalizado** para tipos de Pokémon
- **Skeletons de carga** y spinners
- **Manejo de errores** con boundaries
- **Animaciones suaves** y transiciones
- **HTML semántico** y accesible
- **Meta tags optimizados** para SEO

## 🏗️ **Arquitectura del Proyecto**

### **Estructura de Directorios**

```
src/
├── components/          # Componentes UI reutilizables
│   ├── PokemonCard.tsx   # Tarjeta individual de Pokémon
│   ├── PokemonList.tsx   # Lista de Pokémon
│   ├── PokemonDetail.tsx # Detalles de Pokémon
│   └── Header.tsx        # Navegación principal
├── pages/               # Componentes de nivel de ruta
│   ├── HomePage.tsx      # Página principal
│   ├── PokemonDetailPage.tsx # Detalles de Pokémon
│   └── FavoritesPage.tsx # Página de favoritos
├── hooks/               # Custom React hooks
│   ├── usePokemonList.ts # Lógica de lista de Pokémon
│   ├── usePokemonSearch.ts # Búsqueda de Pokémon
│   └── useFavorites.ts   # Gestión de favoritos
├── services/            # Servicios API y almacenamiento
│   ├── pokemonApi.ts    # Cliente de PokéAPI
│   └── storageService.ts # Servicio de localStorage
├── types/               # Definiciones de TypeScript
│   └── pokemon.ts        # Tipos de Pokémon
├── contexts/            # React Context providers
│   └── PokemonContext.tsx # Contexto global de Pokémon
├── utils/               # Funciones utilitarias
│   ├── helpers.ts        # Funciones helper
│   └── constants.ts      # Constantes de la app
└── App.tsx              # Componente principal de la aplicación
```

### **Arquitectura Limpia**

El proyecto sigue principios de **arquitectura limpia** y **hexagonal**:

- **Capa de Presentación**: Componentes React UI
- **Capa de Aplicación**: Hooks y Context para lógica de negocio
- **Capa de Dominio**: Tipos y modelos de negocio
- **Capa de Infraestructura**: API services y almacenamiento

### **Manejo de Estado**

El proyecto utiliza múltiples capas de manejo de estado:

1. **React Query**: Para estado del servidor y caché
2. **React Context**: Para estado global compartido
3. **LocalStorage**: Para persistencia de datos de usuario
4. **useState/useReducer**: Para estado local de componentes

## 📦 **Instalación y Ejecución**

### **Requisitos Previos**
- Node.js 18+
- npm o yarn

### **1. Clonar el Repositorio**
```bash
git clone https://github.com/tu-usuario/pokemon-api.git
cd pokemon-api
```

### **2. Instalar Dependencias**
```bash
npm install
```

### **3. Iniciar el Servidor de Desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000/`

### **4. Ejecutar Pruebas**
```bash
# Pruebas unitarias e integración
npm run test

# Pruebas end-to-end
npm run test:e2e

# Cobertura de pruebas
npm run test:coverage
```

### **5. Construir para Producción**
```bash
npm run build
```

## 🔧 **Configuración**

### **Variables de Entorno**
No se requieren variables de entorno para el desarrollo ya que la PokéAPI es pública.

### **Configuración de Tailwind CSS**
```javascript
// tailwind.config.js
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Colores personalizados para tipos de Pokémon
        fire: '#F08030',
        water: '#6890F0',
        grass: '#78C850',
        electric: '#F8D030',
        psychic: '#F85888',
        ice: '#98D8D8',
        dragon: '#7038F8',
        dark: '#705848',
        fairy: '#EE99AC',
        normal: '#A8A878',
        fighting: '#C03028',
        flying: '#A890F0',
        poison: '#A040A0',
        ground: '#E0C068',
        rock: '#B8A038',
        bug: '#A8B820',
        ghost: '#705898',
        steel: '#B8B8D0',
      },
    },
  },
  plugins: [],
}
```

## 📊 **API Documentation**

### **PokéAPI Integration**
- **Base URL**: `https://pokeapi.co/api/v2/`
- **Autenticación**: No requerida
- **Rate Limiting**: Sin límites
- **Endpoints Utilizados**:
  - `/pokemon/` - Lista de Pokémon
  - `/pokemon/{id}/` - Detalles de Pokémon
  - `/pokemon-species/{id}/` - Información de especie
  - `/type/{id}/` - Información de tipos

### **Documentación Completa**
La documentación completa de la API está disponible en `/docs/`:
- **OpenAPI 3.0 Specification** (`/docs/openapi.yaml`)
- **React Query Hooks** (`/docs/react-query-hooks.md`)
- **Component Reference** (`/docs/components.md`)
- **State Management** (`/docs/state-management.md`)

## 🧪 **Testing Strategy**

### **Pruebas Unitarias**
- Componentes React con React Testing Library
- Custom hooks con Jest
- Funciones utilitarias
- **Cobertura objetivo**: 80%+

### **Pruebas de Integración**
- Integración con PokéAPI usando MSW
- React Query caching y estado
- Manejo de errores y red

### **Pruebas End-to-End**
- Flujos de usuario completos
- Búsqueda y navegación
- Manejo de errores
- Accesibilidad

### **Scripts de Testing**
```bash
npm run test          # Ejecutar todas las pruebas
npm run test:watch     # Modo watch para desarrollo
npm run test:coverage  # Generar reporte de cobertura
npm run test:unit      # Solo pruebas unitarias
npm run test:e2e       # Solo pruebas E2E
```

## 🎨 **Diseño UI/UX**

### **Tipografía y Colores**
- **Fuente Principal**: Inter (Google Fonts)
- **Colores de Tipo**: Colores oficiales de Pokémon
- **Tema**: Oscuro/claro adaptable
- **Espaciado**: Sistema consistente de spacing

### **Componentes Clave**
- **PokemonCard**: Muestra información básica de Pokémon
- **PokemonDetail**: Muestra estadísticas completas
- **SearchBar**: Búsqueda con autocomplete
- **TypeBadge**: Insignias de tipo con colores
- **StatBar**: Barras de estadísticas visuales

### **Diseño Responsivo**
- **Mobile-first**: Optimizado para móviles
- **Breakpoints**: sm (640px), md (768px), lg (1024px)
- **Grid System**: Layout adaptable
- **Touch-friendly**: Interacciones táctiles

## 🚀 **Performance Optimization**

### **Estrategias de Caché**
- **React Query**: Caché inteligente con stale-while-revalidate
- **LocalStorage**: Datos de usuario persistentes
- **Memory Cache**: Datos estáticos en memoria
- **IndexedDB**: Para grandes conjuntos de datos

### **Optimización de Renderizado**
- **React.memo**: Para evitar re-renders innecesarios
- **useCallback/useMemo**: Para funciones y valores memoizados
- **Virtual Scrolling**: Para listas grandes
- **Lazy Loading**: Para imágenes y componentes

### **Optimización de Red**
- **Request Deduplication**: React Query maneja peticiones duplicadas
- **Background Refetching**: Actualización automática de datos
- **Prefetching**: Carga anticipada de datos relacionados
- **Compression**: Gzip para respuestas

## 🔒 **Seguridad**

### **Mejores Prácticas**
- **Content Security Policy**: Configuración segura de CSP
- **HTTPS**: Comunicación segura con la API
- **Sanitización**: Limpieza de datos de entrada
- **Validación**: Validación de datos con TypeScript

### **Dependencias**
- **Auditorías Regulares**: `npm audit` para vulnerabilidades
- **Versiones Actualizadas**: Mantener dependencias al día
- **Mínimo Privilegio**: Solo dependencias necesarias

## 🌍 **Accesibilidad**

### **WCAG Compliance**
- **ARIA Labels**: Etiquetas descriptivas
- **Keyboard Navigation**: Navegación completa con teclado
- **Screen Reader**: Compatibilidad con lectores de pantalla
- **Color Contrast**: Contraste adecuado para texto
- **Focus Management**: Gestión adecuada del foco

### **Características de Accesibilidad**
- **Semantic HTML**: Uso correcto de elementos semánticos
- **Alt Text**: Textos alternativos para imágenes
- **Skip Links**: Enlaces para saltar navegación
- **Responsive Design**: Funciona en todos los dispositivos

## 📈 **Monitorización y Métricas**

### **Métricas Clave**
- **LCP**: Largest Contentful Paint < 2.5s
- **FID**: First Input Delay < 100ms
- **CLS**: Cumulative Layout Shift < 0.1
- **FCP**: First Contentful Paint < 1.8s
- **TTI**: Time to Interactive < 3.8s

### **Monitorización**
- **React Query DevTools**: Para estado y caché
- **React DevTools**: Para perfil de componentes
- **Lighthouse**: Para auditorías de rendimiento
- **Web Vitals**: Para métricas de usuario

## 🤝 **Contribución**

### **Cómo Contribuir**
1. Hacer Fork del repositorio
2. Crear una rama feature: `git checkout -b feature/amazing-feature`
3. Commit de cambios: `git commit -m 'Add amazing feature'`
4. Push a la rama: `git push origin feature/amazing-feature`
5. Abrir un Pull Request

### **Requisitos para Contribuir**
- Seguir el estilo de código establecido
- Incluir pruebas para nuevas funcionalidades
- Actualizar la documentación
- Respetar la estructura del proyecto

## 📝 **Licencia**

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🙏 **Agradecimientos**

- **PokéAPI** - Por proporcionar una API gratuita y completa de Pokémon
- **React Team** - Por el increíble framework React
- **Tailwind CSS** - Por el increíble framework de CSS
- **TanStack Query** - Por el increíble manejo de estado del servidor

## 📞 **Contacto**

Jonathan - [@jonathan](https://github.com/jonathan)

**Link del Proyecto**: [https://github.com/tu-usuario/pokemon-api](https://github.com/tu-usuario/pokemon-api)

---

⭐ **Si este proyecto te resultó útil, por favor considera darle una estrella!**