# Security Summary

**Reviewed Files**: 10
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Pre-Checked Privacy Consent | `src/pages/ContactsPage.tsx`, `src/pages/IndividualSolutionsPage.tsx` | 35, 37 | Privacy consent checkboxes started checked by default (`useState(true)`), and servers did not enforce consent verification. | Medium | Fixed | Changed default state to `useState(false)` on both forms and enforced `consent === true` validation on both client and backend handlers (`server.ts:140`, `public/api/inquiries.php:130`). |
| Unthrottled & Unbounded Express API | `server.ts` | 86–175 | `/api/inquiries` accepted arbitrary request rates, lacked a body size cap tight enough for text inquiries, lacked origin checks, and allowed unbounded array growth. | High | Fixed | Set JSON body limit to `16kb`, added same-origin `Origin` verification, IP rate limiting (5 requests per 10 minutes), hidden honeypot bot filtering, input length & character checks, and a 500-record in-memory cap. |
| Unbounded PHP Endpoint & Log Growth | `public/api/inquiries.php` | 19–198 | Beget PHP handler lacked `Origin` host verification, input byte limits, rate limiting, consent verification, and `.ht_inquiries.jsonl` rotation. | High | Fixed | Added host-matched `Origin` validation, `16384`-byte payload limit, `flock`-synchronized IP rate limiting (`.ht_ratelimit.json`), bot honeypot, strict UTF-8 length bounds, control-character stripping, and 1,000-record log rotation. |
| Missing HTTP Security Headers | `server.ts`, `public/.htaccess` | 70–84, 59–68 | Express exposed `X-Powered-By` and omitted `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`; Apache `.htaccess` lacked `Permissions-Policy` and CSP. | Medium | Fixed | Disabled `x-powered-by`, added hardening headers in Express (`Content-Security-Policy` in production) and Apache `.htaccess` (including `frame-ancestors 'self'`). |
| Missing Form Input Bounds | `src/pages/ContactsPage.tsx`, `src/pages/IndividualSolutionsPage.tsx` | 310–376, 301–412 | Form inputs lacked `maxLength`, `autoComplete`, and an anti-bot honeypot field. | Low | Fixed | Added `maxLength`, standard `autoComplete` attributes, and a hidden `website` honeypot field synchronized with backend validation. |
| Exposed Internal Route & Build Bloat | `src/components/layout/Footer.tsx`, `public/` | 110–126 | Footer exposed a link to the internal `/color-concepts` test page, and `public/` shipped unused screenshots and test assets (17.8 MB archive). | Low | Fixed | Removed the public footer link to `/color-concepts` (route remains disallowed in `robots.txt`) and deleted unused screenshots and unreferenced image files, reducing `emetum-beget.zip` to 1.66 MB. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Hidden Data Files on Shared Hosting | `public/.htaccess` | `<FilesMatch "^\.ht">` denies HTTP access to `.htaccess`, `.ht_inquiries.jsonl`, and `.ht_ratelimit.json`. |
| Email Subject & Header Safety | `public/api/inquiries.php` | Strips control characters (`\r`, `\n`, null bytes) from user fields, uses a server-derived `From:` address, and Base64-encodes the UTF-8 email subject. |
| Safe UI Rendering & Dependencies | `src/`, `bun.lock` | React JSX escapes dynamic values safely without raw HTML injection; `bun audit --audit-level=moderate` verified 268 dependencies with 0 known vulnerabilities. |

---

## PoC Verification

### Unchecked Consent & Oversized Payload Bypass Attempt

#### Summary
| Field | Value |
|---|---|
| Issue Type | Server-Side Validation & Payload Bounds |
| Impact | Medium |
| Affected File | `server.ts:86-158`, `public/api/inquiries.php:30-152` |
| Test Scenario | Direct `POST /api/inquiries` JSON payload with `consent: false` or a >16 KB `message` string bypassing frontend React validation. |

#### How It Was Fixed
Both backend handlers enforce strict JSON parsing limits (16 KB), explicit `consent === true` checks, and bounded field lengths independent of browser validation.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload >16 KB arrives at `/api/inquiries` | Express `express.json({ limit: '16kb' })` (`server.ts:86`) and PHP `CONTENT_LENGTH` / `php://input` checks (`public/api/inquiries.php:30-42`) trigger first. |
| 2 | Error middleware / length guard executes | Returns HTTP `413` before processing or storing the inquiry (`server.ts:93-96`, `public/api/inquiries.php:32-41`). |
| 3 | Valid-size payload with `consent: false` continues | Reaches explicit consent check at `server.ts:140-143` and `public/api/inquiries.php:130-134` -> returns HTTP `400`. |

#### Conclusion
**Fix Verified** - Neither oversized request bodies nor unconsented submissions can bypass server-side checks.

---

### Cross-Origin Request & Automated Inquiry Flood

#### Summary
| Field | Value |
|---|---|
| Issue Type | Request Throttling & Origin Enforcement |
| Impact | High |
| Affected File | `server.ts:32-63, 105-128`, `public/api/inquiries.php:19-28, 53-114` |
| Test Scenario | Cross-site `POST` with `Origin: https://evil.example`, or >5 rapid submissions within 10 minutes from the same IP, or automated submission filling hidden field `website: "https://spam.example"`. |

#### How It Was Fixed
Added same-origin `Origin` host matching, a hidden honeypot field check, and a sliding-window IP rate limiter (5 submissions per 10 minutes) backed by atomic file locking on PHP.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request with foreign `Origin` arrives | `isSameOriginRequest(req)` (`server.ts:32-42`) and PHP host comparison (`public/api/inquiries.php:19-28`) reject with HTTP `403`. |
| 2 | Same-origin bot fills `website` field | Honeypot check (`server.ts:113-120`, `public/api/inquiries.php:53-61`) immediately returns HTTP `201` without writing records or sending mail. |
| 3 | 6th real submission from same IP in <10 min | `isRateLimited(clientIp)` (`server.ts:44-63, 122-128`) and `.ht_ratelimit.json` lock check (`public/api/inquiries.php:64-114`) block with HTTP `429`. |

#### Conclusion
**Fix Verified** - Cross-origin requests, honeypot bots, and rapid IP floods are blocked before data persistence or email dispatch.

---

### Control-Character & Arbitrary Product ID Injection

#### Summary
| Field | Value |
|---|---|
| Issue Type | Input Sanitization & Format Enforcement |
| Impact | Medium |
| Affected File | `server.ts:28-30, 130-136`, `public/api/inquiries.php:116-128, 201-222` |
| Test Scenario | `POST /api/inquiries` containing `subject: "Test\r\nBcc: victim@example.com"` and `productId: "../../etc/passwd"`. |

#### How It Was Fixed
Control characters (`\r`, `\n`, `\0`, ASCII control codes) are stripped from single-line fields, email subjects are Base64-encoded (`=?UTF-8?B?...`), sender address is pinned to the server host, and `productId` must match `/^[a-z0-9-]{1,64}$/`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malicious `subject` and `productId` enter handler | `stripControlChars` (`server.ts:28-30`) / `$stripLine` (`public/api/inquiries.php:116-118`) replace `\r\n` with spaces. |
| 2 | `productId` reaches regex validation | `/^[a-z0-9-]{1,64}$/` fails on `../../etc/passwd`; value is discarded (`undefined` / `''`). |
| 3 | PHP prepares notification email | Subject is wrapped in `base64_encode` (`public/api/inquiries.php:205`) and `From:` uses sanitized server host (`201-203`), preventing header injection. |

#### Conclusion
**Fix Verified** - Line-break header injection and malformed product identifiers are sanitized before logging or sending notifications.
