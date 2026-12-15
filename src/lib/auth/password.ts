import "server-only";
import bcrypt from "bcryptjs";

const COST = 12; // ~250ms per hash: slow enough to hurt brute force, fast enough for login.

export const hashPassword = (plain: string) => bcrypt.hash(plain, COST);
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

// Compared against when the email doesn't exist, so "unknown email" and
// "wrong password" take the same time (prevents account enumeration by timing).
export const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", COST);
