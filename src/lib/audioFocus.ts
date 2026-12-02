/** Interface sounds stay out of the way while the introduction is being read aloud. */
let narrating = false

export const setNarrating = (on: boolean) => void (narrating = on)
export const isNarrating = () => narrating
