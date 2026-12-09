/**
 * Tonight's missions. Every one is played together on our video call;
 * she marks each round won or lost herself (honor system).
 *
 * mode:    'online'  a website we both open (give it a `url`)
 *          'call'    played live on camera, no website needed
 * reward:  hearts for a win. A loss pays config.consolationHearts.
 * url:     optional. Any mission with one gets an "Open" button.
 * steps:   the rules, shown on the mission page.
 * scoring: optional. Instead of won/lost she picks how many she got right:
 *          { of, each, winAt } pays `each` per right answer.
 *
 * icon:    a Phosphor icon (https://phosphoricons.com). Browse there, then import
 *          it below with the "Icon" suffix, e.g. HeartIcon. No emoji.
 *
 * To add a link later: put `url: 'https://…'` (and `site: 'name'`) on any mission.
 */
import {
  BrainIcon, BridgeIcon, CalendarHeartIcon, CardsIcon, ChatsCircleIcon, EyeClosedIcon, EyeIcon,
  FilmSlateIcon, GlobeIcon, GridNineIcon, HandFistIcon, HorseIcon, MagnifyingGlassPlusIcon,
  MaskHappyIcon, MicrophoneSlashIcon, MusicNotesIcon, PaintBrushIcon, PencilSimpleIcon,
  SmileyBlankIcon, SparkleIcon, TimerIcon, VideoCameraIcon,
} from '@phosphor-icons/react'

export const MODES = {
  online: { label: 'Online', icon: GlobeIcon, pill: 'pill-sky' },
  call: { label: 'On call', icon: VideoCameraIcon, pill: 'pill-lilac' },
}

export const missions = [
  // ---- online: open the link, play each other ----
  {
    id: 'perceptle', title: 'Perceptle', icon: EyeIcon, mode: 'online', reward: 30, color: 'var(--sky)',
    url: 'https://perceptle.io/', site: 'perceptle.io',
    tagline: 'Bruh i aint losing this',
    steps: [
      'Open Perceptle and tap "Challenge a friend". One of us makes a share link and sends it.',
      'We both play the same challenge (screaming on the call is allowed).',
      'Swap comparison codes. The higher total wins.',
    ],
  },
  {
    id: 'chess', title: 'Chess', icon: HorseIcon, mode: 'online', reward: 50, color: 'var(--lilac)',
    url: 'https://www.chess.com/', site: 'chess.com',
    tagline: 'Cmon u not smart enough for this, pick smthn else',
    steps: [
      'Open chess.com and log in (it\'s free to sign up).',
      'Play a Friend: one of us sends the challenge link.',
      'Checkmate me or make me resign. A draw means rematch.',
    ],
  },
  {
    id: 'uno', title: 'UNO', icon: CardsIcon, mode: 'online', reward: 35, color: 'var(--gold)',
    url: 'https://unomultiplayer.me/', site: 'unomultiplayer.me',
    tagline: 'DRAW 4 DRAW 4 DRAW 4',
    steps: [
      'Open the site and start a game with friends. Send me the invite.',
      'Classic rules. First to empty their hand wins.',
      'Forget to say UNO out loud on the call and you owe me a kiss.',
    ],
  },
  {
    id: 'sudoku', title: 'Sudoku Race', icon: GridNineIcon, mode: 'online', reward: 40, color: 'var(--mint)',
    url: 'https://www.usdoku.com/', site: 'usdoku.com',
    tagline: 'U might have a shot at this',
    steps: [
      'Open UsDoku, start a live game and share it with me.',
      'Race on the same puzzle.',
      'First to finish wins.',
    ],
  },

  // ---- on call: just us and the camera ----
  {
    id: 'quiz', title: 'How Well Do You Know Me?', icon: BrainIcon, mode: 'call', reward: 50, color: 'var(--blush)',
    tagline: '10 questions about me. 5 hearts each.',
    scoring: { of: 10, each: 5, winAt: 6 },
    steps: [
      'I ask 10 questions about me, out loud.',
      'You answer before I count to 5. No take-backs.',
      'Mark how many you got right. Every one is worth 5 hearts.',
    ],
  },
  {
    id: 'blink', title: 'Blink Off', icon: EyeClosedIcon, mode: 'call', reward: 20, color: 'var(--peach)',
    tagline: 'A staring contest through the screen.',
    steps: [
      'Both get close to the camera, faces filling the screen.',
      '3, 2, 1… stare. No blinking, no looking away.',
      'First to blink loses. Laughing counts as blinking.',
    ],
  },
  {
    id: 'letter-bridge', title: 'Letter Bridge', icon: BridgeIcon, mode: 'call', reward: 30, color: 'var(--sky)',
    tagline: 'You pick the first letter, I pick the last… first to 5 words wins',
    steps: [
      'You call out a starting letter, I call out an ending letter.',
      'Race to shout a real word that starts with yours and ends with mine (S and T: "sweet").',
      'First to 5 words wins.',
    ],
  },
  {
    id: 'rps', title: 'Rock Paper Kisses', icon: HandFistIcon, mode: 'call', reward: 15, color: 'var(--lilac)',
    tagline: 'Best of five. Loser blows a kiss.',
    steps: [
      'Hands in frame. Count 3, 2, 1 together and throw on "shoot".',
      'Late throws get a redo.',
      'First to three wins. Loser blows a kiss at the camera.',
    ],
  },
  {
    id: 'read-my-lips', title: 'Read My Lips', icon: MicrophoneSlashIcon, mode: 'call', reward: 20, color: 'var(--rose)',
    tagline: 'Mic muted. Words mouthed. Chaos.',
    steps: [
      'One of us mutes and mouths a phrase.',
      'The other gets 3 guesses. Then swap.',
      'Five phrases each. Most guessed wins.',
    ],
  },
  {
    id: 'charades', title: 'Charades', icon: FilmSlateIcon, mode: 'call', reward: 25, color: 'var(--mint)',
    tagline: 'No talking. Just acting. Badly.',
    steps: [
      'Think of a movie, song or show. No words, no mouthing.',
      'Act it out on camera. The other gets 60 seconds to guess.',
      'Three each. Most guessed wins.',
    ],
  },
  {
    id: 'draw-guess', title: 'Draw & Guess', icon: PaintBrushIcon, mode: 'call', reward: 20, color: 'var(--peach)',
    tagline: 'I\'ll draw something, u have to guess it.',
    steps: [
      'I draw something on paper in 60 seconds. No letters, no numbers.',
      'I hold it up to the camera. You get 3 guesses.',
      'Five drawings. Guess 3 and you win.',
    ],
  },
  {
    id: 'hum', title: 'Hum That Song', icon: MusicNotesIcon, mode: 'call', reward: 20, color: 'var(--gold)',
    tagline: 'Ima hum a song and u gotta get it right',
    steps: [
      'I hum a song for 10 seconds. No lyrics allowed.',
      'You get 3 guesses at the title.',
      'Five songs. Get 3 right and you win.',
    ],
  },
  {
    id: 'two-truths', title: 'Two Truths & a Lie', icon: MaskHappyIcon, mode: 'call', reward: 20, color: 'var(--sky)',
    tagline: 'How well can you read my face?',
    steps: [
      'Say three things about yourself. One is a lie.',
      'The other spots the lie.',
      'Three rounds each. Most lies caught wins.',
    ],
  },
  {
    id: 'mind-reader', title: 'Mind Reader', icon: SparkleIcon, mode: 'call', reward: 25, color: 'var(--lilac)',
    tagline: 'Would you rather, but predict me.',
    steps: [
      'One of us reads out a "Would you rather…".',
      'We both write our own answer AND our guess for the other. Reveal together.',
      'Each right guess is a point. First to 5 wins.',
    ],
  },
  {
    id: 'dont-laugh', title: "Don't Laugh", icon: SmileyBlankIcon, mode: 'call', reward: 20, color: 'var(--peach)',
    tagline: 'Random bs from our galleries. Straight face only.',
    steps: [
      'We both pick random bs from our galleries.',
      'Take turns showing them on camera, one by one.',
      'Laugh out loud and that\'s a strike. First to 3 laughs loses.',
    ],
  },
  {
    id: 'remember-when', title: 'Remember When', icon: CalendarHeartIcon, mode: 'call', reward: 25, color: 'var(--blush)',
    tagline: 'Three years of us, tested.',
    steps: [
      'I describe a moment of ours without saying when or where.',
      'You guess the month and the place.',
      'Five moments. Get 3 right and you win.',
    ],
  },
  {
    id: 'close-up', title: 'Extreme Close-Up', icon: MagnifyingGlassPlusIcon, mode: 'call', reward: 20, color: 'var(--mint)',
    tagline: 'What is that? No, really, what is that?',
    steps: [
      'Grab something from your room without showing it.',
      'Hold it right up against the camera, then slowly pull it back.',
      'Guess it before it\'s fully in view to score. Five things each. Most guessed wins.',
    ],
  },
  {
    id: 'categories', title: 'Speed Categories', icon: TimerIcon, mode: 'call', reward: 20, color: 'var(--gold)',
    tagline: '30 seconds. Name as many as you can.',
    steps: [
      'One picks a category (snacks, cities, movies…), the other picks a letter.',
      '30 seconds each to name as many as you can starting with that letter.',
      'Most answers takes the round. Best of 3.',
    ],
  },
  {
    id: 'who-texted', title: 'Who Texted It?', icon: ChatsCircleIcon, mode: 'call', reward: 25, color: 'var(--rose)',
    tagline: 'Three years of chats. Who said it?',
    steps: [
      'I scroll way back through our chats and read a message out loud.',
      'You guess who sent it: you or me.',
      'Ten messages. Get 7 right and you win.',
    ],
  },
  {
    id: 'portrait', title: 'Portrait Speedrun', icon: PencilSimpleIcon, mode: 'call', reward: 15, color: 'var(--sky)',
    tagline: 'Draw me like one of your French girls. In 2 minutes.',
    steps: [
      'Paper and pen. Draw each other from the screen in 2 minutes.',
      'Reveal at the same time.',
      'We vote for the better one. If we can\'t agree, you win. Obviously.',
    ],
  },
]

export const getMission = (id) => missions.find((m) => m.id === id)

/** Most hearts one round of a mission can pay. */
export const maxHearts = (m) => (m.scoring ? m.scoring.of * m.scoring.each : m.reward)
