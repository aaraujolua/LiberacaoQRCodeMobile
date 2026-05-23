import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// 1. Importe as suas telas (ajuste os caminhos conforme sua estrutura)
import HomeScreen from './src/screens/HomeScreen'; // Exemplo de caminho
import ScannerScreen from './src/screens/ScannerScreen'; 
import HistoryScreen from './src/screens/HistoryScreen';
import ConfirmationScreen from './src/screens/ConfirmationScreen';

// 2. Defina e EXPORTE o tipo com as rotas do seu App
export type RootStackParamList = {
  Home: undefined;      // 'undefined' significa que a rota não gerencia/recebe parâmetros
  Scanner: undefined;   // Se precisasse de um ID, seria: { scannerId: string }
  History: undefined;
  Confirmation: { scannedData: string };
};

// 3. Passe o tipo criado para o createStackNavigator
const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Início' }}
        />
        <Stack.Screen 
          name="Scanner" 
          component={ScannerScreen} 
          options={{ title: 'Escanear QR Code' }}
        />
        <Stack.Screen 
          name="History" 
          component={HistoryScreen} 
          options={{ title: 'Histórico' }}
        />
        <Stack.Screen 
          name="Confirmation" 
          component={ConfirmationScreen} 
          options={{ title: 'Resultado da Leitura' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}