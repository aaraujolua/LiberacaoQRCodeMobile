import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../App'; 
import { JSX } from 'react/jsx-runtime';

const STORE_KEY = '@scanned_qrcodes';

interface AccessCredential {
  nome?: unknown;
  evento?: unknown;
  status?: unknown;
}

interface AccessRecord {
  id: number;
  nomeVisitante: string;
  nomeEvento: string;
  visitou: true;
  timestamp: string;
}

type ConfirmationScreenProps = StackScreenProps<RootStackParamList, 'Confirmation'>;

export default function ConfirmationScreen({ route, navigation }: ConfirmationScreenProps): JSX.Element {
  const { scannedData } = route.params || { scannedData: 'Dado não disponível' }; 
  const [status, setStatus] = useState<string>('Processando...');

  const resetToRoute = (routeName: 'Home' | 'Scanner' | 'History'): void => {
    const routes = routeName === 'Home'
      ? [{ name: 'Home' as const }]
      : [{ name: 'Home' as const }, { name: routeName }];

    navigation.dispatch(
      CommonActions.reset({
        index: routes.length - 1,
        routes,
      })
    );
  };

  const storeData = async (jsonString: string): Promise<void> => {
    let credencial: AccessCredential;

    try {
      const parsedData = JSON.parse(jsonString);

      if (typeof parsedData !== 'object' || parsedData === null || Array.isArray(parsedData)) {
        setStatus('Erro Crítico: O QR Code não contém um objeto JSON válido.');
        return;
      }

      credencial = parsedData as AccessCredential;
    } catch (e) {
      console.error("Erro ao interpretar credencial:", e);
      setStatus('Erro Crítico: O QR Code não contém um objeto JSON válido.');
      return;
    }

    if (typeof credencial.nome !== 'string' || typeof credencial.evento !== 'string') {
      setStatus('Erro Crítico: O JSON deve conter os campos "nome" e "evento" como texto.');
      return;
    }

    if (credencial.status !== true) {
      setStatus(`ACESSO BARRADO! Credencial de ${credencial.nome} inativa.`);
      return;
    }

    try {
      const existingData = await AsyncStorage.getItem(STORE_KEY);
      const dataArray: AccessRecord[] = existingData ? JSON.parse(existingData) : []; 
      const newRecord: AccessRecord = {
        id: Date.now(),
        nomeVisitante: credencial.nome,
        nomeEvento: credencial.evento,
        visitou: true,
        timestamp: new Date().toISOString(),
      };

      
      dataArray.push(newRecord);
      await AsyncStorage.setItem(STORE_KEY, JSON.stringify(dataArray));
      setStatus(`ACESSO LIBERADO! Entrada registrada para ${credencial.nome}.`);
    } catch (e) {
      console.error("Erro ao guardar credencial:", e);
      setStatus('Falha ao guardar a credencial no armazenamento local.');
    }
  };

  
  useEffect(() => {
    if (scannedData) {
      storeData(scannedData);
    }
  }, [scannedData]);
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Resultado da Leitura</Text>   
      <Text style={styles.dataLabel}>Dado Lido:</Text>
      <Text style={styles.dataText}>{scannedData}</Text>    
      <View style={styles.statusBox}>
        {status === 'Processando...' && <ActivityIndicator size="small" color="#007bff" />}
        <Text style={styles.statusText}>{status}</Text>
      </View>     
      <View style={styles.spacer} />
      <Button title="Escanear Novamente" onPress={() => resetToRoute('Scanner')} color="#007bff" />
      <View style={styles.spacer} />
      <Button title="Ver Histórico" onPress={() => resetToRoute('History')} color="#28a745" />
      <View style={styles.spacer} />
      <Button title="Voltar para Início" onPress={() => resetToRoute('Home')} color="#6c757d" />
    </View>

  );

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#ffffff',
  },

  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,

  },
  dataLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },

  dataText: {
    fontSize: 16,
    marginBottom: 20,
    color: '#007bff',
  },

  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e9ecef',
    padding: 10,
    borderRadius: 5,
    marginBottom: 20,
  },
  statusText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '500',
  },
  spacer: {
    height: 12,
  }
});
