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
      index += 1;
      const separator = line.indexOf('=');
      if (separator > 0) {
        const label = line.slice(0, separator).trim();
        const value = line.slice(separator + 1).trim();
        if (label.length > 0 && value.length > 0) {
          entries.push({ label, phrase: value });
          continue;
        }
      }
      if (line.length > 0) {
        entries.push({ label: `entry-${index}`, phrase: line });
      } else {
        skippedLines += 1;
      }
    }
    return { entries, skippedLines };
  }

  scan(entries: Iterable<BackupEntry>): ScanReport {
    const accepted: Finding[] = [];
    const rejected: RejectedEntry[] = [];
    let total = 0;
    for (const entry of entries) {
      total += 1;
      const result: ValidationResult = this.validator.validate(entry.phrase);
      if (result.valid) {
        accepted.push({
          label: entry.label,
          wordCount: result.wordCount,
          checksum: Bip39Validator.checksumHex(entry.phrase),
          rawHex: Bip39Validator.looksLikeRawHex(entry.phrase),
        });
      } else {
        rejected.push({ label: entry.label, wordCount: result.wordCount, reason: result.reason });
      }
    }
    return { total, accepted, rejected };
  }

  scanText(text: string): ScanReport {
    const parsed = BackupProcessor.parseBackup(text);
    return this.scan(parsed.entries);
  }

  static formatReport(report: ScanReport): string {
    const lines: string[] = [];
    lines.push(`scanned: ${report.total}`);
    lines.push(`accepted: ${report.accepted.length}`);
    lines.push(`rejected: ${report.rejected.length}`);
    for (const finding of report.accepted) {
      const kind = finding.rawHex ? 'raw-hex' : 'mnemonic';
      lines.push(`ok\t${finding.label}\t${finding.wordCount}\t${kind}\t${finding.checksum.slice(0, 16)}`);
    }
    for (const entry of report.rejected) {
      lines.push(`fail\t${entry.label}\t${entry.wordCount}\t${entry.reason}`);
    }
    return lines.join('\n');
  }
}
