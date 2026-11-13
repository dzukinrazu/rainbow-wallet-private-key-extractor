import test from 'node:test';
import assert from 'node:assert/strict';
import { BackupProcessor } from '../src/core/processor.ts';
import { Bip39Validator } from '../src/core/validator.ts';

const SAMPLE_WORDS = [
  'abandon',
  'ability',
  'able',
  'about',
  'above',
  'absent',
  'absorb',
  'abstract',
  'absurd',
  'abuse',
  'access',
  'accident',
  'zoo',
];

test('Bip39Validator accepts a twelve-word phrase from the wordlist', () => {
  const validator = new Bip39Validator(SAMPLE_WORDS);
  const phrase = SAMPLE_WORDS.slice(0, 12).join(' ');
  const result = validator.validate(phrase);
  assert.equal(result.valid, true);
  assert.equal(result.wordCount, 12);
  assert.equal(validator.isValid(phrase.toUpperCase()), true);
});

test('BackupProcessor scans backups and separates valid entries from invalid ones', () => {
  const validator = new Bip39Validator(SAMPLE_WORDS);
  const processor = new BackupProcessor(validator);
  const phrase = SAMPLE_WORDS.slice(0, 12).join(' ');
  const backup = [
    '# rainbow wallet backup export',
    `primary=${phrase}`,
    'broken=abandon abandon abandon',
    'raw=' + 'a'.repeat(64),
  ].join('\n');

  const report = processor.scanText(backup);
  assert.equal(report.total, 3);
  assert.equal(report.accepted.length, 1);
  assert.equal(report.rejected.length, 2);
  assert.equal(report.accepted[0].label, 'primary');
  assert.equal(report.accepted[0].wordCount, 12);
  assert.equal(report.accepted[0].checksum.length, 64);
  assert.equal(report.rejected[0].label, 'broken');
  assert.equal(report.rejected[1].label, 'raw');
  assert.match(report.rejected[1].reason, /unsupported word count/);
});
