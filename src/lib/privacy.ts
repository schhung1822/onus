export function maskName(name: string): string {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";

  const parts = trimmed.split(" ");

  return parts
    .map((part, index) => {
      if (index === 0 && parts.length > 1) {
        return part;
      }

      if (part.length <= 1) {
        return `${part}*`;
      }

      return `${part[0]}${"*".repeat(Math.max(part.length - 1, 1))}`;
    })
    .join(" ");
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.length <= 4) {
    return digits.slice(0, 1) + "*".repeat(Math.max(digits.length - 1, 0));
  }

  if (digits.length <= 7) {
    return (
      digits.slice(0, 2) +
      "*".repeat(Math.max(digits.length - 4, 1)) +
      digits.slice(-2)
    );
  }

  return `${digits.slice(0, 3)}****${digits.slice(-3)}`;
}
