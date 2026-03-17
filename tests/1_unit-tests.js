const chai   = require('chai');
const assert = chai.assert;
const Solver = require('../controllers/sudoku-solver.js');

const { puzzlesAndSolutions } = require('../controllers/puzzle-strings.js');

suite('Unit Tests', () => {

  let solver = new Solver();
  const validPuzzle = puzzlesAndSolutions[0][0];

  test('1. Valid puzzle string of 81 characters', () => {
    assert.deepEqual(solver.validate(validPuzzle), { valid: true });
  });

  test('2. Puzzle string with invalid characters', () => {
    const bad = validPuzzle.replace('.', 'X');
    assert.equal(solver.validate(bad).error, 'Invalid characters in puzzle');
  });

  test('3. Puzzle string not 81 characters', () => {
    assert.equal(solver.validate('1.2.3').error, 'Expected puzzle to be 81 characters long');
  });

  test('4. Valid row placement', () => {
    assert.isTrue(solver.checkRowPlacement(validPuzzle, 0, 1, '3'));
  });

  test('5. Invalid row placement', () => {
    assert.isFalse(solver.checkRowPlacement(validPuzzle, 0, 1, '1'));
  });

  test('6. Valid column placement', () => {
  // Colonne 1 (index 1), chercher une valeur absente de cette colonne
  const col1Values = [];
  for (let r = 0; r < 9; r++) {
    col1Values.push(validPuzzle[r * 9 + 1]);
  }
  // Trouver une valeur 1-9 absente de la colonne
  const validVal = ['1','2','3','4','5','6','7','8','9']
    .find(v => !col1Values.includes(v));
  assert.isTrue(solver.checkColPlacement(validPuzzle, 1, 1, validVal));
});

test('7. Invalid column placement', () => {
  // Trouver une valeur déjà présente dans la colonne 1
  const col1Values = [];
  for (let r = 0; r < 9; r++) {
    const v = validPuzzle[r * 9 + 1];
    if (v !== '.') col1Values.push(v);
  }
  assert.isFalse(solver.checkColPlacement(validPuzzle, 1, 1, col1Values[0]));
});

test('8. Valid region placement', () => {
  // Région top-left (row 0-2, col 0-2), chercher valeur absente
  const regionVals = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      regionVals.push(validPuzzle[r * 9 + c]);
  const validVal = ['1','2','3','4','5','6','7','8','9']
    .find(v => !regionVals.includes(v));
  assert.isTrue(solver.checkRegionPlacement(validPuzzle, 0, 1, validVal));
});

test('9. Invalid region placement', () => {
  const regionVals = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const v = validPuzzle[r * 9 + c];
      if (v !== '.') regionVals.push(v);
    }
  assert.isFalse(solver.checkRegionPlacement(validPuzzle, 0, 1, regionVals[0]));
});

  test('10. Valid puzzle strings pass the solver', () => {
    puzzlesAndSolutions.forEach(([puzzle]) => {
      const result = solver.solve(puzzle);
      assert.notProperty(result, 'error');
      assert.property(result, 'solution');
    });
  });

  test('11. Invalid puzzle strings fail the solver', () => {
    const result = solver.solve('X'.repeat(81));
    assert.property(result, 'error');
  });

  test('12. Solver returns expected solution', () => {
    puzzlesAndSolutions.forEach(([puzzle, solution]) => {
      const result = solver.solve(puzzle);
      assert.equal(result.solution, solution);
    });
  });

});