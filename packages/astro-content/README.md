# @t1astro/astro-content

Static fallback reading templates (7 weekdays × my/en/zh) and AI prompt templates.

Use `{name}` placeholder — never send the user's real name to an AI provider.

The fallback files currently reuse the calculator reading strings that already shipped in the app. Expert-written weekday templates were not in the repo, so this package does not invent new reading text. `signOffRequired` stays true until an astrologer supplies reviewed templates.

AI generation is not called from this package. Cached readings live in `cached_readings`; a cache miss with AI unconfigured uses these fallback files.
