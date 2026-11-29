import { describe, expect, it } from "vitest";
import { validateConfirm, validateEmail, validateName, validatePassword } from "./validation";

describe("validateName", () => {
  it("rejects empty and 1-character names", () => {
    expect(validateName("")).not.toBe("");
    expect(validateName("A")).not.toBe("");
  });
  it("accepts a normal name", () => {
    expect(validateName("Maryooma")).toBe("");
  });
});

describe("validateEmail", () => {
  it("rejects empty and malformed emails", () => {
    expect(validateEmail("")).not.toBe("");
    expect(validateEmail("abc")).not.toBe("");
    expect(validateEmail("a@b")).not.toBe("");
  });
  it("accepts a valid email", () => {
    expect(validateEmail("name@example.com")).toBe("");
  });
});

describe("validatePassword", () => {
  it("rejects short passwords", () => {
    expect(validatePassword("abc123")).toMatch(/8 characters/);
  });
  it("requires a letter and a number", () => {
    expect(validatePassword("abcdefgh")).not.toBe("");
    expect(validatePassword("12345678")).not.toBe("");
  });
  it("accepts a strong enough password", () => {
    expect(validatePassword("abcd1234")).toBe("");
  });
});

describe("validateConfirm", () => {
  it("requires a match", () => {
    expect(validateConfirm("abcd1234", "abcd12345")).toMatch(/match/);
    expect(validateConfirm("abcd1234", "")).not.toBe("");
    expect(validateConfirm("abcd1234", "abcd1234")).toBe("");
  });
});
