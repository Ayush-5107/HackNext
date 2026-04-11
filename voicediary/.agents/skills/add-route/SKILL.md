---
name: add-route
description: "Add a new FastAPI route to an existing router file following VoiceDiary patterns"
---

# Add Route Skill

When adding a new route to the VoiceDiary backend:

## Steps

1. **Check existing routes** in the same file for naming/response patterns
2. **Use `get_current_user()` dependency** for protected routes:
   ```python
   from routes.auth import get_current_user
   
   @router.get("/endpoint")
   async def my_endpoint(user: dict = Depends(get_current_user)):
       ...
   ```
3. **Use `asyncio.to_thread()`** for any CPU-heavy service calls (librosa, scipy, sklearn):
   ```python
   result = await asyncio.to_thread(heavy_function, arg1, arg2)
   ```
4. **Always return Pydantic response models**, never raw dicts:
   ```python
   from models.schemas import MyResponse
   
   @router.get("/endpoint", response_model=MyResponse)
   async def my_endpoint():
       return MyResponse(field1=value1, field2=value2)
   ```
5. **Add the route to `main.py`** router mounts if it's a new prefix:
   ```python
   from routes.new_module import router as new_router
   app.include_router(new_router, prefix="/new-prefix", tags=["NewTag"])
   ```
6. **n8n webhook calls** must be fire-and-forget with short timeouts:
   ```python
   try:
       async with httpx.AsyncClient(timeout=5.0) as client:
           await client.post(f"{N8N_WEBHOOK_BASE}/webhook-name", json=data)
   except Exception as exc:
       logger.warning("n8n webhook failed: %s", exc)
   ```
7. **LLM fallbacks** — every LLM call must have a hardcoded fallback string
8. **Every route file exports a single `APIRouter` instance** — no inline `app.get()` calls
