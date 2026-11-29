/** Public user object shared by the whole team (no password data). */
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

/** Record as saved in storage. Never exposed to components. */
export interface StoredUser extends User {
  passwordHash: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateUserInput {
  name?: string;
  currentPassword?: string;
  newPassword?: string;
}
