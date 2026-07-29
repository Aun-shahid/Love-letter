/**
 * useRoomScale
 *
 * The room has a fixed pixel size (see data/roomLayouts.js) so that every
 * furniture coordinate is authored once and stays put. That means on a narrow
 * window it would simply overflow and clip — the exit door falls off the right
 * edge and becomes unreachable.
 *
 * This returns a scale factor to apply as a CSS transform on the room
 * container, so the whole scene shrinks to fit while all internal coordinates
 * stay in room-space. Never scales above 1: pixel art upscaled by a fraction
 * looks mushy.
 *
 * @param {number} roomW
 * @param {number} roomH
 * @param {object} opts  padX / padY reserve room for HUD and the dialogue box
 */

import { useEffect, useState } from 'react';

export default function useRoomScale(roomW, roomH, { padX = 48, padY = 260 } = {}) {
  const compute = () => {
    if (typeof window === 'undefined') return 1;
    const sx = (window.innerWidth - padX) / roomW;
    const sy = (window.innerHeight - padY) / roomH;
    // Round to 2dp so we don't thrash the transform on every resize pixel.
    return Math.max(0.4, Math.min(1, Math.round(Math.min(sx, sy) * 100) / 100));
  };

  const [scale, setScale] = useState(compute);

  useEffect(() => {
    const onResize = () => setScale(compute());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomW, roomH, padX, padY]);

  return scale;
}
