"""Run schema SQL against Supabase using the REST API."""
import os
import sys
import httpx

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY")

# Read SQL file
sql_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "schema.sql")
with open(sql_path, "r") as f:
    sql = f.read()

# Execute via Supabase's pg REST endpoint
# Try the /rest/v1/rpc approach first, then direct pg
print("🔧 Creating tables in Supabase...")

# Use the Supabase SQL endpoint (available in newer versions)
url = f"{SUPABASE_URL}/rest/v1/rpc/"
headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
}

# Split SQL into individual statements and try via raw pg endpoint
statements = [s.strip() for s in sql.split(";") if s.strip() and not s.strip().startswith("--")]

# Try the PostgreSQL Meta API endpoint
pg_url = f"{SUPABASE_URL}/pg/query"
try:
    resp = httpx.post(
        pg_url,
        headers=headers,
        json={"query": sql},
        timeout=30.0,
    )
    if resp.status_code == 200:
        print("✅ Schema created successfully via pg endpoint!")
        sys.exit(0)
    else:
        print(f"⚠️ pg endpoint returned {resp.status_code}: {resp.text[:200]}")
except Exception as e:
    print(f"⚠️ pg endpoint failed: {e}")

# Fallback: try individual statements via RPC
print("Trying individual statements...")
success = 0
errors = 0
for stmt in statements:
    try:
        # Use the database/query endpoint  
        resp = httpx.post(
            f"{SUPABASE_URL}/rest/v1/",
            headers={**headers, "Prefer": "return=minimal"},
            content=stmt,
            timeout=15.0,
        )
        if resp.status_code < 400:
            success += 1
        else:
            errors += 1
    except Exception:
        errors += 1

if success > 0:
    print(f"✅ Executed {success} statements ({errors} errors)")
else:
    print("\n❌ Could not auto-create tables. Please run the SQL manually:")
    print("   1. Go to https://supabase.com/dashboard/project/lcxejkssbrfcybqklaiw/sql/new")
    print("   2. Paste the contents of backend/scripts/schema.sql")
    print("   3. Click 'Run'")
