import assert from "node:assert/strict";
import { test } from "node:test";

import { astrologerStrings } from "./astrologerStrings.ts";

const COPY =
  "အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ ပြီးစီးသော ဟောပြောမှုများကို တနင်္လာနေ့တိုင်း ၁၀% ကော်မရှင်ဖြတ်၍ စုပေါင်း လွှဲပေးပါမည်။";

test("astrologer dashboard uses the exact weekly payout copy", () => {
  assert.equal(astrologerStrings.my.weeklyPayoutCopy, COPY);
  assert.equal(astrologerStrings.en.weeklyPayoutCopy, COPY);
  assert.equal(astrologerStrings.zh.weeklyPayoutCopy, COPY);
});
