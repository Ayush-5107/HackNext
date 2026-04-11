---
name: add-component
description: "Add a new React component to VoiceDiary frontend following project patterns"
---

# Add Component Skill

When adding a new component to the VoiceDiary frontend:

## Steps

1. **Use `'use client'` directive** if using hooks, state, or browser APIs:
   ```tsx
   "use client";
   ```
2. **Import types from `types/index.ts`**:
   ```tsx
   import type { User, Session, Badge } from "@/types";
   ```
3. **Import api from `lib/api.ts`** for all HTTP calls:
   ```tsx
   import api from "@/lib/api";
   ```
4. **Use Framer Motion** for animations:
   ```tsx
   import { motion, AnimatePresence } from "framer-motion";
   ```
5. **Wrap data-fetching in try/catch** with loading + error states:
   ```tsx
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState("");
   
   useEffect(() => {
     const fetch = async () => {
       try {
         const res = await api.get("/endpoint");
         setData(res.data);
       } catch {
         setError("Failed to load data");
       }
       setLoading(false);
     };
     fetch();
   }, []);
   ```
6. **Use Tailwind classes only** — no inline styles except for dynamic values (colors, widths)
7. **Use CSS variables for theme colors**: `var(--foreground)`, `var(--card)`, `var(--border)`, `var(--muted)`, `var(--hover)`
8. **Use `glass-card` class** for card containers: `className="glass-card p-6"`
9. **All Recharts charts** must be wrapped in `<ResponsiveContainer width="100%" height={300}>`
10. **Use lucide-react** for icons
11. **No `any` types** — define proper interfaces
12. **Mobile-first**: ensure components work on 375px viewport
