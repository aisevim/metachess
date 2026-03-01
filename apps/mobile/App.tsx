import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import { PieceType } from '@/engine/pieces/enums/PieceType'
import GameScreen from './src/screens/GameScreen'
import HomeScreen from './src/screens/HomeScreen'
import PieceSelectionScreen from './src/screens/PieceSelectionScreen'

export type RootStackParamList = {
  Home: undefined
  PieceSelection: undefined
  Game: {
    whitePieces: PieceType[]
    blackPieces: PieceType[]
  }
}

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="PieceSelection" component={PieceSelectionScreen} />
        <Stack.Screen name="Game" component={GameScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
