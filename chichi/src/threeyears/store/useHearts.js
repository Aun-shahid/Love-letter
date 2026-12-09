import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { config } from '../config.js'

const initialState = () => ({
  hearts: config.startingHearts,
  accepted: false,
  /** missionId -> rounds marked */
  plays: {},
  /** missionId -> rounds won */
  wins: {},
  /** [{ uid, itemId, at, used }] */
  redeemed: [],
  /** newest first: [{ at, delta, reason }] */
  log: [],
})

const bump = (map, key) => ({ ...map, [key]: (map[key] ?? 0) + 1 })
const withLog = (log, delta, reason) =>
  [{ at: Date.now(), delta, reason }, ...log].slice(0, 200)

/**
 * Honor system: she marks each round herself and it pays right away.
 * Nienie can fix anything from the admin panel.
 */
export const useHearts = create(
  persist(
    (set, get) => ({
      ...initialState(),

      acceptInvite: () => set({ accepted: true }),

      /** Record one round. Returns the hearts paid. */
      markMission: (missionId, { won, hearts, reason }) => {
        const s = get()
        const payout = Math.max(0, Math.round(hearts))
        set({
          hearts: s.hearts + payout,
          plays: bump(s.plays, missionId),
          wins: won ? bump(s.wins, missionId) : s.wins,
          log: withLog(s.log, payout, reason),
        })
        return payout
      },

      redeemedCount: (itemId) => get().redeemed.filter((r) => r.itemId === itemId).length,

      redeem: (item) => {
        const s = get()
        if (item.comingSoon || s.hearts < item.price) return null
        if (item.limit && s.redeemedCount(item.id) >= item.limit) return null
        // not crypto.randomUUID: it throws on plain-http LAN testing from a phone
        const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
        const coupon = { uid, itemId: item.id, at: Date.now(), used: false }
        set({
          hearts: s.hearts - item.price,
          redeemed: [coupon, ...s.redeemed],
          log: withLog(s.log, -item.price, `Redeemed ${item.title}`),
        })
        return coupon
      },

      toggleUsed: (uid) =>
        set((s) => ({
          redeemed: s.redeemed.map((r) => (r.uid === uid ? { ...r, used: !r.used } : r)),
        })),

      adjust: (delta, reason = 'Gift from Nienie') =>
        set((s) => ({
          hearts: Math.max(0, s.hearts + delta),
          log: withLog(s.log, delta, reason),
        })),

      reset: () => set(initialState()),
    }),
    { name: config.storageKey },
  ),
)
