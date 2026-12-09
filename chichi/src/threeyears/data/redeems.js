/**
 * The prize shop. Every item becomes a coupon Nienie has to honor.
 * Long-distance edition: some happen on a call, one gets delivered.
 *
 * price: hearts it costs
 * limit: how many times it can be redeemed (omit = unlimited)
 * kicker: optional line at the top of the coupon (default "Good for one")
 * comingSoon: shown but locked (teasers)
 * icon: a Phosphor icon (https://phosphoricons.com), imported with the "Icon" suffix
 * color: badge background
 */
import {
  ConfettiIcon, CookingPotIcon, DeviceMobileCameraIcon, DeviceMobileIcon, DiscoBallIcon,
  FilmReelIcon, GameControllerIcon, GavelIcon, GiftIcon, HeadphonesIcon, HeartbeatIcon, ImagesIcon,
  InstagramLogoIcon, LockKeyIcon, MicrophoneStageIcon, MoonStarsIcon, PopcornIcon, SealQuestionIcon,
  WaveformIcon, WineIcon,
} from '@phosphor-icons/react'

export const tiers = [
  { id: 'now', title: 'Right Now', blurb: 'On the call, instantly.', color: 'var(--blush)' },
  { id: 'send', title: 'Sent to Your Door', blurb: 'The distance can\'t stop a delivery.', color: 'var(--mint)' },
  { id: 'date', title: 'Virtual Dates', blurb: 'Two screens, one date.', color: 'var(--lilac)' },
  { id: 'legend', title: 'Legendary', blurb: 'Only for the champion.', color: 'var(--gold)' },
]

export const redeems = [
  // ---- right now (on the call) ----
  { id: 'selfie', tier: 'now', icon: DeviceMobileCameraIcon, title: 'Selfie on demand', price: 10, kicker: 'Good for 5 selfies', blurb: '5 times, I\'ll send a selfie whenever u present this coupon. No compromise.' },
  { id: 'screen-kisses', tier: 'now', icon: HeartbeatIcon, title: '10 kisses through the screen', price: 15, blurb: 'I gotta send u a kiss every 10 seconds for 3 minutes straight.' },
  { id: 'serenade', tier: 'now', icon: MicrophoneStageIcon, title: 'I sing you a song', price: 20, blurb: 'Your pick. Full performance. No mercy for my voice.' },
  { id: 'voice-note', tier: 'now', icon: WaveformIcon, title: 'A bedtime voice note', price: 20, blurb: 'A goodnight message you can replay whenever you miss me.' },
  { id: 'playlist', tier: 'now', icon: HeadphonesIcon, title: 'A playlist made for you', price: 25, limit: 1, blurb: 'Songs that remind me of you, with notes.' },
  { id: 'win-argument', tier: 'now', icon: GavelIcon, title: 'Win-any-argument card', price: 30, blurb: 'Play it and you win. I have to agree. Instantly.' },
  { id: 'dance-off', tier: 'now', icon: DiscoBallIcon, title: 'Dance off', price: 20, blurb: 'You pick the song, we both dance on camera. You judge.' },
  { id: 'lock-screen', tier: 'now', icon: DeviceMobileIcon, title: 'Lock screen takeover', price: 20, blurb: 'You pick my lock screen. It stays for a month, no changing it.' },
  { id: 'insta-pfp', tier: 'now', icon: InstagramLogoIcon, title: 'Instagram pfp takeover', price: 25, blurb: 'You pick my Instagram profile pic. It stays up for a week, no changing it.' },
  { id: 'truth-card', tier: 'now', icon: SealQuestionIcon, title: 'Truth card', price: 25, blurb: 'Ask me one question. I have to answer it 100% honestly.' },
  { id: 'camera-roll', tier: 'now', icon: ImagesIcon, title: 'Camera roll raid', price: 30, blurb: 'You get 2 minutes scrolling my gallery on camera. No skipping, no hiding.' },

  // ---- sent to your door ----
  { id: 'any-gift', tier: 'send', icon: GiftIcon, title: 'Ask for any gift', price: 100, limit: 1, blurb: 'Name it and it\'s on its way to your door.' },

  // ---- virtual dates ----
  { id: 'movie-night-mine', tier: 'date', icon: FilmReelIcon, title: 'Movie night, I pick', price: 20, blurb: 'My movie, your company. Complaints cost extra.' },
  { id: 'movie-night', tier: 'date', icon: PopcornIcon, title: 'Movie night, you pick', price: 50, blurb: 'Synced up, no phone scrolling, I stay awake.' },
  { id: 'sleep-call', tier: 'date', icon: MoonStarsIcon, title: 'Sleep call', price: 30, blurb: 'I stay on until you fall asleep. Snoring allowed.' },
  { id: 'game-night', tier: 'date', icon: GameControllerIcon, title: 'Game night, your rules', price: 40, blurb: 'Any game you want, as long as you want.' },
  { id: 'cook-along', tier: 'date', icon: CookingPotIcon, title: 'Cook-along date', price: 50, blurb: 'Same recipe, two kitchens, one call.' },
  { id: 'dinner-call', tier: 'date', icon: WineIcon, title: 'Fancy dinner date on call', price: 55, blurb: 'We both dress up, same food, candles on both ends.' },

  // ---- legendary ----
  { id: 'yes-day', tier: 'legend', icon: ConfettiIcon, title: 'Yes Day', price: 160, limit: 1, blurb: 'For 24 hours, the answer is always yes. (Within reason. Mostly.)' },
  { id: 'secret-game', tier: 'legend', icon: LockKeyIcon, title: '??? A secret game', price: 0, comingSoon: true, blurb: 'Something big I\'ve been building for you. Coming soon...' },
]

export const getRedeem = (id) => redeems.find((r) => r.id === id)
export const getTier = (id) => tiers.find((t) => t.id === id)
