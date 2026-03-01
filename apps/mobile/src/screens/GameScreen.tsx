import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import type { RouteProp } from '@react-navigation/native'
import React, { useRef } from 'react'
import {
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { Color } from '@/engine/types/enums/color'
import type { RootStackParamList } from '../../App'
import ChessBoard from '../components/ChessBoard'
import PromotionModal from '../components/PromotionModal'
import { useGame } from '../hooks/useGame'
import { PIECE_SYMBOLS, createCustomGame } from '../utils/gameFactory'
import { PieceType } from '@/engine/pieces/enums/PieceType'

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Game'>
  route: RouteProp<RootStackParamList, 'Game'>
}

export default function GameScreen({ navigation, route }: Props) {
  const { whitePieces, blackPieces } = route.params

  const gameRef = useRef(createCustomGame(whitePieces, blackPieces))

  const {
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
  } = useGame(gameRef.current)

  const isWhiteTurn = currentTurn === Color.White
  const turnSymbol = isWhiteTurn
    ? PIECE_SYMBOLS.white[PieceType.King]
    : PIECE_SYMBOLS.black[PieceType.King]

  const turnLabel = isWhiteTurn ? 'Joueur Blanc' : 'Joueur Noir'

  let statusText = ''
  if (isCheck && gameStatus === 'playing')
    statusText = '⚠ Échec !'
  else if (gameStatus === 'checkmate')
    statusText = 'Échec et mat !'
  else if (gameStatus === 'stalemate')
    statusText = 'Pat !'
  else if (gameStatus === 'draw')
    statusText = 'Nulle !'

  const winner = gameStatus === 'checkmate'
    ? (isWhiteTurn ? 'Joueur Noir' : 'Joueur Blanc')
    : null

  return (
    <SafeAreaView style={styles.container}>
      {/* Turn indicator */}
      <View style={styles.header}>
        <View style={[styles.turnBadge, isWhiteTurn ? styles.whiteTurn : styles.blackTurn]}>
          <Text style={[styles.turnSymbol, isWhiteTurn ? styles.whitePieceText : styles.blackPieceText]}>
            {turnSymbol}
          </Text>
          <View>
            <Text style={[styles.turnLabel, isWhiteTurn ? styles.whiteLabelText : styles.blackLabelText]}>
              {turnLabel}
            </Text>
            {statusText !== '' && (
              <Text style={[styles.statusLabel, isCheck ? styles.checkText : styles.infoText]}>
                {statusText}
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity style={styles.undoBtn} onPress={handleUndo} activeOpacity={0.7}>
          <Text style={styles.undoBtnText}>↩ Annuler</Text>
        </TouchableOpacity>
      </View>

      {/* Chess board */}
      <View style={styles.boardContainer}>
        <ChessBoard
          boardSnapshot={boardSnapshot}
          selectedPos={selectedPos}
          legalMoves={legalMoves}
          lastMove={lastMove}
          isCheck={isCheck}
          currentTurn={currentTurn}
          onSquarePress={handleSquarePress}
        />
      </View>

      {/* Promotion modal */}
      <PromotionModal
        visible={pendingPromotion !== null}
        color={currentTurn}
        onSelect={handlePromotion}
      />

      {/* Game over modal */}
      <Modal visible={gameStatus !== 'playing'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalEmoji}>
              {gameStatus === 'checkmate' ? '♚' : '🤝'}
            </Text>

            {winner
              ? (
                  <>
                    <Text style={styles.modalTitle}>Victoire !</Text>
                    <Text style={styles.modalMessage}>{winner} remporte la partie</Text>
                  </>
                )
              : (
                  <>
                    <Text style={styles.modalTitle}>{statusText}</Text>
                    <Text style={styles.modalMessage}>La partie est nulle</Text>
                  </>
                )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalBtnPrimary}
                onPress={() => navigation.navigate('PieceSelection')}
                activeOpacity={0.85}
              >
                <Text style={styles.modalBtnPrimaryText}>Nouvelle Partie</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalBtnSecondary}
                onPress={() => navigation.navigate('Home')}
                activeOpacity={0.85}
              >
                <Text style={styles.modalBtnSecondaryText}>Accueil</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(181,136,99,0.2)',
  },
  turnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 10,
  },
  whiteTurn: {
    backgroundColor: 'rgba(240,217,181,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(240,217,181,0.3)',
  },
  blackTurn: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(181,136,99,0.3)',
  },
  turnSymbol: {
    fontSize: 30,
  },
  whitePieceText: {
    color: '#FFFFFF',
    textShadowColor: '#555',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  blackPieceText: {
    color: '#1a1a1a',
    textShadowColor: '#fff',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  turnLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  whiteLabelText: {
    color: '#F0D9B5',
  },
  blackLabelText: {
    color: '#B58863',
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  checkText: {
    color: '#FF6B6B',
  },
  infoText: {
    color: '#B58863',
  },
  undoBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(181,136,99,0.4)',
  },
  undoBtnText: {
    color: '#B58863',
    fontSize: 14,
    fontWeight: '600',
  },
  boardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingLeft: 4,
  },
  // Game over modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    backgroundColor: '#1a1a2e',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#B58863',
  },
  modalEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  modalTitle: {
    color: '#F0D9B5',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalMessage: {
    color: '#B58863',
    fontSize: 16,
    marginBottom: 32,
    textAlign: 'center',
  },
  modalButtons: {
    width: '100%',
    gap: 12,
  },
  modalBtnPrimary: {
    backgroundColor: '#B58863',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  modalBtnPrimaryText: {
    color: '#1a1a2e',
    fontSize: 17,
    fontWeight: 'bold',
  },
  modalBtnSecondary: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(181,136,99,0.4)',
  },
  modalBtnSecondaryText: {
    color: '#B58863',
    fontSize: 17,
    fontWeight: '600',
  },
})
