import fs from "fs";
import path from "path";
import {
  initializeApp,
  cert,
  getApps,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function loadServiceAccount(): ServiceAccount {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON) as ServiceAccount;
  }

  const serviceAccountPath = path.resolve(
    process.cwd(),
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "./serviceAccountKey.json",
  );

  return JSON.parse(
    fs.readFileSync(serviceAccountPath, "utf-8"),
  ) as ServiceAccount;
}

const app =
  getApps().length === 0
    ? initializeApp({
        credential: cert(loadServiceAccount()),
      })
    : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
