import { describe, expect, it } from 'vitest';
import { automationRate } from './index.js';
describe('automationRate', () => it('calculates bounded rate', () => expect(automationRate(10, 7)).toBe(70)));
