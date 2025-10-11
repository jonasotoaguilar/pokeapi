/// <reference types="vitest" />

import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';

declare global {
  namespace Vi {
    interface JestAssertion<T = any> extends jest.Matchers<void, T> {
      toBeInTheDocument(): T;
      toHaveClass(className: string): T;
      toHaveTextContent(text: string | RegExp): T;
      toBeVisible(): T;
      toBeDisabled(): T;
      toBeEnabled(): T;
      toHaveAttribute(attr: string, value?: string): T;
      toHaveStyle(style: Record<string, string>): T;
      toHaveValue(value: string): T;
      toBeChecked(): T;
      // Additional matchers
      toBe(expected?: any): T;
      toBeLessThan(value: number): T;
      toBeGreaterThan(value: number): T;
      toBeGreaterThanOrEqual(value: number): T;
      toBeLessThanOrEqual(value: number): T;
      toEqual(value: any): T;
      toStrictEqual(value: any): T;
      toBeNull(): T;
      toBeUndefined(): T;
      toBeDefined(): T;
      toBeTruthy(): T;
      toBeFalsy(): T;
      toContain(item: any): T;
      toContainEqual(item: any): T;
      toHaveLength(length: number): T;
      toMatch(pattern: string | RegExp): T;
      toThrow(error?: string | Error | RegExp): T;
      toHaveBeenCalled(): T;
      toHaveBeenCalledTimes(count: number): T;
      toHaveBeenCalledWith(...args: any[]): T;
      toHaveProperty(path: string | string[], value?: any): T;
      toBeInstanceOf(expected: any): T;
      toBeCloseTo(value: number, precision?: number): T;
      toBeNaN(): T;
      resolves: JestAssertion<T>;
      rejects: JestAssertion<T>;
      not: JestAssertion<T>;
    }
  }

  // Global Vitest functions
  const describe: (name: string, fn: () => void) => void;
  const it: (name: string, fn: () => void | Promise<void>) => void;
  const test: (name: string, fn: () => void | Promise<void>) => void;
  const expect: (actual: any) => Vi.JestAssertion;
  const beforeAll: (fn: () => void | Promise<void>) => void;
  const afterAll: (fn: () => void | Promise<void>) => void;
  const beforeEach: (fn: () => void | Promise<void>) => void;
  const afterEach: (fn: () => void | Promise<void>) => void;
  const vi: {
    fn: (implementation?: () => any) => any;
    spyOn: (object: any, method: string) => any;
    mock: (path: string, factory?: () => any) => void;
    doMock: (path: string, factory?: () => any) => void;
    clearAllMocks: () => void;
    resetAllMocks: () => void;
    restoreAllMocks: () => void;
    useFakeTimers: () => void;
    useRealTimers: () => void;
    advanceTimersByTime: (ms: number) => void;
  };
}