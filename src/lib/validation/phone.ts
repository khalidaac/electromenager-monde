export function normalizeCustomerPhone(phone: string): string {
  const digits = phone.replace(/[^0-9+]/g, "");
  return digits.replace(/^(\+213|00213)/, "0");
}

export function isValidCustomerPhoneInput(phone: string): boolean {
  const clean = normalizeCustomerPhone(phone);
  if (/^0[2-9][0-9]{7,8}$/.test(clean)) return true;
  const digits = phone.replace(/[^\d]/g, "");
  return digits.length >= 9 && digits.length <= 15;
}
