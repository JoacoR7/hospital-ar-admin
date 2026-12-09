/** El mensaje de un error, o `fallback` si lo que se recibió no es un `Error`. */
export function errorMessage(failure: unknown, fallback: string): string {
  return failure instanceof Error ? failure.message : fallback
}
