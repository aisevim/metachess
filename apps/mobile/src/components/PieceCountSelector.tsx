import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

interface Props {
  symbol: string
  label: string
  cost: number
  count: number
  canAdd: boolean
  canRemove: boolean
  isWhitePlayer: boolean
  onAdd: () => void
  onRemove: () => void
}

export default function PieceCountSelector({
  symbol,
  label,
  cost,
  count,
  canAdd,
  canRemove,
  isWhitePlayer,
  onAdd,
  onRemove,
}: Props) {
  const pieceColor = isWhitePlayer ? '#FFFFFF' : '#1a1a1a'
  const pieceShadow = isWhitePlayer ? '#555' : '#ccc'

  return (
    <View style={styles.row}>
      <Text style={[styles.symbol, { color: pieceColor, textShadowColor: pieceShadow }]}>
        {symbol}
      </Text>

      <View style={styles.info}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.cost}>{cost} pt{cost > 1 ? 's' : ''}</Text>
      </View>

      <View style={styles.counter}>
        <TouchableOpacity
          style={[styles.btn, !canRemove && styles.btnDisabled]}
          onPress={onRemove}
          disabled={!canRemove}
          activeOpacity={0.7}
        >
          <Text style={[styles.btnText, !canRemove && styles.btnTextDisabled]}>−</Text>
        </TouchableOpacity>

        <Text style={styles.count}>{count}</Text>

        <TouchableOpacity
          style={[styles.btn, !canAdd && styles.btnDisabled]}
          onPress={onAdd}
          disabled={!canAdd}
          activeOpacity={0.7}
        >
          <Text style={[styles.btnText, !canAdd && styles.btnTextDisabled]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    marginBottom: 8,
  },
  symbol: {
    fontSize: 36,
    width: 48,
    textAlign: 'center',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  label: {
    color: '#F0D9B5',
    fontSize: 16,
    fontWeight: '600',
  },
  cost: {
    color: '#B58863',
    fontSize: 13,
    marginTop: 2,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#B58863',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnDisabled: {
    backgroundColor: 'rgba(181, 136, 99, 0.3)',
  },
  btnText: {
    color: '#1a1a2e',
    fontSize: 22,
    fontWeight: 'bold',
    lineHeight: 26,
  },
  btnTextDisabled: {
    color: 'rgba(26, 26, 46, 0.5)',
  },
  count: {
    color: '#F0D9B5',
    fontSize: 20,
    fontWeight: 'bold',
    width: 32,
    textAlign: 'center',
  },
})
