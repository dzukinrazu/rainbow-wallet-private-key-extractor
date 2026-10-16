import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BackupProcessor } from '../core/processor.ts';
import { Bip39Validator } from '../core/validator.ts';

const USAGE = [
  'Usage: rainbow-wallet <backup-file> --wordlist <wordlist-file> [--json]',
  '',
  'Scans a wallet backup file for valid BIP39 recovery phrases and raw key material.',
].join('\n');

function loadWordlist(path: string): string[] {
  const text = readFileSync(path, 'utf8');
  return text
    .split(/\r?\n/)
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line.length > 0);
}

function run(argv: string[]): number {
  const positional: string[] = [];
  let wordlistPath = '';
  let asJson = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--wordlist') {
      wordlistPath = argv[i + 1] ?? '';
      i += 1;
    } else if (arg === '--json') {
      asJson = true;
    } else if (arg === '--help' || arg === '-h') {
      process.stdout.write(`${USAGE}\n`);
      return 0;
    } else if (arg.startsWith('--')) {
      process.stderr.write(`unknown option: ${arg}\n`);
      return 2;
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 1 || wordlistPath.length === 0) {
    process.stderr.write(`${USAGE}\n`);
    return 2;
  }

  const backupPath = resolve(process.cwd(), positional[0]);
  const wordlistFile = resolve(process.cwd(), wordlistPath);
  const words = loadWordlist(wordlistFile);
  const validator = new Bip39Validator(words);
  const processor = new BackupProcessor(validator);
  const report = processor.scanText(readFileSync(backupPath, 'utf8'));

  if (asJson) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(`${BackupProcessor.formatReport(report)}\n`);
  }
  return report.accepted.length > 0 ? 0 : 1;
}

process.exitCode = run(process.argv.slice(2));
