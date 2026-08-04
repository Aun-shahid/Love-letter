/**
 * The code de la route question bank — Act 6.
 *
 * Thirty-one questions. Ten are drawn per attempt and she must get all ten right;
 * anything less and she sits it again with a fresh draw. See ActSix.jsx for the
 * draw, and chapter6.js for what gets said around it.
 *
 * WHY A BANK FIVE TIMES THE PAPER
 *   Because she WILL retake, and a bank the size of the exam means the retake
 *   is a memory test of this screen rather than of the road. Thirty gives about
 *   thirty million distinct papers, which is enough that no two attempts in one
 *   sitting feel like the same paper.
 *
 * ACCURACY IS NOT DECORATION HERE
 *   Chichi is French and actually sat this. Every figure below is real French
 *   law as it stands: 130/110 on autoroute dry/wet, 110/100 on a separated
 *   dual carriageway, 80 on an ordinary single carriageway (raised back to 90
 *   by some departements, which is why no question turns on that alone), 50 in
 *   a built-up area from the town-name sign, 0.5 g/L of blood alcohol on a full
 *   licence and 0.2 g/L on a permis probatoire, 50 km/h in fog under 50 m of
 *   visibility. If a rule changes, change it here.
 *
 * WRONG ANSWERS ARE THE REAL CRAFT
 *   Every distractor is a confusion a real candidate makes — cedez le passage
 *   read as a stop, fin de limitation read as cancellation of everything,
 *   route prioritaire read as priorite a droite. None of them are jokes. A bank
 *   with silly wrong answers is a bank you pass without knowing anything.
 *
 * `sign` is a key into the SVG set in components/Game/RoadSign.jsx, or null for
 * the questions that are pure rule. Adding a question with a sign key that file
 * does not implement renders an empty box, so add both together.
 */

export const CODE_QUESTIONS = [
  {
    id: 'sign-stop',
    sign: 'stop',
    prompt: 'You arrive at this sign. Nothing at all is coming in either direction. What must you do?',
    options: [
      'Stop completely at the line, then give way to all traffic',
      'Give way, but you need not stop if the road is clear',
      'Stop only if traffic is coming from your right',
      'Stop, but only where a stop line is actually painted on the road',
    ],
    answer: 0,
    because: 'A stop means a full halt at the line every time, whether or not anything is coming.',
  },
  {
    id: 'sign-give-way',
    sign: 'give-way',
    prompt: 'A cédez le passage where you join a larger road. What does it require of you?',
    options: [
      'A complete stop at the line, every time',
      'Priority over the traffic on the road you are joining',
      'Give way to traffic on that road, stopping only if you must',
      'Give way only to vehicles coming from your right',
    ],
    answer: 2,
    because: 'Cédez le passage means yield, not halt; you stop only if something is actually coming.',
  },
  {
    id: 'sign-priority-road',
    sign: 'priority-road',
    prompt: 'This yellow diamond has been reappearing every few kilometres on the road you are on. What is it telling you?',
    options: [
      'You are on a priority road and keep priority at the junctions ahead',
      'You must give way at the next junction',
      'Priorité à droite applies from here onwards',
      'You are leaving a priority road',
    ],
    answer: 0,
    because: 'The yellow diamond marks a route prioritaire, which suspends priorité à droite for as long as it lasts.',
  },
  {
    id: 'sign-end-priority-road',
    sign: 'end-priority-road',
    prompt: 'This appears a few kilometres after the last one like it. What has changed?',
    options: [
      'The speed limit has ended',
      'You now have priority over everything ahead',
      'The road ahead is closed',
      'Your priority has ended and the ordinary rules apply again',
    ],
    answer: 3,
    because: 'The struck-through diamond ends the priority road, so priorité à droite is back in force unless a sign says otherwise.',
  },
  {
    id: 'sign-priority-to-the-right',
    sign: 'priority-to-the-right',
    prompt: 'This triangle stands a little before a crossroads. What is it warning you about?',
    options: [
      'A crossroads where you have priority',
      'A crossroads where you give way to anything arriving from your right',
      'A level crossing with no barriers',
      'A staggered junction ahead',
    ],
    answer: 1,
    because: 'The black cross warns of a junction run on priorité à droite, so whatever comes from the right goes first.',
  },
  {
    id: 'sign-no-entry',
    sign: 'no-entry',
    prompt: 'This is facing you at the mouth of a street you were about to turn into. What does it mean?',
    options: [
      'Interdiction de dépasser: no overtaking from here',
      'No stopping at any time',
      'Sens interdit: this way in is closed to traffic',
      'Closed to lorries only',
    ],
    answer: 2,
    because: 'Sens interdit means the street is closed from this end, whatever you happen to be driving.',
  },
  {
    id: 'sign-no-overtaking',
    sign: 'no-overtaking',
    prompt: 'What exactly does this sign forbid?',
    options: [
      'Overtaking any vehicle at all, bicycles included',
      'Driving two abreast',
      'Towing a trailer along this stretch',
      'Overtaking motor vehicles; two-wheelers and bicycles may still be passed',
    ],
    answer: 3,
    because: 'The ban covers motor vehicles other than two-wheelers, so a bicycle or a motorbike may still be passed.',
  },
  {
    id: 'sign-speed-50',
    sign: 'speed-50',
    prompt: 'What does the number on this sign mean?',
    options: [
      'The recommended speed is 50 km/h',
      'The minimum speed is 50 km/h',
      'The maximum permitted speed is 50 km/h',
      '50 km/h, unless you are overtaking',
    ],
    answer: 2,
    because: 'A red-bordered disc is a maximum, not a target and not a floor.',
  },
  {
    id: 'sign-end-speed-50',
    sign: 'end-speed-50',
    prompt: 'You pass this sign. What happens to your speed limit?',
    options: [
      'The limit becomes 50 from here',
      'The 50 ends and the road\'s normal limit applies again',
      'The 50 is cancelled and there is no limit beyond it',
      'The limit drops below 50 ahead',
    ],
    answer: 1,
    because: 'End of the 50 returns you to whatever the road\'s ordinary limit is; it does not remove one.',
  },
  {
    id: 'sign-end-all-restrictions',
    sign: 'end-all-restrictions',
    prompt: 'You pass this on the way out of a village. What ends here?',
    options: [
      'All the local prohibitions signed before it',
      'The built-up area',
      'The motorway',
      'Access for vehicles of any kind',
    ],
    answer: 0,
    because: 'The blank crossed disc lifts every restriction signed on that stretch at once, not only the speed.',
  },
  {
    id: 'sign-speed-70-rappel',
    sign: 'speed-70-rappel',
    prompt: 'A 70 sign with a small plate underneath reading \'Rappel\'. What is the plate doing?',
    options: [
      'Marking the start of a new limit',
      'Restricting the limit to bad weather only',
      'Warning that a camera is ahead',
      'Reminding you that a limit already in force still applies',
    ],
    answer: 3,
    because: 'Rappel is only a reminder; the limit it sits under began somewhere behind you.',
  },
  {
    id: 'sign-roundabout-ahead',
    sign: 'roundabout-ahead',
    prompt: 'This triangle, roughly 150 metres before a junction. What is coming, and who has priority?',
    options: [
      'A roundabout where priorité à droite applies',
      'A series of sharp bends',
      'A carrefour à sens giratoire, where traffic already on the ring has priority',
      'A one-way loop you are obliged to follow',
    ],
    answer: 2,
    because: 'At a sens giratoire you give way to whoever is already going round.',
  },
  {
    id: 'sign-one-way',
    sign: 'one-way',
    prompt: 'A blue rectangle with a single white arrow, at the mouth of a street. What does it tell you?',
    options: [
      'Sens unique: the street runs one way only, the way the arrow points',
      'You must go straight ahead and may not turn',
      'Voie sans issue: the street has no way out',
      'Buses only beyond this point',
    ],
    answer: 0,
    because: 'Sens unique means traffic runs in one direction, and the arrow is the direction.',
  },
  {
    id: 'sign-dead-end',
    sign: 'dead-end',
    prompt: 'You see this at the entrance to a narrow street. What is it telling you?',
    options: [
      'Sens unique: the street runs one way only',
      'Voie sans issue: the street has no way out at the far end',
      'Crossroads ahead',
      'Road closed for works',
    ],
    answer: 1,
    because: 'Voie sans issue means the street does not go anywhere, so you will be coming back out the same way.',
  },
  {
    id: 'sign-level-crossing',
    sign: 'level-crossing',
    prompt: 'You are approaching this triangle on a country road. What is ahead?',
    options: [
      'A level crossing with barriers',
      'A level crossing with no barriers',
      'A toll booth',
      'A swing bridge',
    ],
    answer: 0,
    because: 'The gate symbol means barriers; a crossing without them is drawn as a locomotive instead.',
  },
  {
    id: 'sign-danger-children',
    sign: 'danger-children',
    prompt: 'This triangle appears just before a bend in a village. What does it mean?',
    options: [
      'Children have priority over traffic along this stretch',
      'Children are likely on or near the road; slow down and be ready to stop',
      'A crossing patrol is on duty at school times',
      'Parking here is réservéd for parents dropping off',
    ],
    answer: 1,
    because: 'It is a warning that children are about, not a rule handing them right of way.',
  },
  {
    id: 'sign-cycle-path',
    sign: 'cycle-path-obligatory',
    prompt: 'This stands beside a marked path running along the road. What does it mean for cyclists?',
    options: [
      'They are advised to use the path',
      'They are forbidden beyond this point',
      'Warning: cyclists crossing here',
      'The path is réservéd for them and using it is compulsory',
    ],
    answer: 3,
    because: 'A round blue sign is an obligation, so this piste cyclable is compulsory; the square version is only advisory.',
  },
  {
    id: 'sign-no-parking',
    sign: 'no-parking',
    prompt: 'This is on the wall of a narrow street. What does it forbid?',
    options: [
      'Stopping at all, even for a moment',
      'Parking, though a brief halt with the driver at the wheel is still allowed',
      'Parking on one side of the street only',
      'Free parking; the zone is paid',
    ],
    answer: 1,
    because: 'One bar bans stationnement only, so a short stop with the driver in the car is still permitted.',
  },
  {
    id: 'sign-no-stopping',
    sign: 'no-stopping',
    prompt: 'This is at the kerb outside a school. What does it forbid?',
    options: [
      'Stopping and parking alike; you may not halt here at all',
      'Parking, though stopping is allowed',
      'Stopping and parking, but only between 8h and 19h',
      'Entry for vehicles over 3.5 tonnes',
    ],
    answer: 0,
    because: 'Two bars forbid arrêt as well as stationnement, so you may not pull up here even briefly.',
  },
  {
    id: 'sign-wild-animals',
    sign: 'wild-animals',
    prompt: 'This triangle, on a road running through forest. What does it warn of?',
    options: [
      'The entrance to a wildlife park',
      'Hunting taking place nearby',
      'Wild animals may cross the road here',
      'Livestock being driven along the road',
    ],
    answer: 2,
    because: 'Passage de gibier says animals cross here, which is a warning rather than a timetable.',
  },
  {
    id: 'rule-motorway-dry',
    sign: null,
    prompt: 'Autoroute, dry road, no sign giving any other figure. Your maximum speed?',
    options: [
      '130 km/h',
      '110 km/h',
      '120 km/h',
      '140 km/h',
    ],
    answer: 0,
    because: '130 is the dry figure, and it is the only limit in France that rain moves.',
  },
  {
    id: 'rule-motorway-rain',
    sign: null,
    prompt: 'Autoroute, heavy rain, no sign giving any other figure. Your maximum speed?',
    options: [
      '130 km/h',
      '110 km/h',
      '100 km/h',
      '90 km/h',
    ],
    answer: 1,
    because: 'Rain takes the autoroute maximum down from 130 to 110.',
  },
  {
    id: 'rule-dual-carriageway',
    sign: null,
    prompt: 'A road with a central reservation separating the two directions, not an autoroute, dry weather. Your maximum speed?',
    options: [
      '90 km/h',
      '110 km/h',
      '100 km/h',
      '130 km/h',
    ],
    answer: 1,
    because: 'Separated carriageways are 110 in the dry and 100 in the rain.',
  },
  {
    id: 'rule-single-carriageway',
    sign: null,
    prompt: 'An ordinary two-way road outside any town, one lane each way, and no speed sign anywhere. What is the limit?',
    options: [
      '90 km/h, everywhere in France',
      '70 km/h',
      '110 km/h',
      '80 km/h, or 90 where the department has put it back',
    ],
    answer: 3,
    because: 'The default dropped to 80 in 2018 and some departments have since restored 90, so the signs decide it.',
  },
  {
    id: 'rule-built-up-area',
    sign: null,
    prompt: 'You pass a rectangular sign with the name of a town on it. What happens to your speed limit?',
    options: [
      'It becomes 50 km/h from that sign, with no further sign needed',
      'Nothing, until a 50 sign appears',
      'It becomes 30 km/h',
      'It becomes 50 km/h only where there are houses on both sides',
    ],
    answer: 0,
    because: 'The town-name sign is itself the 50 limit, and it holds until the crossed-out version on the way out.',
  },
  {
    id: 'rule-alcohol-full-licence',
    sign: null,
    prompt: 'The legal blood alcohol limit for a driver on a full licence?',
    options: [
      '0.2 g/L',
      '0.5 g/L',
      '0.8 g/L',
      '1.0 g/L',
    ],
    answer: 1,
    because: '0.5 g/L in blood, which is 0.25 mg/L in exhaled air.',
  },
  {
    id: 'rule-alcohol-probationary',
    sign: null,
    prompt: 'The legal blood alcohol limit for a driver on a permis probatoire?',
    options: [
      '0.5 g/L, the same as everyone else',
      '0.3 g/L',
      '0.2 g/L',
      'Zero, none at all',
    ],
    answer: 2,
    because: 'Probationary drivers are held to 0.2 g/L, which in practice means not drinking.',
  },
  {
    id: 'rule-probationary-motorway',
    sign: null,
    prompt: 'A probationary driver on the autoroute, dry road. Maximum speed?',
    options: [
      '130 km/h',
      '120 km/h',
      '100 km/h',
      '110 km/h',
    ],
    answer: 3,
    because: 'Probationary drivers are capped at 110 on the autoroute, 100 on separated carriageways and 80 elsewhere.',
  },
  {
    id: 'rule-priorite-a-droite',
    sign: null,
    prompt: 'In town, a car pulls out towards you from a supermarket car park on your right. There are no signs or markings. Who goes first?',
    options: [
      'You do — a vehicle leaving a private access has no priority',
      'The other car — it is coming from your right',
      'Whoever reaches the junction first',
      'The other car, but only if it has indicated',
    ],
    answer: 0,
    because: 'Priorité à droite applies between roads, not to anything emerging from a car park, a driveway or a petrol station.',
  },
  {
    id: 'rule-fog',
    sign: null,
    prompt: 'Fog thick enough that you cannot see 50 metres ahead. Your maximum speed?',
    options: [
      'The road\'s normal limit, unchanged',
      '80 km/h',
      '30 km/h',
      '50 km/h on every road, autoroute included',
    ],
    answer: 3,
    because: 'Below 50 metres of visibility the limit is 50 everywhere, motorway or not.',
  },
  {
    id: 'sign-minimum-speed',
    sign: 'minimum-speed-30',
    prompt: 'A blue disc with 30 on it. What is it telling you?',
    options: [
      'You must drive at least 30 km/h on this lane',
      'You must not exceed 30 km/h',
      '30 km/h is advised but not compulsory',
      'The limit ahead drops to 30 km/h',
    ],
    answer: 0,
    because: 'Blue means obligation, so this is a floor, not a ceiling — the red-ringed 30 is the one that caps you.',
  },];

/** How many she is asked per attempt, and how many she must get right. */
export const PAPER_SIZE = 10;

export default CODE_QUESTIONS;
