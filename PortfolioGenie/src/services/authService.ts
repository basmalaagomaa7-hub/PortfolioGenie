import type {
  LoginInput,
  RegisterInput,
  StoredUser,
  UpdateUserInput,
  User,
} from "../types/auth";

/*
 * Data layer for authentication.
 * Today it uses localStorage. To switch to a REST API (Node + Express),
 * replace the bodies of these functions with fetch() calls; the rest of
 * the app (context, pages) does not change.
 */

export const USERS_KEY = "folio_users";
export const SESSION_KEY = "folio_session";

/** Error whose message is meant to be shown to the user. */
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function toPublic({ id, name, email, createdAt }: StoredUser): User {
  return { id, name, email, createdAt };
}

/** SHA-256 for the demo. A real backend must use bcrypt or argon2 with a salt. */
export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function registerUser({ name, email, password }: RegisterInput): Promise<User> {
  const users = readUsers();
  const cleanEmail = email.trim().toLowerCase();

  if (users.some((u) => u.email === cleanEmail)) {
    throw new AuthError("An account with this email already exists. Log in instead.");
  }

  const record: StoredUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: cleanEmail,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, record]);
  localStorage.setItem(SESSION_KEY, record.id);
  return toPublic(record);
}

export async function loginUser({ email, password }: LoginInput): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  const record = readUsers().find((u) => u.email === cleanEmail);
  const hash = await hashPassword(password);

  // Same message for "no such user" and "wrong password" so attackers can't probe emails.
  if (!record || record.passwordHash !== hash) {
    throw new AuthError("Email or password is incorrect.");
  }

  localStorage.setItem(SESSION_KEY, record.id);
  return toPublic(record);
}

export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY);
}

/** Returns the logged-in user, or null (also clears a stale session id). */
export function getSessionUser(): User | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;

  const record = readUsers().find((u) => u.id === id);
  if (!record) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return toPublic(record);
}

export async function updateUserRecord(userId: string, changes: UpdateUserInput): Promise<User> {
  const users = readUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError("Account not found.");

  const record: StoredUser = { ...users[index] };

  if (changes.newPassword) {
    const currentHash = await hashPassword(changes.currentPassword ?? "");
    if (currentHash !== record.passwordHash) {
      throw new AuthError("Current password is incorrect.");
    }
    record.passwordHash = await hashPassword(changes.newPassword);
  }
  if (changes.name !== undefined) record.name = changes.name.trim();

  users[index] = record;
  writeUsers(users);
  return toPublic(record);
}

export function deleteUserRecord(userId: string): void {
  writeUsers(readUsers().filter((u) => u.id !== userId));
  localStorage.removeItem(SESSION_KEY);
}
