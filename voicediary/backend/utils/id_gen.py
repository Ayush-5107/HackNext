"""
Collision-safe unique user ID generator for Supabase.
"""

import random
import string


async def generate_user_id(sb) -> str:
    """Generate a unique 6-char alphanumeric ID checking Supabase for collisions."""
    chars = string.ascii_uppercase + string.digits
    for _ in range(20):
        uid = "".join(random.choices(chars, k=6))
        existing = sb.table("users").select("user_id").eq("user_id", uid).execute()
        if not existing.data:
            return uid
    # Extremely unlikely fallback
    return "".join(random.choices(chars, k=8))
