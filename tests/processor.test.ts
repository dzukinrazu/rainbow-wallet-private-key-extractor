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
