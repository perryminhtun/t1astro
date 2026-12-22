# astro-rules changelog

## lucky.v1

- Loaded the user-supplied rule table v1 weekday / color hex / number pairs from the product plan.
- `signOffRequired` stays true. Status remains draft pending astrologer sign-off.
- Lucky number selection method is `age_parity` (even age → first number, odd age → second).
- Phase 1 uses 7 weekdays. Wednesday stays the default Wednesday rule. Rahu is not enabled.

## age.v1

- Western completed years in `Asia/Yangon`.
- Feb 29 birthdays use Mar 1 in non-leap years.

## lucky.v1 (stub)

- Placeholder only. Real weekday / lucky color / lucky number tables require owner + astrologer sign-off.
- Do not invent business or rule numbers in this package.
