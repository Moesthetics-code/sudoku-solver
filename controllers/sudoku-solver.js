class SudokuSolver {

  validate(puzzleString) {
    if (!puzzleString) {
      return { error: 'Required field missing' };
    }
    if (/[^1-9.]/.test(puzzleString)) {
      return { error: 'Invalid characters in puzzle' };
    }
    if (puzzleString.length !== 81) {
      return { error: 'Expected puzzle to be 81 characters long' };
    }
    return { valid: true };
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const start = row * 9;
    const rowStr = puzzleString.slice(start, start + 9);
    return !rowStr.includes(String(value));
  }

  checkColPlacement(puzzleString, row, column, value) {
    for (let r = 0; r < 9; r++) {
      if (puzzleString[r * 9 + column] === String(value)) return false;
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(column / 3) * 3;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        if (puzzleString[r * 9 + c] === String(value)) return false;
      }
    }
    return true;
  }

  solve(puzzleString) {
    const validation = this.validate(puzzleString);
    if (validation.error) return validation;

    const result = this._backtrack(puzzleString.split(''));
    if (!result) return { error: 'Puzzle cannot be solved' };
    return { solution: result.join('') };
  }

  _backtrack(board) {
    const idx = board.indexOf('.');
    if (idx === -1) return board;

    const row = Math.floor(idx / 9);
    const col = idx % 9;
    const puzzleStr = board.join('');

    for (let val = 1; val <= 9; val++) {
      if (
        this.checkRowPlacement(puzzleStr, row, col, val) &&
        this.checkColPlacement(puzzleStr, row, col, val) &&
        this.checkRegionPlacement(puzzleStr, row, col, val)
      ) {
        board[idx] = String(val);
        const result = this._backtrack(board);
        if (result) return result;
        board[idx] = '.';
      }
    }
    return null;
  }
}

module.exports = SudokuSolver;