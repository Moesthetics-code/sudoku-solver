const chai      = require('chai');
const chaiHttp  = require('chai-http');
const assert    = chai.assert;
const server    = require('../server');

const { puzzlesAndSolutions } = require('../controllers/puzzle-strings.js');

chai.use(chaiHttp);

suite('Functional Tests', () => {

  const validPuzzle   = puzzlesAndSolutions[0][0];
  const validSolution = puzzlesAndSolutions[0][1];

  // /api/solve
  test('1. Solve puzzle with valid string', done => {
    chai.request(server).post('/api/solve')
      .send({ puzzle: validPuzzle })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.equal(res.body.solution, validSolution);
        done();
      });
  });

  test('2. Solve puzzle with missing string', done => {
    chai.request(server).post('/api/solve')
      .send({})
      .end((err, res) => {
        assert.equal(res.body.error, 'Required field missing');
        done();
      });
  });

  test('3. Solve puzzle with invalid characters', done => {
    chai.request(server).post('/api/solve')
      .send({ puzzle: validPuzzle.replace('.', 'X') })
      .end((err, res) => {
        assert.equal(res.body.error, 'Invalid characters in puzzle');
        done();
      });
  });

  test('4. Solve puzzle with incorrect length', done => {
    chai.request(server).post('/api/solve')
      .send({ puzzle: '1.2.3' })
      .end((err, res) => {
        assert.equal(res.body.error, 'Expected puzzle to be 81 characters long');
        done();
      });
  });

  test('5. Solve unsolvable puzzle', done => {
    // Puzzle invalide (deux 1 sur la même ligne)
    const unsolvable = '11' + '.'.repeat(79);
    chai.request(server).post('/api/solve')
      .send({ puzzle: unsolvable })
      .end((err, res) => {
        assert.equal(res.body.error, 'Puzzle cannot be solved');
        done();
      });
  });

  // /api/check
  test('6. Check placement with all fields', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle, coordinate: 'A2', value: '3' })
      .end((err, res) => {
        assert.equal(res.status, 200);
        assert.isTrue(res.body.valid);
        done();
      });
  });

  test('7. Check placement with single conflict', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle, coordinate: 'A2', value: '8' })
      .end((err, res) => {
        assert.isFalse(res.body.valid);
        assert.equal(res.body.conflict.length, 1);
        done();
      });
  });

  test('8. Check placement with multiple conflicts', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle, coordinate: 'A2', value: '6' })
      .end((err, res) => {
        assert.isFalse(res.body.valid);
        assert.isAbove(res.body.conflict.length, 1);
        done();
      });
  });

  test('9. Check placement with all conflicts', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle, coordinate: 'A2', value: '2' })
      .end((err, res) => {
        assert.isFalse(res.body.valid);
        assert.equal(res.body.conflict.length, 3);
        done();
      });
  });

  test('10. Check placement with missing fields', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle })
      .end((err, res) => {
        assert.equal(res.body.error, 'Required field(s) missing');
        done();
      });
  });

  test('11. Check placement with invalid characters', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle.replace('.', 'X'), coordinate: 'A2', value: '3' })
      .end((err, res) => {
        assert.equal(res.body.error, 'Invalid characters in puzzle');
        done();
      });
  });

  test('12. Check placement with incorrect length', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: '1.2.3', coordinate: 'A2', value: '3' })
      .end((err, res) => {
        assert.equal(res.body.error, 'Expected puzzle to be 81 characters long');
        done();
      });
  });

  test('13. Check placement with invalid coordinate', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle, coordinate: 'Z9', value: '3' })
      .end((err, res) => {
        assert.equal(res.body.error, 'Invalid coordinate');
        done();
      });
  });

  test('14. Check placement with invalid value', done => {
    chai.request(server).post('/api/check')
      .send({ puzzle: validPuzzle, coordinate: 'A2', value: '0' })
      .end((err, res) => {
        assert.equal(res.body.error, 'Invalid value');
        done();
      });
  });

});

