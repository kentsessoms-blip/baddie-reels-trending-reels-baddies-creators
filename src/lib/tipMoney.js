// Currency helper shared by every tip surface. Amounts are stored in cents.
export function money(cents, currency = "usd") {
  const value = Number(cents || 0) / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: String(currency || "usd").toUpperCase(),
    }).format(value);
  } catch (error) {
    return `$${value.toFixed(2)}`;
  }
}