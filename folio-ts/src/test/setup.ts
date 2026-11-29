import "@testing-library/jest-dom/vitest";
import { webcrypto } from "node:crypto";
import { TextEncoder } from "node:util";
import { beforeEach } from "vitest";

// jsdom may not provide Web Crypto; use Node's implementation.
Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
Object.defineProperty(globalThis, "TextEncoder", { value: TextEncoder, configurable: true });

beforeEach(() => {
  localStorage.clear();
});
