/** Si `text` contiene `query`, sin distinguir mayúsculas de minúsculas. */
export function matchesSearch(text: string, query: string): boolean {
  return text.toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es'))
}
