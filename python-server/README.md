# Python matching service

<<<<<<< HEAD
Create a virtual environment, install `requirements.txt`, set `AI_SERVICE_KEY`, then run `uvicorn main:app --host 127.0.0.1 --port 8000` from this folder. Set the same key and `AI_SERVICE_URL=http://127.0.0.1:8000` in the Next.js server environment. Apply `database/001_core.sql` and `database/002_domain_tables.sql` to PostgreSQL before using the feature.
=======
Create a virtual environment, install `requirements.txt`, set `AI_SERVICE_KEY`, then run `uvicorn main:app --host 127.0.0.1 --port 8000` from this folder. Set the same key and `AI_SERVICE_URL=http://127.0.0.1:8000` in the Next.js server environment. Apply the new Supabase migration before using the feature.
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

The current score is a transparent keyword baseline. It uses the seeker profile and skills; it does not parse the resume file or call an external AI model. Auto-apply runs only when the seeker clicks **Find matches and apply**. A background scheduler can be added after the matching quality and user consent flow are validated.
