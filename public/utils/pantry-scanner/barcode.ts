/** Supported retail GTIN formats. Never coerce a barcode to a number. */
export function normalizeBarcode(input: unknown) {
  if (typeof input !== 'string') return null;
  const code = input.trim();
  if (!/^(?:[0-9]{8}|[0-9]{12}|[0-9]{13})$/.test(code) || /^0+$/.test(code)) {
    return null;
  }

  // GS1 modulo-10 check digit. The digit immediately before it has weight 3.
  let sum = 0;
  for (let i = code.length - 2, weight = 3; i >= 0; i--, weight = 4 - weight) {
    sum += Number(code[i]) * weight;
  }
  if ((10 - (sum % 10)) % 10 !== Number(code.at(-1))) return null;

  // UPC-A and its zero-prefixed EAN-13 representation identify the same item.
  // A zero-filled GTIN-8 also retains its original eight-digit representation.
  const ean = code.length === 12 ? `0${code}` : code;
  return ean.length === 13 && ean.startsWith('00000') ? ean.slice(5) : ean;
}
