import '@testing-library/jest-dom';
import { server } from './mocks/server';

// Definir tipos para las funciones mock
interface MockFunction {
  (): any;
  mockImplementation: (impl: () => any) => MockFunction;
  mockReturnValue: (value: any) => MockFunction;
}

// Crear funciones mock simples
const createMockFunction = (): MockFunction => {
  const fn = (() => {}) as MockFunction;
  fn.mockImplementation = (impl: () => any) => {
    (fn as any).implementation = impl;
    return fn;
  };
  fn.mockReturnValue = (value: any) => {
    (fn as any).returnValue = value;
    return fn;
  };
  return fn;
};

// Mock IntersectionObserver
(global as any).IntersectionObserver = createMockFunction().mockImplementation(() => ({
  observe: createMockFunction(),
  unobserve: createMockFunction(),
  disconnect: createMockFunction(),
}));

// Mock ResizeObserver
(global as any).ResizeObserver = createMockFunction().mockImplementation(() => ({
  observe: createMockFunction(),
  unobserve: createMockFunction(),
  disconnect: createMockFunction(),
}));

// Mock fetch globally
(global as any).fetch = createMockFunction();

// Variables globales para el ciclo de vida de las pruebas
let beforeAllCallbacks: (() => void)[] = [];
let afterEachCallbacks: (() => void)[] = [];
let afterAllCallbacks: (() => void)[] = [];

// Funciones globales para el ciclo de vida de las pruebas
(global as any).beforeAll = (callback: () => void) => {
  beforeAllCallbacks.push(callback);
};

(global as any).afterEach = (callback: () => void) => {
  afterEachCallbacks.push(callback);
};

(global as any).afterAll = (callback: () => void) => {
  afterAllCallbacks.push(callback);
};

// Ejecutar callbacks de beforeAll
beforeAllCallbacks.forEach(callback => callback());

// Función para ejecutar afterEach (debe ser llamada manualmente en las pruebas)
(global as any).runAfterEach = () => {
  afterEachCallbacks.forEach(callback => callback());
};

// Función para ejecutar afterAll (debe ser llamada manualmente al final)
(global as any).runAfterAll = () => {
  afterAllCallbacks.forEach(callback => callback());
};

// Enable API mocking before tests
(global as any).beforeAll(() => {
  server.listen({
    onUnhandledRequest: 'error',
  });
});

// Reset any request handlers that we may add during the tests,
// so they don't affect other tests
(global as any).afterEach(() => {
  server.resetHandlers();
});

// Clean up after the tests are finished
(global as any).afterAll(() => server.close());

// Mock Next.js router
const mockNextRouter = {
  useRouter() {
    return {
      route: '/',
      pathname: '/',
      query: '',
      asPath: '',
      push: createMockFunction(),
      pop: createMockFunction(),
      reload: createMockFunction(),
      back: createMockFunction(),
      prefetch: createMockFunction(),
      beforePopState: createMockFunction(),
      events: {
        on: createMockFunction(),
        off: createMockFunction(),
        emit: createMockFunction(),
      },
    };
  },
};

// Simular el comportamiento de jest.mock
const mockRegistry: Record<string, any> = {
  'next/router': mockNextRouter,
  'next/image': {
    __esModule: true,
    default: (props: any) => `img with props: ${JSON.stringify(props)}`,
  },
};

// Función global para simular jest.mock
(global as any).jest = {
  mock: (path: string, factory: () => any) => {
    mockRegistry[path] = factory();
  },
  fn: createMockFunction,
};

// Mock Next.js image
(global as any).jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => `img with props: ${JSON.stringify(props)}`,
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: createMockFunction().mockImplementation(() => ({
    matches: false,
    media: '',
    onchange: null,
    addListener: createMockFunction(), // deprecated
    removeListener: createMockFunction(), // deprecated
    addEventListener: createMockFunction(),
    removeEventListener: createMockFunction(),
    dispatchEvent: createMockFunction(),
  })),
});