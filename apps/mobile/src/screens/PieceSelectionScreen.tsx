import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React, { useState } from 'react'
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import type { RootStackParamList } from '../../App'
import PieceCountSelector from '../components/PieceCountSelector'
import { MAX_NON_PAWN_PIECES, MAX_PAWNS, PIECE_SYMBOLS, PIECE_VALUES, TOTAL_BUDGET } from '../utils/gameFactory'

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'PieceSelection'>
}

interface Selection {
  [PieceType.Queen]: number
  [PieceType.Rook]: number
  [PieceType.Bishop]: number
  [PieceType.Knight]: number
  [PieceType.Pawn]: number
}

const EMPTY_SELECTION: Selection = {
  [PieceType.Queen]: 0,
  [PieceType.Rook]: 0,
  [PieceType.Bishop]: 0,
  [PieceType.Knight]: 0,
  [PieceType.Pawn]: 0,
}

const PIECE_CONFIG = [
  { type: PieceType.Queen, label: 'Reine' },
  { type: PieceType.Rook, label: 'Tour' },
  { type: PieceType.Bishop, label: 'Fou' },
  { type: PieceType.Knight, label: 'Cavalier' },
  { type: PieceType.Pawn, label: 'Pion' },
]

function getUsedBudget(sel: Selection): number {
  return (
    sel[PieceType.Queen] * PIECE_VALUES[PieceType.Queen]
    + sel[PieceType.Rook] * PIECE_VALUES[PieceType.Rook]
    + sel[PieceType.Bishop] * PIECE_VALUES[PieceType.Bishop]
    + sel[PieceType.Knight] * PIECE_VALUES[PieceType.Knight]
    + sel[PieceType.Pawn] * PIECE_VALUES[PieceType.Pawn]
  )
}

function getNonPawnCount(sel: Selection): number {
  return sel[PieceType.Queen] + sel[PieceType.Rook] + sel[PieceType.Bishop] + sel[PieceType.Knight]
}

function getTotalCount(sel: Selection): number {
  return getNonPawnCount(sel) + sel[PieceType.Pawn]
}

function selectionToPieceTypes(sel: Selection): PieceType[] {
  const pieces: PieceType[] = [PieceType.King]
  for (let i = 0; i < sel[PieceType.Queen]; i++) pieces.push(PieceType.Queen)
  for (let i = 0; i < sel[PieceType.Rook]; i++) pieces.push(PieceType.Rook)
  for (let i = 0; i < sel[PieceType.Bishop]; i++) pieces.push(PieceType.Bishop)
  for (let i = 0; i < sel[PieceType.Knight]; i++) pieces.push(PieceType.Knight)
  for (let i = 0; i < sel[PieceType.Pawn]; i++) pieces.push(PieceType.Pawn)
  return pieces
}

export default function PieceSelectionScreen({ navigation }: Props) {
  const [phase, setPhase] = useState<'white' | 'black'>('white')
  const [whiteSelection, setWhiteSelection] = useState<Selection>({ ...EMPTY_SELECTION })
  const [selection, setSelection] = useState<Selection>({ ...EMPTY_SELECTION })

  const isWhite = phase === 'white'
  const usedBudget = getUsedBudget(selection)
  const remainingBudget = TOTAL_BUDGET - usedBudget
  const totalPieces = getTotalCount(selection)
  const nonPawnCount = getNonPawnCount(selection)
  const budgetPercent = usedBudget / TOTAL_BUDGET

  const symbols = isWhite ? PIECE_SYMBOLS.white : PIECE_SYMBOLS.black

  function canAdd(type: PieceType): boolean {
    const cost = PIECE_VALUES[type]
    if (remainingBudget < cost)
      return false
    if (totalPieces >= MAX_NON_PAWN_PIECES + MAX_PAWNS)
      return false
    if (type === PieceType.Pawn)
      return selection[PieceType.Pawn] < MAX_PAWNS
    return nonPawnCount < MAX_NON_PAWN_PIECES
  }

  function handleAdd(type: PieceType) {
    if (!canAdd(type))
      return
    setSelection(prev => ({ ...prev, [type]: prev[type] + 1 }))
  }

  function handleRemove(type: PieceType) {
    if (selection[type] <= 0)
      return
    setSelection(prev => ({ ...prev, [type]: prev[type] - 1 }))
  }

  function handleConfirm() {
    if (isWhite) {
      setWhiteSelection({ ...selection })
      setSelection({ ...EMPTY_SELECTION })
      setPhase('black')
    }
    else {
      const whitePieces = selectionToPieceTypes(whiteSelection)
      const blackPieces = selectionToPieceTypes(selection)
      navigation.navigate('Game', { whitePieces, blackPieces })
    }
  }

  // Build army preview text
  const armyPreview = [
    isWhite ? PIECE_SYMBOLS.white[PieceType.King] : PIECE_SYMBOLS.black[PieceType.King],
    ...PIECE_CONFIG.flatMap(c => Array(selection[c.type]).fill(symbols[c.type])),
  ].join(' ')

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.stepIndicator}>
          <View style={[styles.stepDot, isWhite && styles.stepDotActive]} />
          <View style={styles.stepLine} />
          <View style={[styles.stepDot, !isWhite && styles.stepDotActive]} />
        </View>
        <Text style={styles.phaseTitle}>
          {isWhite ? '♔ Joueur Blanc' : '♚ Joueur Noir'}
        </Text>
        <Text style={styles.phaseSubtitle}>Choisissez vos pièces</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Budget bar */}
        <View style={styles.budgetContainer}>
          <View style={styles.budgetHeader}>
            <Text style={styles.budgetLabel}>Budget</Text>
            <Text style={styles.budgetValue}>
              <Text style={styles.budgetUsed}>{usedBudget}</Text>
              <Text style={styles.budgetTotal}> / {TOTAL_BUDGET} pts</Text>
            </Text>
          </View>
          <View style={styles.budgetBar}>
            <View style={[styles.budgetFill, { width: `${budgetPercent * 100}%` }]} />
          </View>
        </View>

        {/* Piece selectors */}
        <View style={styles.sectionLabel}>
          <Text style={styles.sectionTitle}>Pièces disponibles</Text>
        </View>

        {PIECE_CONFIG.map(({ type, label }) => (
          <PieceCountSelector
            key={type}
            symbol={symbols[type]}
            label={label}
            cost={PIECE_VALUES[type]}
            count={selection[type]}
            canAdd={canAdd(type)}
            canRemove={selection[type] > 0}
            isWhitePlayer={isWhite}
            onAdd={() => handleAdd(type)}
            onRemove={() => handleRemove(type)}
          />
        ))}

        {/* King (mandatory) */}
        <View style={styles.kingRow}>
          <Text style={[styles.kingSymbol, isWhite ? styles.whiteSymbol : styles.blackSymbol]}>
            {symbols[PieceType.King]}
          </Text>
          <View style={styles.kingInfo}>
            <Text style={styles.kingLabel}>Roi</Text>
            <Text style={styles.kingNote}>Inclus obligatoirement</Text>
          </View>
          <View style={styles.kingBadge}>
            <Text style={styles.kingBadgeText}>✓</Text>
          </View>
        </View>

        {/* Army preview */}
        {totalPieces > 0 && (
          <View style={styles.previewContainer}>
            <Text style={styles.previewLabel}>Votre armée ({totalPieces + 1} pièces)</Text>
            <Text style={styles.previewPieces}>{armyPreview}</Text>
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Confirm button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.confirmButton, totalPieces === 0 && styles.confirmButtonDisabled]}
          onPress={handleConfirm}
          disabled={totalPieces === 0}
          activeOpacity={0.85}
        >
          <Text style={styles.confirmButtonText}>
            {isWhite ? 'Confirmer → Joueur Noir' : 'Commencer la Partie ▶'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(181,136,99,0.2)',
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(181,136,99,0.3)',
  },
  stepDotActive: {
    backgroundColor: '#B58863',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(181,136,99,0.3)',
    marginHorizontal: 8,
  },
  phaseTitle: {
    color: '#F0D9B5',
    fontSize: 24,
    fontWeight: 'bold',
  },
  phaseSubtitle: {
    color: '#B58863',
    fontSize: 14,
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  budgetContainer: {
    marginBottom: 20,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  budgetLabel: {
    color: '#B58863',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  budgetValue: {
    fontSize: 16,
  },
  budgetUsed: {
    color: '#F0D9B5',
    fontWeight: 'bold',
    fontSize: 18,
  },
  budgetTotal: {
    color: '#B58863',
    fontSize: 14,
  },
  budgetBar: {
    height: 8,
    backgroundColor: 'rgba(181,136,99,0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  budgetFill: {
    height: '100%',
    backgroundColor: '#B58863',
    borderRadius: 4,
  },
  sectionLabel: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#B58863',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  kingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(181,136,99,0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(181,136,99,0.3)',
    marginBottom: 16,
  },
  kingSymbol: {
    fontSize: 36,
    width: 48,
    textAlign: 'center',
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
  kingInfo: {
    flex: 1,
    marginLeft: 12,
  },
  kingLabel: {
    color: '#F0D9B5',
    fontSize: 16,
    fontWeight: '600',
  },
  kingNote: {
    color: '#B58863',
    fontSize: 13,
    marginTop: 2,
  },
  kingBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#B58863',
    justifyContent: 'center',
    alignItems: 'center',
  },
  kingBadgeText: {
    color: '#1a1a2e',
    fontSize: 14,
    fontWeight: 'bold',
  },
  previewContainer: {
    backgroundColor: 'rgba(240,217,181,0.08)',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  previewLabel: {
    color: '#B58863',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  previewPieces: {
    color: '#F0D9B5',
    fontSize: 28,
    letterSpacing: 4,
    lineHeight: 40,
  },
  footer: {
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(181,136,99,0.2)',
  },
  confirmButton: {
    backgroundColor: '#B58863',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#B58863',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  confirmButtonDisabled: {
    backgroundColor: 'rgba(181,136,99,0.3)',
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmButtonText: {
    color: '#1a1a2e',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
})
