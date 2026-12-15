"""Private matching service. Call from the Next.js server, never from a browser."""
import os
import re
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Career AI service")


class MatchRequest(BaseModel):
    profile: str = Field(max_length=20000)
    skills: list[str] = Field(default_factory=list, max_length=100)
    job_title: str = Field(max_length=300)
    job_description: str = Field(max_length=30000)
    job_skills: str = Field(default="", max_length=5000)


def terms(value: str) -> set[str]:
    return set(re.findall(r"[a-z][a-z0-9+#.]{2,}", value.lower()))


@app.post("/match")
def match(request: MatchRequest, x_internal_key: str | None = Header(default=None)):
    secret = os.environ.get("AI_SERVICE_KEY")
    if not secret or x_internal_key != secret:
        raise HTTPException(status_code=401, detail="Unauthorized")
    candidate = terms(request.profile) | terms(" ".join(request.skills))
    required = terms(request.job_skills)
    context = terms(request.job_title + " " + request.job_description)
    overlap = sorted(candidate & required)
    skill_score = len(overlap) / len(required) if required else 0
    context_score = len(candidate & context) / len(context) if context else 0
    score = round(100 * (0.8 * skill_score + 0.2 * min(context_score * 5, 1)))
    return {"score": score, "matched_skills": overlap, "method": "keyword_baseline"}
