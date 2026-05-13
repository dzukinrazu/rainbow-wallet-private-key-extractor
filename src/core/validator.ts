import { createHash } from 'node:crypto';

export interface ValidationResult {
  valid: boolean;
  wordCount: number;
  reason: string;
