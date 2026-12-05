import re
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="PrayPal API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


TOPICS = [
    (
        r"(assalam|salam|hello|hi there)",
        "Wa alaikum assalam. Ask me about the practice steps, rakat counts, or how to use PrayPal. For a ruling on your own situation, please ask a qualified teacher.",
    ),
    (
        r"(rakat|rakaat|how many)",
        "Subuh has 2 rakat, Zuhur has 4, Asar has 4, Maghrib has 3, and Isyak has 4. You can walk through any of them step by step on the Practice page.",
    ),
    (
        r"(wudu|wudhu|ablution)",
        "Wudu is the ablution before salah. The details of what breaks wudu differ between schools of law. For your situation, ask a qualified teacher or imam who knows your background.",
    ),
    (
        r"(sujud|prostrat)",
        "In sujud, place your forehead, nose, both palms, both knees, and the toes of both feet on the floor. Say Subhana Rabbiyal A'la three times. If you cannot use all of these points, ask a teacher about the ruling for your situation.",
    ),
    (
        r"(fatihah|fatiha)",
        "Al-Fatihah is recited in every rakat. If you are still learning it, tell your teacher. They can explain what to recite while you learn, based on your school of law.",
    ),
    (
        r"(niat|intention)",
        "The intention is in the heart. The spoken formulas that people use differ between schools and communities. Follow the way you were taught, or ask your teacher.",
    ),
    (
        r"(qiblah|qibla|direction)",
        "Open the Qiblah page to see the direction from your location. Phone compasses use magnetic north, so read the note on that page and confirm the direction with your local mosque.",
    ),
    (
        r"(time|when should|when do)",
        "Prayer times change with your location and the date. Check your local mosque timetable or a trusted prayer time app for today's times.",
    ),
    (
        r"(begin|start|new muslim|muallaf|learn)",
        "Start with one prayer at a time. Subuh has only 2 rakat, so it can be a calm place to begin. Use the step-by-step practice, then review your history to see what you have completed.",
    ),
    (
        r"(haram|halal|ruling|fatwa|school|madhhab|madhab|valid)",
        "That question needs a ruling, and this prototype cannot give one. Please ask a qualified teacher or imam who can consider your situation.",
    ),
    (
        r"(camera|computer vision|vision)",
        "Computer vision guidance is not built in this prototype. The camera notice can test whether your browser can open the camera, but no video is recorded and no movements are analysed.",
    ),
    (
        r"(streak|history|record)",
        "Your streak counts the days with at least one completed practice session. Open History to see each session, your longest streak, and the days you have practiced.",
    ),
]

FALLBACK = (
    "I do not have a verified answer for that in this prototype. Please ask a qualified teacher or imam. "
    "You can also try asking about rakat counts, sujud, wudu, or the qiblah."
)


def answer(message: str) -> str:
    text = message.strip().lower()
    for pattern, reply in TOPICS:
        if re.search(pattern, text):
            return reply
    return FALLBACK


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/chat")
def chat(payload: ChatRequest):
    return {"reply": answer(payload.message)}
