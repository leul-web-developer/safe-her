# SAFEHER localized content contract

The frontend supports `en`, `am`, `om`, `ti`, `so`, and `aa`. Static interface strings live in `frontend/src/i18n/locales/` and use English as a non-empty fallback. Public, reviewed content returned by REST APIs may use a language-keyed object:

```json
{
  "title": {
    "en": "Scholarship opportunity",
    "am": "የትምህርት ዕድል"
  },
  "description": {
    "en": "Reviewed public opportunity description."
  },
  "contentLanguage": "en"
}
```

An API/database implementation can store localized public fields in a translation table keyed by content type, record ID, locale, and field, or as locale-keyed JSON where database constraints and editorial review can be enforced. Store the source language and reviewed/published status with the translation. Return the best reviewed locale and a non-empty fallback; the frontend helper in `frontend/src/api/localizedContent.ts` applies the same preference order.

Do not automatically translate user-authored messages, incident reports, confidential case notes, or identifying case data. Such data must remain in its authored language unless the user explicitly authorizes a translation and an approved privacy-preserving workflow is implemented. Legal, emergency, and protection guidance must be published only after qualified human review. The current backend does not yet expose localized content fields or a translation review workflow.
