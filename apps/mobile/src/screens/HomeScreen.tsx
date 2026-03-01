import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import React from 'react'
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { RootStackParamList } from '../../App'

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>
}

export default function HomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>♟</Text>
        <Text style={styles.title}>MetaChess</Text>
        <Text style={styles.subtitle}>
          Construisez votre armée,{'\n'}
          dominez l'échiquier
        </Text>

        <View style={styles.featureList}>
          <FeatureItem icon="⚔️" text="Choisissez vos pièces librement" />
          <FeatureItem icon="💰" text="Budget de 39 points à dépenser" />
          <FeatureItem icon="♔" text="Le Roi est toujours inclus" />
        </View>

        <TouchableOpacity
          style={styles.playButton}
          onPress={() => navigation.navigate('PieceSelection')}
          activeOpacity={0.85}
        >
          <Text style={styles.playButtonText}>Nouvelle Partie</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

function FeatureItem({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureItem}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logo: {
    fontSize: 80,
    marginBottom: 12,
  },
  title: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#F0D9B5',
    letterSpacing: 2,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#B58863',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  featureList: {
    width: '100%',
    marginBottom: 48,
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  featureIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  featureText: {
    color: '#F0D9B5',
    fontSize: 15,
    flex: 1,
  },
  playButton: {
    backgroundColor: '#B58863',
    paddingHorizontal: 56,
    paddingVertical: 18,
    borderRadius: 16,
    shadowColor: '#B58863',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  playButtonText: {
    color: '#1a1a2e',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
})
