import React, { useMemo } from 'react'
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { MoveCommand } from '@/engine/moves/MoveCommand'
import type { Piece } from '@/engine/pieces/Piece'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import { Color } from '@/engine/types/enums/color'
import type { BoardPos } from '../hooks/useGame'

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const LABEL_SIZE = 18
const BOARD_SIZE = SCREEN_WIDTH - LABEL_SIZE - 8
const SQUARE_SIZE = BOARD_SIZE / 8

const COLORS = {
  lightSquare: '#F0D9B5',
  darkSquare: '#B58863',
  selectedSquare: '#F6F669',
  lastMoveSquare: 'rgba(155, 199, 0, 0.55)',
  checkSquare: 'rgba(220, 30, 30, 0.7)',
  label: '#9E7B4A',
}

const PIECE_SYMBOLS: Record<Color, Record<PieceType, string>> = {
  [Color.White]: {
    [PieceType.King]: '♔',
    [PieceType.Queen]: '♕',
    [PieceType.Rook]: '♖',
    [PieceType.Bishop]: '♗',
    [PieceType.Knight]: '♘',
    [PieceType.Pawn]: '♙',
  },
  [Color.Black]: {
    [PieceType.King]: '♚',
    [PieceType.Queen]: '♛',
    [PieceType.Rook]: '♜',
    [PieceType.Bishop]: '♝',
    [PieceType.Knight]: '♞',
    [PieceType.Pawn]: '♟',
  },
}

interface Props {
  boardSnapshot: (Piece | null)[][]
  selectedPos: BoardPos | null
  legalMoves: MoveCommand[]
  lastMove: { from: BoardPos; to: BoardPos } | null
  isCheck: boolean
  currentTurn: Color
  onSquarePress: (x: number, y: number) => void
}

export default function ChessBoard({
  boardSnapshot,
  selectedPos,
  legalMoves,
  lastMove,
  isCheck,
  currentTurn,
  onSquarePress,
}: Props) {
  const legalMoveSet = useMemo(
    () => new Set(legalMoves.map(m => `${m.to.x},${m.to.y}`)),
    [legalMoves],
  )

  const kingPos = useMemo(() => {
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const p = boardSnapshot[y][x]
        if (p?.type === PieceType.King && p.color === currentTurn)
          return { x, y }
      }
    }
    return null
  }, [boardSnapshot, currentTurn])

  return (
    <View style={styles.wrapper}>
      {/* Rank labels (left) + Board */}
      {[7, 6, 5, 4, 3, 2, 1, 0].map((y, displayRow) => (
        <View key={y} style={styles.rowWrapper}>
          {/* Rank label */}
          <Text style={styles.rankLabel}>{y + 1}</Text>

          {/* Squares */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((x) => {
            const isLight = (x + y) % 2 !== 0
            const piece = boardSnapshot[y][x]
            const isSelected = selectedPos?.x === x && selectedPos?.y === y
            const isLegalTarget = legalMoveSet.has(`${x},${y}`)
            const isLastMoveSrc = lastMove?.from.x === x && lastMove?.from.y === y
            const isLastMoveDst = lastMove?.to.x === x && lastMove?.to.y === y
            const isKingInCheck = isCheck && kingPos?.x === x && kingPos?.y === y

            let bgColor = isLight ? COLORS.lightSquare : COLORS.darkSquare
            if (isLastMoveSrc || isLastMoveDst)
              bgColor = COLORS.lastMoveSquare
            if (isSelected)
              bgColor = COLORS.selectedSquare

            return (
              <TouchableOpacity
                key={x}
                style={[styles.square, { backgroundColor: bgColor }]}
                onPress={() => onSquarePress(x, y)}
                activeOpacity={0.85}
              >
                {/* Check highlight */}
                {isKingInCheck && (
                  <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.checkSquare, borderRadius: SQUARE_SIZE / 2 }]} />
                )}

                {/* Legal move indicator */}
                {isLegalTarget && (
                  piece
                    ? (
                        <View style={styles.legalCapture} />
                      )
                    : (
                        <View style={styles.legalDot} />
                      )
                )}

                {/* Piece */}
                {piece && (
                  <Text style={[
                    styles.piece,
                    piece.color === Color.White ? styles.whitePiece : styles.blackPiece,
                  ]}
                  >
                    {PIECE_SYMBOLS[piece.color][piece.type]}
                  </Text>
                )}
              </TouchableOpacity>
            )
          })}
        </View>
      ))}

      {/* File labels (bottom) */}
      <View style={styles.fileRow}>
        <View style={{ width: LABEL_SIZE }} />
        {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(file => (
          <Text key={file} style={styles.fileLabel}>{file}</Text>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'column',
  },
  rowWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankLabel: {
    width: LABEL_SIZE,
    fontSize: 11,
    color: COLORS.label,
    textAlign: 'center',
    fontWeight: '600',
  },
  square: {
    width: SQUARE_SIZE,
    height: SQUARE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  piece: {
    fontSize: SQUARE_SIZE * 0.72,
    lineHeight: SQUARE_SIZE,
    textAlign: 'center',
  },
  whitePiece: {
    color: '#FFFFFF',
    textShadowColor: '#333',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 2,
  },
  blackPiece: {
    color: '#1a1a1a',
    textShadowColor: '#fff',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
  },
  legalDot: {
    width: SQUARE_SIZE * 0.3,
    height: SQUARE_SIZE * 0.3,
    borderRadius: SQUARE_SIZE * 0.15,
    backgroundColor: 'rgba(20, 85, 30, 0.45)',
  },
  legalCapture: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 3,
    borderColor: 'rgba(20, 85, 30, 0.55)',
    borderRadius: 2,
  },
  fileRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  fileLabel: {
    width: SQUARE_SIZE,
    fontSize: 11,
    color: COLORS.label,
    textAlign: 'center',
    fontWeight: '600',
  },
})
