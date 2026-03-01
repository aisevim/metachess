import type { AttackMapManager } from '@/engine/attack/AttackMapManager'
import type { IBoard } from '@/engine/board/IBoard'
import type { Position } from '@/engine/board/Position'
import type { MoveCommand } from '@/engine/moves/MoveCommand'
import type { Grid } from '@/engine/types/board'
import { RulesEngine } from '@/engine/game/RulesEngine'
import { PromotionMoveExecutor } from '@/engine/moves/execution/PromotionMoveExecutor'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import { Color } from '@/engine/types/enums/color'

export class Game {
  private rulesEngine: RulesEngine
  private currentTurn: Color
  private history: MoveCommand[] = []
  private positionHistory: Map<string, number> = new Map()

  constructor(private board: IBoard, private attackMapManager: AttackMapManager) {
    this.rulesEngine = new RulesEngine(this.board, this.attackMapManager, this.history)
    this.currentTurn = Color.White
    const initialHash = this.computePositionHash()
    this.positionHistory.set(initialHash, 1)
  }

  private computePositionHash(): string {
    const pieces = this.board.getAllPieces()
      .map((p) => {
        const castlingRelevant = p.type === PieceType.King || p.type === PieceType.Rook
        const movedFlag = castlingRelevant ? (p.hasMoved ? 1 : 0) : ''
        return `${p.type}${p.color}${p.position.x}${p.position.y}${movedFlag}`
      })
      .sort()
      .join(',')

    const lastMove = this.history.at(-1)
    let enPassant = '-'
    if (lastMove && lastMove.piece.type === PieceType.Pawn) {
      const dy = Math.abs(lastMove.from.y - lastMove.to.y)
      if (dy === 2)
        enPassant = `${lastMove.to.x}${lastMove.to.y}`
    }

    return `${pieces}|${this.currentTurn}|${enPassant}`
  }

  switchTurn() {
    this.currentTurn = this.currentTurn === Color.White ? Color.Black : Color.White
  }

  executeMove(from: Position, to: Position, promotion?: PieceType) {
    const piece = this.board.getPieceAt(from)
    if (!piece)
      throw new Error('No piece at the source position')
    if (piece.color !== this.currentTurn)
      throw new Error('Not your turn')

    const legalMoves = this.rulesEngine.getLegalMoves(piece)
    const matchingMoves = legalMoves.filter(m => m.to.equals(to))

    if (matchingMoves.length === 0)
      throw new Error('Illegal move')

    const move = this.choosePromotionMoveIfNeeded(matchingMoves, promotion)
    move.execute(this.board)
    this.history.push(move)
    this.attackMapManager.recomputeAll()
    this.switchTurn()

    const hash = this.computePositionHash()
    this.positionHistory.set(hash, (this.positionHistory.get(hash) ?? 0) + 1)
  }

  private choosePromotionMoveIfNeeded(moves: MoveCommand[], promotion?: PieceType): MoveCommand {
    if (moves.length === 1)
      return moves[0]

    const promotionMove = moves.find(
      m => m.executor instanceof PromotionMoveExecutor && m.options?.promotionPiece?.type === promotion,
    )
    if (!promotionMove)
      throw new Error('No valid promotion move found')
    return promotionMove
  }

  undoMove() {
    if (this.history.length === 0)
      throw new Error('No moves to undo')

    const hash = this.computePositionHash()
    const count = this.positionHistory.get(hash) ?? 0
    if (count <= 1)
      this.positionHistory.delete(hash)
    else
      this.positionHistory.set(hash, count - 1)

    const lastMove = this.history.pop()!
    lastMove.undo(this.board)
    this.attackMapManager.recomputeAll()
    this.switchTurn()
  }

  isCheck(color: Color) {
    return this.rulesEngine.isKingInCheck(color)
  }

  isCheckmate(color: Color) {
    return this.rulesEngine.isCheckmate(color)
  }

  isStalemate(color: Color) {
    return this.rulesEngine.isStalemate(color)
  }

  getCurrentTurn() {
    return this.currentTurn
  }

  getLegalMovesAt(position: Position) {
    const piece = this.board.getPieceAt(position)

    if (!piece) {
      throw new Error('No piece at this position')
    }
    return this.rulesEngine.getLegalMoves(piece)
  }

  getBoardSnapshot(): Grid {
    return this.board.toSnapshot().map(row => [...row])
  }

  isDrawByRepetition(): boolean {
    return [...this.positionHistory.values()].some(count => count >= 3)
  }

  isDrawByFiftyMoveRule(): boolean {
    return this.rulesEngine.isDrawByFiftyMoveRule()
  }
}
