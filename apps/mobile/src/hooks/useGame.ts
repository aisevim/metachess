import { useState } from 'react'
import type { MoveCommand } from '@/engine/moves/MoveCommand'
import { Position } from '@/engine/board/Position'
import { Game } from '@/engine/game/Game'
import { PromotionMoveExecutor } from '@/engine/moves/execution/PromotionMoveExecutor'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import { Color } from '@/engine/types/enums/color'

export type GameStatus = 'playing' | 'checkmate' | 'stalemate' | 'draw'

export type BoardPos = { x: number; y: number }

export function useGame(game: Game) {
  const [boardSnapshot, setBoardSnapshot] = useState(() => game.getBoardSnapshot())
  const [currentTurn, setCurrentTurn] = useState<Color>(() => game.getCurrentTurn())
  const [selectedPos, setSelectedPos] = useState<BoardPos | null>(null)
  const [legalMoves, setLegalMoves] = useState<MoveCommand[]>([])
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing')
  const [lastMove, setLastMove] = useState<{ from: BoardPos; to: BoardPos } | null>(null)
  const [pendingPromotion, setPendingPromotion] = useState<{ from: BoardPos; to: BoardPos } | null>(null)
  const [isCheck, setIsCheck] = useState(false)

  function refreshState(from: BoardPos, to: BoardPos) {
    setBoardSnapshot(game.getBoardSnapshot())
    const turn = game.getCurrentTurn()
    setCurrentTurn(turn)
    setIsCheck(game.isCheck(turn))
    setLastMove({ from, to })
    setSelectedPos(null)
    setLegalMoves([])

    if (game.isCheckmate(turn))
      setGameStatus('checkmate')
    else if (game.isStalemate(turn))
      setGameStatus('stalemate')
    else if (game.isDrawByRepetition() || game.isDrawByFiftyMoveRule())
      setGameStatus('draw')
  }

  function handleSquarePress(x: number, y: number) {
    if (gameStatus !== 'playing')
      return

    const snapshot = game.getBoardSnapshot()
    const piece = snapshot[y][x]

    // If a piece is selected, try to move
    if (selectedPos) {
      const from = new Position(selectedPos.x, selectedPos.y)
      const to = new Position(x, y)
      const movesToDest = legalMoves.filter(m => m.to.x === x && m.to.y === y)

      if (movesToDest.length > 0) {
        const isPromotion = movesToDest.some(m => m.executor instanceof PromotionMoveExecutor)

        if (isPromotion) {
          // Pause and wait for promotion piece selection
          setPendingPromotion({ from: selectedPos, to: { x, y } })
          return
        }

        try {
          game.executeMove(from, to)
          refreshState(selectedPos, { x, y })
        }
        catch (e) {
          console.error('Move error:', e)
        }
        return
      }

      // Clicking the already-selected piece deselects it
      if (selectedPos.x === x && selectedPos.y === y) {
        setSelectedPos(null)
        setLegalMoves([])
        return
      }
    }

    // Select a piece if it belongs to the current player
    if (piece && piece.color === game.getCurrentTurn()) {
      setSelectedPos({ x, y })
      try {
        const moves = game.getLegalMovesAt(new Position(x, y))
        setLegalMoves(moves)
      }
      catch {
        setLegalMoves([])
      }
    }
    else {
      setSelectedPos(null)
      setLegalMoves([])
    }
  }

  function handlePromotion(promotionType: PieceType) {
    if (!pendingPromotion)
      return

    const from = new Position(pendingPromotion.from.x, pendingPromotion.from.y)
    const to = new Position(pendingPromotion.to.x, pendingPromotion.to.y)

    try {
      game.executeMove(from, to, promotionType)
      refreshState(pendingPromotion.from, pendingPromotion.to)
    }
    catch (e) {
      console.error('Promotion error:', e)
    }

    setPendingPromotion(null)
  }

  function handleUndo() {
    if (gameStatus !== 'playing' && gameStatus !== 'checkmate')
      return

    try {
      game.undoMove()
      const turn = game.getCurrentTurn()
      setBoardSnapshot(game.getBoardSnapshot())
      setCurrentTurn(turn)
      setIsCheck(game.isCheck(turn))
      setSelectedPos(null)
      setLegalMoves([])
      setLastMove(null)
      setGameStatus('playing')
    }
    catch {
      // No moves to undo
    }
  }

  return {
    boardSnapshot,
    currentTurn,
    selectedPos,
    legalMoves,
    gameStatus,
    lastMove,
    pendingPromotion,
    isCheck,
    handleSquarePress,
    handlePromotion,
    handleUndo,
  }
}
