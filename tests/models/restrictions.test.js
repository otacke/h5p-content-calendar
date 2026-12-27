import Restrictions from '../../src/scripts/models/restrictions/restrictions.js';
import Restriction from '../../src/scripts/models/restrictions/restriction.js';
import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

let restrictions;
let currentValue;
let currentValue2;
let currentValue3;

const testValues = [
  undefined, null,
  true, false,
  -1, 0, 1, 2, 3,
  '1', 'f', 'o', 'x', 'foo', 'foobar',
  [], {},
  new Date('2023-01-01T00:00:00.000Z'), new Date('2023-01-02T00:00:00.000Z')
];

const getCurrentValue = () => {
  return currentValue;
};

const getCurrentValue2 = () => {
  return currentValue2;
};

const getCurrentValue3 = () => {
  return currentValue3;
};

beforeEach(() => {
  restrictions = new Restrictions();
  currentValue = undefined;
  currentValue2 = undefined;
  currentValue3 = undefined;
});

describe('Main functions', () => {
  test('No restrictions set', () => {
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ALL']);
    assert.strictEqual(restrictions.areMet(), true);
  });

  test('Add and remove restrictions', () => {
    // Should be ignored due to argument not being an object
    restrictions.add();
    assert.strictEqual(Object.keys(restrictions.restrictions).length, 0);

    // Should be ignored due to argument not being an object
    restrictions.add('123');
    assert.strictEqual(Object.keys(restrictions.restrictions).length, 0);

    // Should be added
    restrictions.add(
      { id: 1, targetValue: 1, getCurrentValue: getCurrentValue }
    );
    assert.strictEqual(Object.keys(restrictions.restrictions).length, 1);

    // Should replace existing restriction
    restrictions.add(
      { id: 1, targetValue: 2, getCurrentValue: getCurrentValue }
    );
    assert.strictEqual(Object.keys(restrictions.restrictions).length, 1);
    assert.strictEqual(restrictions.restrictions[1].targetValue, 2);

    // Should add another restriction
    restrictions.add(
      { id: 2, targetValue: 1, getCurrentValue: getCurrentValue }
    );
    assert.strictEqual(Object.keys(restrictions.restrictions).length, 2);

    // Should add another restriction, yet without config yet
    restrictions.add(
      { id: 3 }
    );
    assert.strictEqual(Object.keys(restrictions.restrictions).length, 3);

    // Should be ignored to to missing id
    restrictions.remove();
    assert.strictEqual(Object.keys(restrictions.restrictions).length, 3);

    // Should remove restriction with id 2
    restrictions.remove(2);
    assert.deepStrictEqual(Object.keys(restrictions.restrictions), ['1', '3']);

    // Should remove restriction with id 1
    restrictions.remove(1);
    assert.deepStrictEqual(Object.keys(restrictions.restrictions), ['3']);
  });

  test('Set mode', () => {
    assert.strictEqual(restrictions.mode, 1);

    // Should be ignored due to missing argument
    restrictions.setMode();
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ALL']);

    // Should set the mode to ANY by value
    restrictions.setMode(0);
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ANY']);

    // Should be ignored as -1 is not a legal value
    restrictions.setMode(-1);
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ANY']);

    // Should set the mode to ALL by value
    restrictions.setMode(Restrictions.MODES['ALL']);
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ALL']);

    // Should set the mode to ANY by value
    restrictions.setMode(Restrictions.MODES['ANY']);
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ANY']);

    // Should set the mode to ALL by key
    restrictions.setMode('ALL');
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ALL']);

    // Should set the mode to ANY by key
    restrictions.setMode('ANY');
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ANY']);

    // Should set the mode to ALL by key (ignoring case)
    restrictions.setMode('all');
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ALL']);

    // Should set the mode to ANY by key (ignoring case)
    restrictions.setMode('any');
    assert.strictEqual(restrictions.mode, Restrictions.MODES['ANY']);
  });
});

describe('Test meeting restrictions', () => {
  test('ALL, 1 restriction', () => {
    restrictions.setMode(Restrictions.MODES['ALL']);
    assert.strictEqual(restrictions.areMet(), true);

    const targetValue = 1;
    restrictions.add(
      { id: 1, targetValue: targetValue, getCurrentValue: getCurrentValue }
    );
    assert.strictEqual(restrictions.areMet(), currentValue === targetValue);

    [-1, 0, 1, '1'].forEach((value) => {
      currentValue = value;
      assert.strictEqual(restrictions.areMet(), currentValue === targetValue);
    });
  });

  test('ANY, 1 restriction', () => {
    restrictions.setMode(Restrictions.MODES['ANY']);
    assert.strictEqual(restrictions.areMet(), true);

    const targetValue = 1;
    restrictions.add(
      { id: 1, targetValue: targetValue, getCurrentValue: getCurrentValue }
    );
    assert.strictEqual(restrictions.areMet(), currentValue === targetValue);

    [-1, 0, 1, '1'].forEach((value) => {
      currentValue = value;
      assert.strictEqual(restrictions.areMet(), currentValue === targetValue);
    });
  });

  test('ALL, 2 restrictions with EQUAL', () => {
    restrictions.setMode(Restrictions.MODES['ALL']);
    assert.strictEqual(restrictions.areMet(), true);

    // Introduce restrictions
    const targetValue = 1;
    restrictions.add(
      { id: 1, targetValue: targetValue, getCurrentValue: getCurrentValue }
    );
    assert.strictEqual(restrictions.areMet(), false);

    const targetValue2 = 2;
    restrictions.add(
      { id: 2, targetValue: targetValue2, getCurrentValue: getCurrentValue2 }
    );
    assert.strictEqual(restrictions.areMet(), false);

    // restrictions met if all current values match target values
    [-1, 0, 1, '1'].forEach((value1) => {
      [-1, 0, 1, '2'].forEach((value2) => {
        currentValue = value1;
        currentValue2 = value2;
        assert.strictEqual(restrictions.areMet(), 
          currentValue === targetValue && currentValue2 === targetValue2
        );
      });
    });
  });

  test('ANY, 2 restrictions with EQUAL', () => {
    restrictions.setMode(Restrictions.MODES['ANY']);
    assert.strictEqual(restrictions.areMet(), true);

    // Introduce restrictions
    const targetValue = 1;
    restrictions.add(
      { id: 1, targetValue: targetValue, getCurrentValue: getCurrentValue }
    );
    assert.strictEqual(restrictions.areMet(), false);

    const targetValue2 = 2;
    restrictions.add(
      { id: 2, targetValue: targetValue2, getCurrentValue: getCurrentValue2 }
    );
    assert.strictEqual(restrictions.areMet(), false);

    // restrictions met if any current value matches target value
    testValues.forEach((value1) => {
      testValues.forEach((value2) => {
        currentValue = value1;
        currentValue2 = value2;
        assert.strictEqual(restrictions.areMet(), 
          currentValue === targetValue || currentValue2 === targetValue2
        );
      });
    });
  });

  test('ALL, 3 restrictions mixed', () => {
    restrictions.setMode(Restrictions.MODES['ALL']);

    // Introduce restrictions
    const targetValue = 1;
    restrictions.add(
      { id: 1, targetValue: targetValue, getCurrentValue: getCurrentValue }
    );

    const targetValue2 = new Date('2023-01-01T00:00:00.000Z');
    restrictions.add(
      { id: 2, targetValue: targetValue2, getCurrentValue: getCurrentValue2, mode: Restriction.MODES['LESSOREQUAL'] }
    );

    const targetValue3 = 'foo';
    restrictions.add(
      { id: 3, targetValue: targetValue3, getCurrentValue: getCurrentValue3, mode: Restriction.MODES['SUBSET'] }
    );

    testValues.forEach((value1) => {
      testValues.forEach((value2) => {
        testValues.forEach((value3) => {
          currentValue = value1;
          currentValue2 = value2;
          currentValue3 = value3;

          // Restrictions met if every single restriction is met
          const expected =
            (value1 === targetValue) &&
            (value2 <= targetValue2) &&
            ((typeof targetValue3 === 'string') ?
              targetValue3.includes(value3) :
              false
            );

          assert.strictEqual(restrictions.areMet(), expected);
        });
      });
    });
  });

  test('ANY, 3 restrictions mixed', () => {
    restrictions.setMode(Restrictions.MODES['ANY']);

    // Introduce restrictions
    const targetValue = 1;
    restrictions.add(
      { id: 1, targetValue: targetValue, getCurrentValue: getCurrentValue }
    );

    const targetValue2 = new Date('2023-01-01T00:00:00.000Z');
    restrictions.add(
      { id: 2, targetValue: targetValue2, getCurrentValue: getCurrentValue2, mode: Restriction.MODES['LESSOREQUAL'] }
    );

    const targetValue3 = 'foo';
    restrictions.add(
      { id: 3, targetValue: targetValue3, getCurrentValue: getCurrentValue3, mode: Restriction.MODES['SUBSET'] }
    );

    testValues.forEach((value1) => {
      testValues.forEach((value2) => {
        testValues.forEach((value3) => {
          currentValue = value1;
          currentValue2 = value2;
          currentValue3 = value3;

          // Restrictions met if any single restriction is met
          const expected =
            (value1 === targetValue) ||
            (value2 <= targetValue2) ||
            ((typeof targetValue3 === 'string') ?
              targetValue3.includes(value3) :
              false
            );

          assert.strictEqual(restrictions.areMet(), expected);
        });
      });
    });
  });
});
