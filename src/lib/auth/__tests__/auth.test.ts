import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../password.ts";
import { signSessionToken, verifySessionToken } from "../token.ts";

describe("password hashing & session token", () => {
  it("memverifikasi password admin123 dengan benar dan menolak password salah", () => {
    const hash = hashPassword("admin123");
    assert.equal(verifyPassword("admin123", hash), true);
    assert.equal(verifyPassword("salah123", hash), false);
  });

  it("menandatangani dan memverifikasi token sesi HMAC WebCrypto", async () => {
    const token = await signSessionToken({
      userId: "u-ryan",
      username: "ryan",
      role: "backend_dev",
    });

    const verified = await verifySessionToken(token);
    assert.ok(verified);
    assert.equal(verified.userId, "u-ryan");
    assert.equal(verified.username, "ryan");
    assert.equal(verified.role, "backend_dev");

    const tampered = `${token}x`;
    assert.equal(await verifySessionToken(tampered), null);
  });
});
