const TOPICS = [
  {
    match: /(assalam|salam|hello|hi there)/i,
    reply:
      'Wa alaikum assalam. Ask me about the practice steps, rakat counts, or how to use PrayPal. For a ruling on your own situation, please ask a qualified teacher.',
  },
  {
    match: /(rakat|rakaat|how many)/i,
    reply:
      'Subuh has 2 rakat, Zuhur has 4, Asar has 4, Maghrib has 3, and Isyak has 4. You can walk through any of them step by step on the Practice page.',
  },
  {
    match: /(wudu|wudhu|ablution)/i,
    reply:
      'Wudu is the ablution before salah. The details of what breaks wudu differ between schools of law. For your situation, ask a qualified teacher or imam who knows your background.',
  },
  {
    match: /(sujud|prostrat)/i,
    reply:
      "In sujud, place your forehead, nose, both palms, both knees, and the toes of both feet on the floor. Say Subhana Rabbiyal A'la three times. If you cannot use all of these points, ask a teacher about the ruling for your situation.",
  },
  {
    match: /(fatihah|fatiha)/i,
    reply:
      'Al-Fatihah is recited in every rakat. If you are still learning it, tell your teacher. They can explain what to recite while you learn, based on your school of law.',
  },
  {
    match: /(niat|intention)/i,
    reply:
      'The intention is in the heart. The spoken formulas that people use differ between schools and communities. Follow the way you were taught, or ask your teacher.',
  },
  {
    match: /(qiblah|qibla|direction)/i,
    reply:
      'Open the Qiblah page to see the direction from your location. Phone compasses use magnetic north, so read the note on that page and confirm the direction with your local mosque.',
  },
  {
    match: /(time|when should|when do)/i,
    reply:
      "Prayer times change with your location and the date. Check your local mosque timetable or a trusted prayer time app for today's times.",
  },
  {
    match: /(begin|start|new muslim|muallaf|learn)/i,
    reply:
      'Start with one prayer at a time. Subuh has only 2 rakat, so it can be a calm place to begin. Use the step-by-step practice, then review your history to see what you have completed.',
  },
  {
    match: /(haram|halal|ruling|fatwa|school|madhhab|madhab|valid)/i,
    reply:
      'That question needs a ruling, and this prototype cannot give one. Please ask a qualified teacher or imam who can consider your situation.',
  },
  {
    match: /(camera|computer vision|vision)/i,
    reply:
      'Computer vision guidance is not built in this prototype. The camera notice can test whether your browser can open the camera, but no video is recorded and no movements are analysed.',
  },
  {
    match: /(streak|history|record)/i,
    reply:
      'Your streak counts the days with at least one completed practice session. Open History to see each session, your longest streak, and the days you have practised.',
  },
]

const FALLBACK =
  'I do not have a verified answer for that in this prototype. Please ask a qualified teacher or imam. You can also try asking about rakat counts, sujud, wudu, or the qiblah.'

export function getLocalReply(question) {
  const text = question.trim()
  const topic = TOPICS.find((item) => item.match.test(text))
  return topic ? topic.reply : FALLBACK
}

export async function requestAnswer(question) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 3500)

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: question }),
      signal: controller.signal,
    })

    if (!response.ok) throw new Error('The chat service returned an error.')

    const data = await response.json()
    if (typeof data.reply !== 'string' || !data.reply.trim()) {
      throw new Error('The chat service returned an empty answer.')
    }
    return { text: data.reply.trim(), source: 'server' }
  } catch {
    return { text: getLocalReply(question), source: 'local' }
  } finally {
    clearTimeout(timeout)
  }
}
