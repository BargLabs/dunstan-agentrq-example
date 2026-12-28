import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kib } from './size.mjs';

test('one', () => assert.equal(kib(1024), '1 KiB'));
test('rounds', () => assert.equal(kib(1500), '1 KiB'));

test('nothing', () => assert.equal(kib(0), '0 KiB'));
