import { describe, expect, it } from "vitest";
import {
  AuthError, USERS_KEY, deleteUserRecord, getSessionUser, loginUser,
  logoutUser, registerUser, updateUserRecord,
} from "./authService";

const input = { name: "Maryooma", email: "Mary@Example.com", password: "abcd1234" };

describe("authService", () => {
  it("registers a user, starts a session, and never exposes the password hash", async () => {
    const user = await registerUser(input);
    expect(user.email).toBe("mary@example.com");
    expect(user).not.toHaveProperty("passwordHash");
    expect(getSessionUser()?.id).toBe(user.id);
  });

  it("stores a hash, not the plain password", async () => {
    await registerUser(input);
    expect(localStorage.getItem(USERS_KEY)).not.toContain("abcd1234");
  });

  it("rejects a duplicate email", async () => {
    await registerUser(input);
    await expect(registerUser(input)).rejects.toBeInstanceOf(AuthError);
  });

  it("logs in with correct credentials and rejects wrong ones", async () => {
    await registerUser(input);
    logoutUser();
    expect(getSessionUser()).toBeNull();

    await expect(loginUser({ email: input.email, password: "wrongpass1" })).rejects.toThrow(/incorrect/);
    await expect(loginUser({ email: "nobody@example.com", password: "abcd1234" })).rejects.toThrow(/incorrect/);

    const user = await loginUser({ email: "MARY@example.com", password: "abcd1234" });
    expect(getSessionUser()?.id).toBe(user.id);
  });

  it("updates the name", async () => {
    const user = await registerUser(input);
    const updated = await updateUserRecord(user.id, { name: "  New Name " });
    expect(updated.name).toBe("New Name");
  });

  it("changes the password only when the current one is right", async () => {
    const user = await registerUser(input);
    await expect(
      updateUserRecord(user.id, { currentPassword: "nope", newPassword: "newpass123" })
    ).rejects.toThrow(/Current password/);

    await updateUserRecord(user.id, { currentPassword: "abcd1234", newPassword: "newpass123" });
    logoutUser();
    await expect(loginUser({ email: input.email, password: "newpass123" })).resolves.toBeDefined();
  });

  it("deletes the account and the session", async () => {
    const user = await registerUser(input);
    deleteUserRecord(user.id);
    expect(getSessionUser()).toBeNull();
    await expect(loginUser({ email: input.email, password: "abcd1234" })).rejects.toThrow();
  });

  it("ignores a stale session id", () => {
    localStorage.setItem("folio_session", "ghost");
    expect(getSessionUser()).toBeNull();
    expect(localStorage.getItem("folio_session")).toBeNull();
  });
});
