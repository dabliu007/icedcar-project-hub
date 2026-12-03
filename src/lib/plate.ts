export const PLATE_MAX_LENGTH = 15

export function cleanPlate(value: string): string {
  return value.replace(/[^a-zA-Z0-9À-ú ]/g, '').slice(0, PLATE_MAX_LENGTH)
}