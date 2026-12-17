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


class AssistantMessage(BaseModel):
    role: str
    content: str = Field(max_length=1000)


class AssistantRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    history: list[AssistantMessage] = Field(default_factory=list, max_length=8)


class AtsRequest(BaseModel):
    resume: str = Field(min_length=1, max_length=30000)
    job_description: str = Field(min_length=1, max_length=30000)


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


def assistant_reply(message: str) -> str:
    text = message.lower()
    if "resume" in text or "cv" in text:
        return "Open your dashboard profile and upload your resume. Keep the top section focused on the role you want, with measurable results and the tools you use."
    if "apply" in text or "application" in text:
        return "Open a job that fits your goals, review the requirements, then use Apply Now. Your saved profile and resume can be attached automatically."
    if "job" in text or "search" in text:
        return "Use the Jobs page filters for role, location, work mode, experience, and salary. Save promising roles so you can compare them later."
    if "profile" in text:
        return "A complete profile helps employers understand your fit. Add a clear headline, summary, experience level, skills, education, and preferred role."
    return "I can help with job searches, applications, resumes, profiles, and using this platform. Try asking, 'How should I improve my resume?'"


@app.post("/assistant")
def assistant(request: AssistantRequest, x_internal_key: str | None = Header(default=None)):
    secret = os.environ.get("AI_SERVICE_KEY")
    if not secret or x_internal_key != secret:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return {"reply": assistant_reply(request.message)}


@app.post("/ats-optimize")
def ats_optimize(request: AtsRequest, x_internal_key: str | None = Header(default=None)):
    secret = os.environ.get("AI_SERVICE_KEY")
    if not secret or x_internal_key != secret:
        raise HTTPException(status_code=401, detail="Unauthorized")
    required = sorted(terms(request.job_description))
    existing = terms(request.resume)
    missing = [word for word in required if word not in existing][:40]
    keyword_line = "ATS keywords: " + ", ".join(missing)
    optimized = request.resume.strip() + ("\n\n" + keyword_line if missing else "")
    return {"optimized_resume": optimized, "keywords": missing, "score": round(100 * (len(required) - len(missing)) / len(required)) if required else 100}
