import { createGame, executeMoves, renderGrid } from 'tests/utils'
import { describe, it } from 'vitest'
import { AttackMapFactory } from '@/engine/attack/AttackMapFactory'
import { AttackMapManager } from '@/engine/attack/AttackMapManager'
import { BoardFactory } from '@/engine/board/BoardFactory'
import { Position } from '@/engine/board/Position'
import { Game } from '@/engine/game/Game'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import { King } from '@/engine/pieces/types/King'
import { Rook } from '@/engine/pieces/types/Rook'
import { Color } from '@/engine/types/enums/color'

describe('integration', () => {
  it('should initialize game with Pieces at good position', ({ expect }) => {
    const game = createGame()

    expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
      "
      8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
      7  ♙ ♙ ♙ ♙ ♙ ♙ ♙ ♙ 
      6  - - - - - - - - 
      5  - - - - - - - - 
      4  - - - - - - - - 
      3  - - - - - - - - 
      2  ♟ ♟ ♟ ♟ ♟ ♟ ♟ ♟ 
      1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
         A B C D E F G H 
      "
    `)
  })

  describe('pawn moves', () => {
    describe('forward moves', () => {
      it('should move 1 case forward and undo correctly', ({ expect }) => {
        const game = createGame()
        const boardBeforeMove = renderGrid(game.getBoardSnapshot())
        game.executeMove(new Position('d2'), new Position('d3'))

        expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  ♙ ♙ ♙ ♙ ♙ ♙ ♙ ♙ 
          6  - - - - - - - - 
          5  - - - - - - - - 
          4  - - - - - - - - 
          3  - - - ♟ - - - - 
          2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        game.undoMove()
        expect(renderGrid(game.getBoardSnapshot())).toEqual(boardBeforeMove)
      })

      it('should move to 2 case forward and undo correctly', ({ expect }) => {
        const game = createGame()
        const boardBeforeMove = renderGrid(game.getBoardSnapshot())
        game.executeMove(new Position('d2'), new Position('d4'))

        expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  ♙ ♙ ♙ ♙ ♙ ♙ ♙ ♙ 
          6  - - - - - - - - 
          5  - - - - - - - - 
          4  - - - ♟ - - - - 
          3  - - - - - - - - 
          2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        game.undoMove()
        expect(renderGrid(game.getBoardSnapshot())).toEqual(boardBeforeMove)
      })
    })

    describe('diagonal moves', () => {
      it('should capture enemy piece diagonally and undo correctly', ({ expect }) => {
        const game = createGame()
        executeMoves(game, [
          ['b2', 'b4'],
          ['g7', 'g5'],
          ['b4', 'b5'],
          ['g5', 'g4'],
          ['b5', 'b6'],
          ['g4', 'g3'],
        ])

        // initial position
        const boardBeforeMove = renderGrid(game.getBoardSnapshot())
        expect(boardBeforeMove).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  ♙ ♙ ♙ ♙ ♙ ♙ - ♙ 
          6  - ♟ - - - - - - 
          5  - - - - - - - - 
          4  - - - - - - - - 
          3  - - - - - - ♙ - 
          2  ♟ - ♟ ♟ ♟ ♟ ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        // move white to diagonal right
        game.executeMove(new Position('f2'), new Position('g3'))
        expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  ♙ ♙ ♙ ♙ ♙ ♙ - ♙ 
          6  - ♟ - - - - - - 
          5  - - - - - - - - 
          4  - - - - - - - - 
          3  - - - - - - ♟ - 
          2  ♟ - ♟ ♟ ♟ - ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        // move black to diagonal left
        game.executeMove(new Position('a7'), new Position('b6'))
        expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  - ♙ ♙ ♙ ♙ ♙ - ♙ 
          6  - ♙ - - - - - - 
          5  - - - - - - - - 
          4  - - - - - - - - 
          3  - - - - - - ♟ - 
          2  ♟ - ♟ ♟ ♟ - ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        game.undoMove()
        game.undoMove()
        expect(renderGrid(game.getBoardSnapshot())).toEqual(boardBeforeMove)
      })
    })

    describe('special moves', () => {
      it('should do "en passant" move and undo correctly', ({ expect }) => {
        const game = createGame()
        executeMoves(game, [
          ['d2', 'd4'],
          ['a7', 'a6'],
          ['d4', 'd5'],
          ['c7', 'c5'],
        ])

        // initial position
        const boardBeforeMove = renderGrid(game.getBoardSnapshot())
        expect(boardBeforeMove).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  - ♙ - ♙ ♙ ♙ ♙ ♙ 
          6  ♙ - - - - - - - 
          5  - - ♙ ♟ - - - - 
          4  - - - - - - - - 
          3  - - - - - - - - 
          2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        // move white pawn to "en passant" position
        game.executeMove(new Position('d5'), new Position('c6'))
        expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  - ♙ - ♙ ♙ ♙ ♙ ♙ 
          6  ♙ - ♟ - - - - - 
          5  - - - - - - - - 
          4  - - - - - - - - 
          3  - - - - - - - - 
          2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        game.undoMove()
        expect(renderGrid(game.getBoardSnapshot())).toEqual(boardBeforeMove)
      })

      it('should do promotion and undo correctly', ({ expect }) => {
        const game = createGame()
        executeMoves(game, [
          ['d2', 'd4'],
          ['a7', 'a6'],
          ['d4', 'd5'],
          ['a6', 'a5'],
          ['d5', 'd6'],
          ['a5', 'a4'],
          ['d6', 'c7'],
          ['a4', 'a3'],
        ])

        // init board
        const boardBeforeMove = renderGrid(game.getBoardSnapshot())
        expect(boardBeforeMove).toMatchInlineSnapshot(`
          "
          8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  - ♙ ♟ ♙ ♙ ♙ ♙ ♙ 
          6  - - - - - - - - 
          5  - - - - - - - - 
          4  - - - - - - - - 
          3  ♙ - - - - - - - 
          2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        // promotion
        executeMoves(game, [['c7', 'b8', PieceType.Queen]])
        expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
          "
          8  ♖ ♛ ♗ ♕ ♔ ♗ ♘ ♖ 
          7  - ♙ - ♙ ♙ ♙ ♙ ♙ 
          6  - - - - - - - - 
          5  - - - - - - - - 
          4  - - - - - - - - 
          3  ♙ - - - - - - - 
          2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
          1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
             A B C D E F G H 
          "
        `)

        game.undoMove()
        expect(renderGrid(game.getBoardSnapshot())).toEqual(boardBeforeMove)
      })
    })
  })

  describe('bishop moves', () => {
    it('should move to diagonals and capture enemy pawn', ({ expect }) => {
      const game = createGame()
      executeMoves(game, [
        ['d2', 'd3'],
        ['g7', 'g5'],
      ])

      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  ♙ ♙ ♙ ♙ ♙ ♙ - ♙ 
        6  - - - - - - - - 
        5  - - - - - - ♙ - 
        4  - - - - - - - - 
        3  - - - ♟ - - - - 
        2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
        1  ♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)

      // Bishop take g5 on diagonal
      game.executeMove(new Position('c1'), new Position('g5'))
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  ♙ ♙ ♙ ♙ ♙ ♙ - ♙ 
        6  - - - - - - - - 
        5  - - - - - - ♝ - 
        4  - - - - - - - - 
        3  - - - ♟ - - - - 
        2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
        1  ♜ ♞ - ♛ ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)
    })
  })

  describe('rook moves', () => {
    it('should move to veritcal and capture enemy pawn', ({ expect }) => {
      const game = createGame()
      executeMoves(game, [
        ['a2', 'a4'],
        ['a7', 'a6'],
        ['a1', 'a3'],
        ['a6', 'a5'],
        ['a3', 'b3'],
        ['h7', 'h6'],
      ])

      // init position
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ ♙ ♙ ♙ ♙ - 
        6  - - - - - - - ♙ 
        5  ♙ - - - - - - - 
        4  ♟ - - - - - - - 
        3  - ♜ - - - - - - 
        2  - ♟ ♟ ♟ ♟ ♟ ♟ ♟ 
        1  - ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)

      game.executeMove(new Position('b3'), new Position('b7'))
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♜ ♙ ♙ ♙ ♙ ♙ - 
        6  - - - - - - - ♙ 
        5  ♙ - - - - - - - 
        4  ♟ - - - - - - - 
        3  - - - - - - - - 
        2  - ♟ ♟ ♟ ♟ ♟ ♟ ♟ 
        1  - ♞ ♝ ♛ ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)
    })
  })

  describe('queen moves', () => {
    it('should move to veritcal or diagonal and capture enemy pawn', ({ expect }) => {
      const game = createGame()
      executeMoves(game, [
        ['d2', 'd4'],
        ['a7', 'a6'],
        ['d1', 'd2'],
        ['a6', 'a5'],
        ['d2', 'c3'],
        ['a5', 'a4'],
      ])

      // init position
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ ♙ ♙ ♙ ♙ ♙ 
        6  - - - - - - - - 
        5  - - - - - - - - 
        4  ♙ - - ♟ - - - - 
        3  - - ♛ - - - - - 
        2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
        1  ♜ ♞ ♝ - ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)

      game.executeMove(new Position('c3'), new Position('c7'))
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♛ ♙ ♙ ♙ ♙ ♙ 
        6  - - - - - - - - 
        5  - - - - - - - - 
        4  ♙ - - ♟ - - - - 
        3  - - - - - - - - 
        2  ♟ ♟ ♟ - ♟ ♟ ♟ ♟ 
        1  ♜ ♞ ♝ - ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)
    })
  })

  describe('knight moves', () => {
    it('should move to specific position of Knight and capture enemy pawn', ({ expect }) => {
      const game = createGame()
      executeMoves(game, [
        ['b1', 'c3'],
        ['d7', 'd5'],
      ])

      // init position
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  ♙ ♙ ♙ - ♙ ♙ ♙ ♙ 
        6  - - - - - - - - 
        5  - - - ♙ - - - - 
        4  - - - - - - - - 
        3  - - ♞ - - - - - 
        2  ♟ ♟ ♟ ♟ ♟ ♟ ♟ ♟ 
        1  ♜ - ♝ ♛ ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)

      game.executeMove(new Position('c3'), new Position('d5'))
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  ♙ ♙ ♙ - ♙ ♙ ♙ ♙ 
        6  - - - - - - - - 
        5  - - - ♞ - - - - 
        4  - - - - - - - - 
        3  - - - - - - - - 
        2  ♟ ♟ ♟ ♟ ♟ ♟ ♟ ♟ 
        1  ♜ - ♝ ♛ ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)
    })
  })

  describe('draw rules', () => {
    describe('three-fold repetition', () => {
      it('should detect draw after the same position occurs 3 times', ({ expect }) => {
        const game = createGame()

        expect(game.isDrawByRepetition()).toBe(false)

        // Cycle 1: Nf3, Nc6, Ng1, Nb8 → back to initial position (count = 2)
        executeMoves(game, [
          ['g1', 'f3'],
          ['b8', 'c6'],
          ['f3', 'g1'],
          ['c6', 'b8'],
        ])

        expect(game.isDrawByRepetition()).toBe(false)

        // Cycle 2: same moves again → initial position count = 3
        executeMoves(game, [
          ['g1', 'f3'],
          ['b8', 'c6'],
          ['f3', 'g1'],
          ['c6', 'b8'],
        ])

        expect(game.isDrawByRepetition()).toBe(true)
      })

      it('should reset draw detection after undo', ({ expect }) => {
        const game = createGame()

        executeMoves(game, [
          ['g1', 'f3'],
          ['b8', 'c6'],
          ['f3', 'g1'],
          ['c6', 'b8'],
          ['g1', 'f3'],
          ['b8', 'c6'],
          ['f3', 'g1'],
          ['c6', 'b8'],
        ])

        expect(game.isDrawByRepetition()).toBe(true)

        game.undoMove()

        expect(game.isDrawByRepetition()).toBe(false)
      })
    })

    describe('fifty-move rule', () => {
      function createEndgameGame() {
        const board = BoardFactory.empty()
        const factory = new AttackMapFactory()
        const attackMapManager = new AttackMapManager(board, factory)

        board.setPieceAt(new Position('a1'), new King(Color.White, new Position('a1')))
        board.setPieceAt(new Position('c1'), new Rook(Color.White, new Position('c1')))
        board.setPieceAt(new Position('a8'), new King(Color.Black, new Position('a8')))
        board.setPieceAt(new Position('c8'), new Rook(Color.Black, new Position('c8')))

        attackMapManager.recomputeAll()
        return new Game(board, attackMapManager)
      }

      it('should not detect draw before 100 half-moves', ({ expect }) => {
        const game = createEndgameGame()

        // 99 bouncing rook moves (no pawn, no capture)
        for (let i = 0; i < 24; i++) {
          executeMoves(game, [
            ['c1', 'd1'],
            ['c8', 'd8'],
            ['d1', 'c1'],
            ['d8', 'c8'],
          ])
        }
        // 96 half-moves done, 3 more to reach 99
        executeMoves(game, [
          ['c1', 'd1'],
          ['c8', 'd8'],
          ['d1', 'c1'],
        ])

        expect(game.isDrawByFiftyMoveRule()).toBe(false)
      })

      it('should detect draw after 100 half-moves without pawn move or capture', ({ expect }) => {
        const game = createEndgameGame()

        // 100 bouncing rook moves (25 complete cycles × 4 half-moves)
        for (let i = 0; i < 25; i++) {
          executeMoves(game, [
            ['c1', 'd1'],
            ['c8', 'd8'],
            ['d1', 'c1'],
            ['d8', 'c8'],
          ])
        }

        expect(game.isDrawByFiftyMoveRule()).toBe(true)
      })

      it('should reset the clock when a pawn moves', ({ expect }) => {
        const game = createGame()

        // 10 non-pawn non-capture moves
        executeMoves(game, [
          ['g1', 'f3'],
          ['b8', 'c6'],
          ['f3', 'g1'],
          ['c6', 'b8'],
          ['g1', 'f3'],
          ['b8', 'c6'],
          ['f3', 'g1'],
          ['c6', 'b8'],
          ['g1', 'f3'],
          ['b8', 'c6'],
        ])

        // Pawn move resets the clock
        executeMoves(game, [['f3', 'g1']])
        executeMoves(game, [['e7', 'e5']])

        expect(game.isDrawByFiftyMoveRule()).toBe(false)
      })
    })
  })

  describe('king moves', () => {
    it('should move and capture', ({ expect }) => {
      const game = createGame()
      executeMoves(game, [
        ['e2', 'e4'],
        ['f7', 'f5'],
        ['e1', 'e2'],
        ['f5', 'f4'],
        ['e2', 'f3'],
        ['a7', 'a6'],
      ])

      // init position
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ ♙ ♙ - ♙ ♙ 
        6  ♙ - - - - - - - 
        5  - - - - - - - - 
        4  - - - - ♟ ♙ - - 
        3  - - - - - ♚ - - 
        2  ♟ ♟ ♟ ♟ - ♟ ♟ ♟ 
        1  ♜ ♞ ♝ ♛ - ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)

      game.executeMove(new Position('f3'), new Position('f4'))
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ ♙ ♙ - ♙ ♙ 
        6  ♙ - - - - - - - 
        5  - - - - - - - - 
        4  - - - - ♟ ♚ - - 
        3  - - - - - - - - 
        2  ♟ ♟ ♟ ♟ - ♟ ♟ ♟ 
        1  ♜ ♞ ♝ ♛ - ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)
    })

    it('should do king side castle and undo', ({ expect }) => {
      const game = createGame()
      executeMoves(game, [
        ['e2', 'e4'],
        ['d7', 'd5'],
        ['f1', 'd3'],
        ['d5', 'd4'],
        ['g1', 'h3'],
        ['a7', 'a6'],
      ])

      // init position
      const boardBeforeMove = renderGrid(game.getBoardSnapshot())
      expect(boardBeforeMove).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ - ♙ ♙ ♙ ♙ 
        6  ♙ - - - - - - - 
        5  - - - - - - - - 
        4  - - - ♙ ♟ - - - 
        3  - - - ♝ - - - ♞ 
        2  ♟ ♟ ♟ ♟ - ♟ ♟ ♟ 
        1  ♜ ♞ ♝ ♛ ♚ - - ♜ 
           A B C D E F G H 
        "
      `)

      executeMoves(game, [['e1', 'g1']])
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ - ♙ ♙ ♙ ♙ 
        6  ♙ - - - - - - - 
        5  - - - - - - - - 
        4  - - - ♙ ♟ - - - 
        3  - - - ♝ - - - ♞ 
        2  ♟ ♟ ♟ ♟ - ♟ ♟ ♟ 
        1  ♜ ♞ ♝ ♛ - ♜ ♚ - 
           A B C D E F G H 
        "
      `)

      game.undoMove()
      expect(renderGrid(game.getBoardSnapshot())).toEqual(boardBeforeMove)
    })

    it('should do queen side castle and undo', ({ expect }) => {
      const game = createGame()
      executeMoves(game, [
        ['d2', 'd4'],
        ['d7', 'd5'],
        ['c1', 'e3'],
        ['a7', 'a6'],
        ['b1', 'a3'],
        ['a6', 'a5'],
        ['d1', 'd2'],
        ['a5', 'a4'],
      ])

      // init position
      const boardBeforeMove = renderGrid(game.getBoardSnapshot())
      expect(boardBeforeMove).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ - ♙ ♙ ♙ ♙ 
        6  - - - - - - - - 
        5  - - - ♙ - - - - 
        4  ♙ - - ♟ - - - - 
        3  ♞ - - - ♝ - - - 
        2  ♟ ♟ ♟ ♛ ♟ ♟ ♟ ♟ 
        1  ♜ - - - ♚ ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)

      executeMoves(game, [['e1', 'c1']])
      expect(renderGrid(game.getBoardSnapshot())).toMatchInlineSnapshot(`
        "
        8  ♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖ 
        7  - ♙ ♙ - ♙ ♙ ♙ ♙ 
        6  - - - - - - - - 
        5  - - - ♙ - - - - 
        4  ♙ - - ♟ - - - - 
        3  ♞ - - - ♝ - - - 
        2  ♟ ♟ ♟ ♛ ♟ ♟ ♟ ♟ 
        1  - - ♚ ♜ - ♝ ♞ ♜ 
           A B C D E F G H 
        "
      `)

      game.undoMove()
      expect(renderGrid(game.getBoardSnapshot())).toEqual(boardBeforeMove)
    })
  })
})
