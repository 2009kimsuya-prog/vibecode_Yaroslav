import test from 'node:test';
import assert from 'node:assert/strict';

import { getRecommendation } from '../src/taste-match.js';

test('taste match recommends a spicy dish for bold hunger', () => {
  assert.equal(
    getRecommendation({ mood: 'bold', hunger: 'huge', taste: 'spicy' }),
    6,
  );
});

test('taste match recommends a light drink for a fresh mood', () => {
  assert.equal(
    getRecommendation({ mood: 'fresh', hunger: 'light', taste: 'sweet' }),
    8,
  );
});

test('taste match falls back to the signature burger', () => {
  assert.equal(
    getRecommendation({ mood: 'comfort', hunger: 'normal', taste: 'classic' }),
    1,
  );
});
