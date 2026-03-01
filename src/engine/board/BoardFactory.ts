import type { IBoard } from '@/engine/board/IBoard'
import { Board } from '@/engine/board/Board'
import { Position } from '@/engine/board/Position'
import { PieceFactory } from '@/engine/pieces/PieceFactory'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import { Bishop } from '@/engine/pieces/types/Bishop'
import { King } from '@/engine/pieces/types/King'
import { Knight } from '@/engine/pieces/types/Knight'
import { Pawn } from '@/engine/pieces/types/Pawn'
import { Queen } from '@/engine/pieces/types/Queen'
import { Rook } from '@/engine/pieces/types/Rook'
import { Color } from '@/engine/types/enums/color'

export class BoardFactory {
  public static empty(): IBoard {
    return new Board()
  }

  public static standard(): IBoard {
    const board = new Board()
    const backRank = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook]

    for (let x = 0; x < board.size; x++) {
      board.setPieceAt(new Position(x, 0), new backRank[x](Color.White, new Position(x, 0)))
      board.setPieceAt(new Position(x, 1), new Pawn(Color.White, new Position(x, 1)))

      board.setPieceAt(new Position(x, 6), new Pawn(Color.Black, new Position(x, 6)))
      board.setPieceAt(new Position(x, 7), new backRank[x](Color.Black, new Position(x, 7)))
    }

    return board
  }

  /**
   * Creates a board from custom piece selections for each player.
   * - King is placed at e-file (x=4), castling disabled (hasMoved=true)
   * - Non-pawn pieces fill the back rank left-to-right (skipping e-file)
   * - Pawns fill the second rank left-to-right
   */
  public static fromSelection(whitePieceTypes: PieceType[], blackPieceTypes: PieceType[]): IBoard {
    const board = new Board()
    BoardFactory.placeSelectionPieces(board, whitePieceTypes, Color.White)
    BoardFactory.placeSelectionPieces(board, blackPieceTypes, Color.Black)
    return board
  }

  private static placeSelectionPieces(board: Board, pieceTypes: PieceType[], color: Color): void {
    const backRank = color === Color.White ? 0 : 7
    const pawnRank = color === Color.White ? 1 : 6

    const pawns = pieceTypes.filter(t => t === PieceType.Pawn)
    const nonPawns = pieceTypes.filter(t => t !== PieceType.Pawn && t !== PieceType.King)
    const hasKing = pieceTypes.includes(PieceType.King)

    // Place King at e-file (x=4), mark as moved to disable castling
    if (hasKing) {
      const pos = new Position(4, backRank)
      const king = new King(color, pos)
      king.hasMoved = true
      board.setPieceAt(pos, king)
    }

    // Place other non-pawn pieces on back rank, skipping e-file (x=4)
    const backRankPositions = [0, 1, 2, 3, 5, 6, 7]
    let posIdx = 0
    for (const type of nonPawns) {
      if (posIdx >= backRankPositions.length)
        break
      const x = backRankPositions[posIdx++]
      const pos = new Position(x, backRank)
      const piece = PieceFactory.create(type, color, pos)
      piece.hasMoved = true
      board.setPieceAt(pos, piece)
    }

    // Place pawns on pawn rank
    for (let i = 0; i < Math.min(pawns.length, 8); i++) {
      const pos = new Position(i, pawnRank)
      board.setPieceAt(pos, new Pawn(color, pos))
    }
  }
}
