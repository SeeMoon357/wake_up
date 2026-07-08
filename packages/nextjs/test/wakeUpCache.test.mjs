import test from "node:test";
import assert from "node:assert/strict";

import { buildWakeUpCacheKey } from "../src/utils/wakeUpCache.js";

test("buildWakeUpCacheKey scopes cached challenge state by chain, contract, and wallet", () => {
  const base = buildWakeUpCacheKey({
    chainId: 968,
    contractAddress: "0xE5181de9751b82C86ce1f5D5bd2F7B183e8cBd37",
    address: "0x4111111111111111111111111111111111115dd6",
  });

  assert.equal(
    base,
    "wakeup_user_968_0xe5181de9751b82c86ce1f5d5bd2f7b183e8cbd37_0x4111111111111111111111111111111111115dd6",
  );
  assert.notEqual(
    base,
    buildWakeUpCacheKey({
      chainId: 11155111,
      contractAddress: "0xE5181de9751b82C86ce1f5D5bd2F7B183e8cBd37",
      address: "0x4111111111111111111111111111111111115dd6",
    }),
  );
});
