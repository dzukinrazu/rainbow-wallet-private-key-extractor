import { Bip39Validator } from './validator.ts';
import type { BackupEntry, ValidationResult } from './validator.ts';

export interface Finding {
  label: string;
  wordCount: number;
  checksum: string;
  rawHex: boolean;
}

export interface RejectedEntry {
  label: string;
  wordCount: number;
  reason: string;
}

