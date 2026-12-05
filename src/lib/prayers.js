export const PRAYERS = [
  {
    id: 'subuh',
    name: 'Subuh',
    arabic: 'الفجر',
    rakat: 2,
    window: 'Dawn, before sunrise',
  },
  {
    id: 'zuhur',
    name: 'Zuhur',
    arabic: 'الظهر',
    rakat: 4,
    window: 'After midday',
  },
  {
    id: 'asar',
    name: 'Asar',
    arabic: 'العصر',
    rakat: 4,
    window: 'Late afternoon',
  },
  {
    id: 'maghrib',
    name: 'Maghrib',
    arabic: 'المغرب',
    rakat: 3,
    window: 'Just after sunset',
  },
  {
    id: 'isyak',
    name: 'Isyak',
    arabic: 'العشاء',
    rakat: 4,
    window: 'Night',
  },
]

const CORE_STEPS = [
  {
    id: 'takbir',
    title: 'Takbiratul ihram',
    detail: 'Stand facing the qiblah. Raise your hands to your ears or shoulders, then say Allahu Akbar. This begins the prayer.',
  },
  {
    id: 'fatihah',
    title: 'Recite Al-Fatihah',
    detail: 'Place your hands as you were taught. Recite Al-Fatihah, then a short surah if you are able.',
  },
  {
    id: 'ruku',
    title: 'Ruku',
    detail: 'Bow with your back level and place your hands on your knees. Say Subhana Rabbiyal Adzim three times.',
  },
  {
    id: 'itidal',
    title: "I'tidal",
    detail: "Rise from the bow and say Sami'allahu liman hamidah, then Rabbana wa lakal hamd.",
  },
  {
    id: 'sujud',
    title: 'Sujud',
    detail: "Go down to the floor with your forehead, nose, palms, knees, and toes on the ground. Say Subhana Rabbiyal A'la three times.",
  },
  {
    id: 'julus',
    title: 'Sit between the two sujud',
    detail: 'Sit briefly and calmly with your body at rest, then prepare for the second sujud.',
  },
  {
    id: 'sujud-two',
    title: 'Second sujud',
    detail: "Return to sujud and repeat Subhana Rabbiyal A'la three times.",
  },
]

const FIRST_TASHAHHUD_STEP = {
  id: 'first-tashahhud',
  title: 'Sitting after the second rakat',
  detail: 'Sit for the first tashahhud. Recite it as you were taught, then stand for the next rakat.',
}

const FINAL_STEPS = [
  {
    id: 'tashahhud',
    title: 'Final sitting and tashahhud',
    detail: 'Sit for the final tashahhud. Recite it as you were taught, then prepare for the salam.',
  },
  {
    id: 'salam',
    title: 'Salam',
    detail: 'Turn your head to the right and say Assalamu alaikum wa rahmatullah. Then turn to the left and say it again.',
  },
]

export function getPrayer(id) {
  return PRAYERS.find((prayer) => prayer.id === id) ?? null
}

export function stepsForRakat(prayer, rakat) {
  if (rakat === prayer.rakat) return [...CORE_STEPS, ...FINAL_STEPS]
  if (rakat === 2 && prayer.rakat > 2) return [...CORE_STEPS, FIRST_TASHAHHUD_STEP]
  return CORE_STEPS
}

function stepsBeforeRakat(prayer, rakat) {
  let count = 0
  for (let index = 1; index < rakat; index += 1) {
    count += stepsForRakat(prayer, index).length
  }
  return count
}

export function totalSteps(prayer) {
  return stepsBeforeRakat(prayer, prayer.rakat) + stepsForRakat(prayer, prayer.rakat).length
}

export function stepPosition(prayer, rakat, stepIndex) {
  return stepsBeforeRakat(prayer, rakat) + stepIndex + 1
}
