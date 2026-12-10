import { config } from '../config'

/** Whole days since config.startedOn (local midnight). */
export const daysTogether = () =>
  Math.floor((Date.now() - new Date(`${config.startedOn}T00:00:00`).getTime()) / 86_400_000)
