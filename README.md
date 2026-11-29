# LinguaOS V14.5 — Android diagnostics, Supabase check, lexical QA

**Current release:** V14.5. See [README_V14_5.md](README_V14_5.md) for Android/Termux installation, the real-device diagnostics workflow, backend restrictions and known limitations.

The web app is vanilla HTML/CSS/JavaScript. **No React or other frontend framework** is required. Existing visual layout, header, banner and sidebar are retained.

The installed backend is Supabase **linguamaster**. Local user data changes are queued in IndexedDB before synchronization.

For offline QA and simulated integration regression, run:

```bash
node tests/verify-v14-5.mjs
node tests/sync-v14-4.mjs
python tools/audit_lexicon.py
```

The diagnostic UI is under **პარამეტრები → მოწყობილობისა და სინქრონიზაციის დიაგნოსტიკა**.

# LinguaOS V14.4

See **README_V14_4.md** for installation, Supabase details, conflict resolution, and verified limitations. The older V14.3 documentation is retained for release history.

## V14.9

იხილე `README_V14_9.md` — 467 გაკვეთილი, B1 გრამატიკა და პერსონალიზებული გამეორება.
