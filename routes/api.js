'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {

  const solver = new SudokuSolver();

  app.route('/api/check')
    .post((req, res) => {
      const { puzzle, coordinate, value } = req.body;

      if (!puzzle || !coordinate || !value) {
        return res.json({ error: 'Required field(s) missing' });
      }

      const validation = solver.validate(puzzle);
      if (validation.error) return res.json(validation);

      // Valider coordonnée
      const coordMatch = coordinate.match(/^([A-Ia-i])([1-9])$/);
      if (!coordMatch) {
        return res.json({ error: 'Invalid coordinate' });
      }

      // Valider valeur
      if (!/^[1-9]$/.test(String(value))) {
        return res.json({ error: 'Invalid value' });
      }

      const row    = coordMatch[1].toUpperCase().charCodeAt(0) - 65;
      const column = parseInt(coordMatch[2]) - 1;
      const val    = String(value);
      const idx    = row * 9 + column;

      // Si la valeur est déjà placée à cette coordonnée
      if (puzzle[idx] === val) {
        return res.json({ valid: true });
      }

      const conflicts = [];
      if (!solver.checkRowPlacement(puzzle, row, column, val))    conflicts.push('row');
      if (!solver.checkColPlacement(puzzle, row, column, val))    conflicts.push('column');
      if (!solver.checkRegionPlacement(puzzle, row, column, val)) conflicts.push('region');

      if (conflicts.length === 0) {
        return res.json({ valid: true });
      }
      return res.json({ valid: false, conflict: conflicts });
    });

  app.route('/api/solve')
    .post((req, res) => {
      const { puzzle } = req.body;

      const validation = solver.validate(puzzle);
      if (validation.error) return res.json(validation);

      const result = solver.solve(puzzle);
      return res.json(result);
    });
};