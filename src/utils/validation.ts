export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validatePhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10;
}

export function validatePassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // One rule: at least 8 characters. Required uppercase, lowercase and digits made signups fail
  // (PostHog rage clicks on "Get Started"); length matters more than character mix.
  if (password.length < 8) errors.push('Password must be at least 8 characters');
  if (password.length > 72) errors.push('Password must be 72 characters or fewer');

  return { valid: errors.length === 0, errors };
}

export function validatePrice(price: number): boolean {
  return price > 0 && price < 100000 && Number.isFinite(price);
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .substring(0, 1000);
}
