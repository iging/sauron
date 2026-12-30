// @ts-check
/**
 * Tiny JSON Schema checker for the subset used by schema/*.schema.json.
 * Supports type, enum, required, properties, items, minItems, minLength, minimum, pattern.
 * @param {any} schema
 * @param {unknown} value
 * @param {string} [where]
 * @returns {string[]} error messages, empty when valid
 */
export function checkSchema(schema, value, where = "$") {
  /** @type {string[]} */
  const errors = [];
  const types = schema.type === undefined ? [] : [].concat(schema.type);
  /** @param {string} t */
  const is = (t) =>
    t === "null"
      ? value === null
      : t === "array"
        ? Array.isArray(value)
        : t === "object"
          ? typeof value === "object" && value !== null && !Array.isArray(value)
          : t === "integer"
            ? Number.isInteger(value)
            : typeof value === t;
  if (types.length > 0 && !types.some(is)) {
    return [`${where}: expected ${types.join("|")}`];
  }
  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${where}: not in enum`);
  }
  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength)
      errors.push(`${where}: too short`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value))
      errors.push(`${where}: pattern mismatch`);
  }
  if (typeof value === "number" && schema.minimum !== undefined) {
    if (value < schema.minimum) errors.push(`${where}: below minimum`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems)
      errors.push(`${where}: too few items`);
    if (schema.items)
      value.forEach((item, i) =>
        errors.push(...checkSchema(schema.items, item, `${where}[${i}]`)),
      );
  }
  if (is("object") && !Array.isArray(value)) {
    const record = /** @type {Record<string, unknown>} */ (value);
    for (const key of schema.required ?? [])
      if (!(key in record)) errors.push(`${where}.${key}: missing`);
    for (const [key, sub] of Object.entries(schema.properties ?? {}))
      if (key in record)
        errors.push(...checkSchema(sub, record[key], `${where}.${key}`));
  }
  return errors;
}
