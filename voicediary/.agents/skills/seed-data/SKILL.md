---
name: seed-data
description: "Run the demo seed script to populate MongoDB with test patient data"
---

# Seed Data Skill

To seed demo data into the VoiceDiary MongoDB database:

## Prerequisites

1. Ensure MongoDB is connected (check `backend/.env` for `MONGO_URI`)
2. Ensure Python dependencies are installed: `pip install -r backend/requirements.txt`

## Steps

1. **Navigate to backend directory and run seed script**:
   ```bash
   cd backend && python scripts/seed_demo.py
   ```

2. **Verify in MongoDB** that the demo patient exists:
   - Collection: `users`
   - Query: `db.users.findOne({user_id: "DEMO01"})`
   - Should return the demo patient "Arjun Sharma"

3. **Verify sessions exist**:
   - Collection: `sessions`
   - Query: `db.sessions.find({patient_id: "DEMO01"}).count()`
   - Should return `7`

4. **Login with demo credentials**:
   - Email: `demo@voicediary.app`
   - Password: `demo1234`
   - User ID: `DEMO01`

## Demo Data Details

- **Patient**: Arjun Sharma, age 58, Mumbai, monitoring Parkinson's
- **7 sessions** over 7 days showing escalating Parkinson's risk:
  - Day -7: Score 82, no alert
  - Day -1: Score 51, Parkinson's alert active
- **Streak**: 7 days current and longest
- **Badges earned**: first_step, on_fire, weekly_wonder, personalised
