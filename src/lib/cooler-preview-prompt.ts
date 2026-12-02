/** Previews are made only in the two base colors; any other color shows the base preview with a notice. */
export type PreviewBaseColor = 'Branco' | 'Preto'

/** Light colors preview in white, everything else in black. */
export function previewBaseColor(color: string): PreviewBaseColor {
  return /branc|prata|bege|creme|perol/i.test(color) ? 'Branco' : 'Preto'
}

/** True when the chosen color is itself one of the base colors, so the preview shows the real color. */
export const isBaseColor = (color: string) => /^(branco|preto)$/i.test(color.trim())

/** What the AI starts from: our real photo of this model (same side or the other side), or the generic RAM reference. */
export type PreviewReference = 'model-same-side' | 'model-other-side' | 'generic'

type PromptInput = { car: string; color: string; view: 'front' | 'rear'; plate: string; reference: PreviewReference }

const PART = {
  front: 'front (grille, headlights, front bumper, logo)',
  rear: 'rear (tailgate, tail lights, rear bumper)',
}

/** Instruction for the image model. With our own photo of the model it edits only paint and plate, so the result stays true to the product. */
export function previewPrompt({ car, color, view, plate, reference }: PromptInput): string {
  const paint = `Paint the car body ${color.toLowerCase()} (keep lights, glass, chrome, black trim and tires as they are).`
  const plateText = plate
    ? `The Brazilian Mercosul license plate must read exactly "${plate}" in bold black letters, with the blue "BRASIL" band on top and nothing else written on it. Keep it large and clearly readable.`
    : 'Keep the Brazilian Mercosul license plate as it is.'
  const finish = 'No extra text, no logos added, no watermarks.'

  if (reference === 'model-same-side') {
    return [
      `Edit this product photo. It shows our real cooler sculpted in the shape of the ${PART[view]} of a ${car}.`,
      'Keep the cooler shape, sculpted details, proportions, materials, background, lighting and camera angle exactly as they are.',
      `Only change two things: ${paint} ${plateText}`,
      finish,
    ].join(' ')
  }
  if (reference === 'model-other-side') {
    const other = view === 'front' ? 'rear' : 'front'
    return [
      `This photo shows our real cooler sculpted as the ${other} of a ${car}.`,
      `Create a realistic photo of the same product sculpted as the ${PART[view]} of the same ${car} instead: same sculpted style, same proportions, same materials, same scene, lighting and camera angle.`,
      paint,
      plateText,
      finish,
    ].join(' ')
  }
  return [
    'Realistic lifestyle product photo in the same style as this reference: a cooler box that is physically SCULPTED in the 3D shape of a car, open lid on top full of ice and drinks, sitting on a wooden table outdoors.',
    `The cooler body must be the real 3D ${PART[view]} of a ${car}, with molded relief, real lights, real bumper and wheels, like a miniature of the car. NOT a flat printed picture or sticker on a box.`,
    paint,
    plateText,
    'The whole cooler silhouette follows the car body: no rectangular box sides, no cooler handles; the car tires stick out at the bottom corners exactly like the reference. Keep the same outdoor wooden table scene with natural sunlight. Do not copy the RAM from the reference; use the requested car.',
    finish,
  ].join(' ')
}
