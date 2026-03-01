import React from 'react'
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import { Color } from '@/engine/types/enums/color'
import { PIECE_SYMBOLS } from '../utils/gameFactory'

interface Props {
  visible: boolean
  color: Color
  onSelect: (piece: PieceType) => void
}

const PROMOTION_PIECES = [PieceType.Queen, PieceType.Rook, PieceType.Bishop, PieceType.Knight]
const PROMOTION_LABELS: Record<PieceType, string> = {
  [PieceType.Queen]: 'Reine',
  [PieceType.Rook]: 'Tour',
  [PieceType.Bishop]: 'Fou',
  [PieceType.Knight]: 'Cavalier',
  [PieceType.King]: 'Roi',
  [PieceType.Pawn]: 'Pion',
}

export default function PromotionModal({ visible, color, onSelect }: Props) {
  const symbols = color === Color.White ? PIECE_SYMBOLS.white : PIECE_SYMBOLS.black

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Promotion du Pion</Text>
          <Text style={styles.subtitle}>Choisissez la pièce</Text>

          <View style={styles.piecesRow}>
            {PROMOTION_PIECES.map(type => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.pieceBtn,
                  { backgroundColor: type === PieceType.Queen ? '#B58863' : 'rgba(181,136,99,0.3)' },
                ]}
                onPress={() => onSelect(type)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.pieceSymbol,
                  color === Color.White ? styles.whiteSymbol : styles.blackSymbol,
                ]}
                >
                  {symbols[type]}
                </Text>
                <Text style={styles.pieceLabel}>{PROMOTION_LABELS[type]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B58863',
  },
  title: {
    color: '#F0D9B5',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    color: '#B58863',
    fontSize: 14,
    marginBottom: 24,
  },
  piecesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pieceBtn: {
    flex: 1,
    aspectRatio: 0.8,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
  },
  pieceSymbol: {
    fontSize: 40,
    marginBottom: 6,
  },
  whiteSymbol: {
    color: '#FFFFFF',
    textShadowColor: '#333',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  blackSymbol: {
    color: '#1a1a1a',
    textShadowColor: '#ccc',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  pieceLabel: {
    color: '#F0D9B5',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
})
