import Restriction from '../../src/scripts/models/restrictions/restriction.js';
import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

let restriction;
let currentValue;

const testValues = [
  undefined, null,
  true, false,
  -1, 0, 1, 2, 3,
  '1', 'f', 'o', 'x', 'foo', 'foobar',
  [], {},
  new Date('2023-01-01T00:00:00.000Z'), new Date('2023-01-02T00:00:00.000Z')
];

const testModes = [
  'NOTEQUAL', 'EQUAL', 'LESSOREQUAL', 'GREATEROREQUAL',
  'LESS', 'GREATER', 'SUPSET', 'SUBSET'
];

beforeEach(() => {
  restriction = new Restriction({}, {
    getCurrentValue: () => {
      return currentValue;
    }
  });
});

describe('Main functions', () => {
  test('Nothing set', () => {
    assert.strictEqual(restriction.targetValue, undefined);
    assert.strictEqual(restriction.mode, Restriction.MODES['EQUAL']);
    assert.strictEqual(restriction.isMet(), true);
  });

  /* setTargetValue() should always set the value */
  test('SetTargetValue', () => {
    testValues.forEach((value) => {
      restriction.setTargetValue(value);
      assert.strictEqual(restriction.targetValue, value);
    });
  });

  /* setModes() should only accept and set modes defined in Restriction.MODES */
  test('SetMode (valid keys)', () => {
    Object.keys(Restriction.MODES).forEach((value) => {
      restriction.setMode(value);
      assert.strictEqual(restriction.mode, Restriction.MODES[value]);
    });

    // Should accept any letter case
    Object.keys(Restriction.MODES).forEach((value) => {
      restriction.setMode(value.toLowerCase());
      assert.strictEqual(restriction.mode, Restriction.MODES[value]);
    });
  });

  /* setModes() should only accept and set modes defined in Restriction.MODES */
  test('SetMode (valid values)', () => {
    Object.values(Restriction.MODES).forEach((value) => {
      restriction.setMode(value);
      assert.strictEqual(restriction.mode, value);
    });
  });

  /* setModes() should ignore modes not defined in Restriction.MODES */
  test('SetMode (invalid keys/values)', () => {
    const originalMode = restriction.mode;

    testValues
      .filter((value) => {
        if (typeof value === 'string') {
          return !Object.keys(Restriction.MODES).includes(value.toUpperCase());
        }

        if (typeof value === 'number') {
          return !Object.values(Restriction.MODES).includes(value);
        }

        return true;
      })
      .forEach((value) => {
        restriction.setMode(value);

        assert.strictEqual(restriction.mode, originalMode);
      });
  });

  /*
   * Flood with all combinations of value and target value types for all
   * comparision modes
   */
  describe('Comparisons', () => {
    testValues.forEach((targetValue) => {
      testModes.forEach((testMode) => {
        testValues.forEach((testValue) => {
          test(`"${testValue}" ${testMode} "${targetValue}"`, () => {
            restriction.setTargetValue(targetValue);
            restriction.setMode(testMode);

            currentValue = testValue;

            let expected;

            if (targetValue === undefined) {
              expected = true;
            }
            else {
              switch (testMode) {
                case 'NOTEQUAL':
                  expected = testValue !== targetValue;
                  break;

                case 'EQUAL':
                  expected = testValue === targetValue;
                  break;

                case 'LESSOREQUAL':
                  expected = testValue <= targetValue;
                  break;

                case 'GREATEROREQUAL':
                  expected = testValue >= targetValue;
                  break;

                case 'LESS':
                  expected = testValue < targetValue;
                  break;

                case 'GREATER':
                  expected = testValue > targetValue;
                  break;

                case 'SUPSET':
                  expected = (typeof testValue === 'string') ?
                    testValue.includes(targetValue) :
                    false;
                  break;

                case 'SUBSET':
                  expected = (typeof targetValue === 'string') ?
                    targetValue.includes(testValue) :
                    false;
                  break;

                default:
                  expected = false;
                  break;
              }
            }

            assert.strictEqual(restriction.isMet(), expected);
          });
        });
      });
    });
  });
});
