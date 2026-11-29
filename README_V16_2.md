# LinguaOS V16.2 (A1/A2 editorial pass)

## Installation and preview

Extract the ZIP, then run from the extracted project root:

```bash
python -m http.server 8080
```

Open `http://127.0.0.1:8080` (or the address exposed by the server). The frontend uses vanilla HTML/CSS/ES Modules. Some functionality such as user login / server sync requires the project's existing Supabase configuration; no credentials are embedded in this release.

### Termux

```bash
pkg install python unzip -y
unzip LinguaOS_V16_2_PRONUNCIATION_EDITORIAL.zip
cd LinguaOS_V16_2_PRONUNCIATION_EDITORIAL
python -m http.server 8080
```

For testing in Termux with Python available:

```bash
python tests/v16-2-integrity.py
python tools/audit_v16_2.py
```

The full test requires Node for JavaScript syntax checks. `LINGUA_V161_BASE_ZIP=/path/to/LinguaOS_V16_1_LINGUISTIC_AUDIT.zip` additionally enables the V16.1 source comparison.

## Scope

This version is **not an exhaustive German A1–C2 review**. There are still 1,315 A1/A2 generic-example flags and unverified transcriptions. Native-speaker proofing and official CEFR verification are pending. See `CHANGELOG_V16_2.md` for detailed counts and `TEST_REPORT_V16_2.md` for test results.
