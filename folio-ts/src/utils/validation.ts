const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Each validator returns an error message, or "" when the value is valid. */
export function validateName(name: string): string {
  if (!name.trim()) return "Enter your full name.";
  if (name.trim().length < 2) return "Name must be at least 2 characters.";
  return "";
}

export function validateEmail(email: string): string {
  if (!email.trim()) return "Enter your email address.";
  if (!EMAIL_RE.test(email.trim())) return "Enter a valid email, like name@example.com.";
  return "";
}

export function validatePassword(password: string): string {
  if (!password) return "Enter a password.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return "";
}

export function validateConfirm(password: string, confirm: string): string {
  if (!confirm) return "Re-enter your password.";
  if (password !== confirm) return "Passwords don't match.";
  return "";
}
