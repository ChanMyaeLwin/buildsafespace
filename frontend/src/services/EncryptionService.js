import CryptoJS from 'crypto-js';
import { db } from '../db';
import { create } from 'zustand';

// Store for managing Session Passcode (in memory only)
export const usePasscodeStore = create((set) => ({
  passcode: null,
  isUnlocked: false,
  setPasscode: (code) => set({ passcode: code, isUnlocked: true }),
  lock: () => set({ passcode: null, isUnlocked: false }),
}));

export const EncryptionService = {
  // Hash passcode for verification (SHA256)
  hashPasscode: (passcode) => {
    return CryptoJS.SHA256(passcode).toString();
  },

  // Setup new passcode
  setupPasscode: async (passcode) => {
    const hash = EncryptionService.hashPasscode(passcode);
    await db.settings.put({ key: 'passcode_hash', value: hash });
  },

  // Verify passcode against stored hash
  verifyPasscode: async (passcode) => {
    const stored = await db.settings.get('passcode_hash');
    if (!stored) return false; // No passcode set
    return stored.value === EncryptionService.hashPasscode(passcode);
  },

  // Check if passcode is setup
  hasPasscode: async () => {
    const stored = await db.settings.get('passcode_hash');
    return !!stored;
  },

  // Encrypt content (Client -> Server)
  encrypt: (text, passcode) => {
    if (!passcode) throw new Error("Passcode required for encryption");
    return CryptoJS.AES.encrypt(text, passcode).toString();
  },

  // Decrypt content (Server -> Client)
  decrypt: (ciphertext, passcode) => {
    if (!passcode) throw new Error("Passcode required for decryption");
    try {
      const bytes = CryptoJS.AES.decrypt(ciphertext, passcode);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      console.error("Decryption failed", e);
      return null; // Wrong passcode or corrupted data
    }
  }
};
