import { createHash } from 'node:crypto';

export interface ValidationResult {
  valid: boolean;
  wordCount: number;
  reason: string;
}

export interface BackupEntry {
  label: string;
  phrase: string;
}

const ALLOWED_WORD_COUNTS = new Set<number>([12, 15, 18, 21, 24]);

export class Bip39Validator {
  private readonly wordlist: Set<string>;
  private readonly wordCounts: Set<number>;

  constructor(wordlist: Iterable<string>, wordCounts: Iterable<number> = ALLOWED_WORD_COUNTS) {
    this.wordlist = new Set<string>();
    for (const word of wordlist) {
      const normalized = word.trim().toLowerCase();
      if (normalized.length > 0) {
        this.wordlist.add(normalized);
      }
    }
    this.wordCounts = new Set<number>(wordCounts);
  }

  static normalize(phrase: string): string[] {
    return phrase
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((part) => part.length > 0);
  }

  validate(phrase: string): ValidationResult {
    const words = Bip39Validator.normalize(phrase);
    if (words.length === 0) {
      return { valid: false, wordCount: 0, reason: 'empty phrase' };
    }
    if (!this.wordCounts.has(words.length)) {
      return { valid: false, wordCount: words.length, reason: `unsupported word count: ${words.length}` };
    }
    if (this.wordlist.size === 0) {
      return { valid: false, wordCount: words.length, reason: 'wordlist is empty' };
    }
    const unknown = words.filter((word) => !this.wordlist.has(word));
    if (unknown.length > 0) {
      return { valid: false, wordCount: words.length, reason: `unknown words: ${unknown.join(', ')}` };
    }
    return { valid: true, wordCount: words.length, reason: 'ok' };
  }

  isValid(phrase: string): boolean {
    return this.validate(phrase).valid;
  }

  static checksumHex(phrase: string): string {
    const words = Bip39Validator.normalize(phrase);
    return createHash('sha256').update(words.join(' ')).digest('hex');
  }

  static looksLikeRawHex(value: string): boolean {
    const trimmed = value.trim();
    if (!/^[0-9a-fA-F]+$/.test(trimmed)) {
      return false;
    }
    return trimmed.length === 64 || trimmed.length === 66;
  }
}
