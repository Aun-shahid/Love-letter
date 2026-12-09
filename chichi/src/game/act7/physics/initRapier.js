/**
 * initRapier — load the physics engine, once, lazily.
 *
 * Rapier is WebAssembly and needs an async init before any of its classes
 * exist. That is a nuisance everywhere except here, where it is actually
 * convenient: Act 7 is the only act that needs physics, so the import is
 * dynamic and the ~1.1MB never touches the bundle the bedroom acts load.
 *
 * The `-compat` build inlines the wasm as base64 so there is no separate
 * asset to serve and no vite wasm plugin to configure. It costs about 30%
 * more over the wire than the raw-wasm build; that is the price of not having
 * a build-config problem in a game that has to work when it is handed over.
 */

/** @type {Promise<typeof import('@dimforge/rapier3d-compat')> | null} */
let pending = null;

/**
 * Resolve to the initialised RAPIER namespace. Safe to call any number of
 * times from anywhere — the load happens once and everyone waits on the same
 * promise.
 */
export function initRapier() {
  if (!pending) {
    pending = import('@dimforge/rapier3d-compat').then(async (mod) => {
      const RAPIER = mod.default ?? mod;
      await RAPIER.init();
      return RAPIER;
    });
  }
  return pending;
}

export default initRapier;
