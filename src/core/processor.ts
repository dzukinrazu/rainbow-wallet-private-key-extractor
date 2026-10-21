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

export interface ScanReport {
  total: number;
  accepted: Finding[];
  rejected: RejectedEntry[];
}

export interface ParsedBackup {
  entries: BackupEntry[];
  skippedLines: number;
}

export class BackupProcessor {
  private readonly validator: Bip39Validator;

  constructor(validator: Bip39Validator) {
    this.validator = validator;
  }

  static parseBackup(text: string): ParsedBackup {
    const entries: BackupEntry[] = [];
    let skippedLines = 0;
    let index = 0;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (line.length === 0 || line.startsWith('#')) {
        continue;
      }
