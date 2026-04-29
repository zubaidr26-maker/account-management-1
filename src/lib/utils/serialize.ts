/**
 * Converts all Prisma Decimal and Date objects in a result to plain JS
 * primitives so they can safely be passed from Server → Client components.
 */
export function serialize<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}
