import { AttackMapFactory } from '@/engine/attack/AttackMapFactory'
import { AttackMapManager } from '@/engine/attack/AttackMapManager'
import { BoardFactory } from '@/engine/board/BoardFactory'
import { Game } from '@/engine/game/Game'
import { PieceType } from '@/engine/pieces/enums/PieceType'

export function createCustomGame(whitePieces: PieceType[], blackPieces: PieceType[]): Game {
  const board = BoardFactory.fromSelection(whitePieces, blackPieces)
  const attackMapFactory = new AttackMapFactory()
  const attackMapManager = new AttackMapManager(board, attackMapFactory)
  return new Game(board, attackMapManager)
}

export function createStandardGame(): Game {
  const board = BoardFactory.standard()
  const attackMapFactory = new AttackMapFactory()
  const attackMapManager = new AttackMapManager(board, attackMapFactory)
  return new Game(board, attackMapManager)
}

export const PIECE_VALUES: Record<PieceType, number> = {
  [PieceType.Queen]: 9,
  [PieceType.Rook]: 5,
  [PieceType.Bishop]: 3,
  [PieceType.Knight]: 3,
  [PieceType.Pawn]: 1,
  [PieceType.King]: 0,
}

export const TOTAL_BUDGET = 39
export const MAX_NON_PAWN_PIECES = 7 // back rank has 8 spots, 1 reserved for king
export const MAX_PAWNS = 8

export const PIECE_SYMBOLS = {
  white: {
    [PieceType.King]: '♔',
    [PieceType.Queen]: '♕',
    [PieceType.Rook]: '♖',
    [PieceType.Bishop]: '♗',
    [PieceType.Knight]: '♘',
    [PieceType.Pawn]: '♙',
  },
  black: {
    [PieceType.King]: '♚',
    [PieceType.Queen]: '♛',
    [PieceType.Rook]: '♜',
    [PieceType.Bishop]: '♝',
    [PieceType.Knight]: '♞',
    [PieceType.Pawn]: '♟',
  },
}
