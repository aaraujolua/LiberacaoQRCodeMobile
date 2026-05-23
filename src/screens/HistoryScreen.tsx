import React, { useState, useCallback } from 'react';

import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, Alert, Button, Platform } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { CommonActions, useFocusEffect } from '@react-navigation/native';

import { StackScreenProps } from '@react-navigation/stack';

import { RootStackParamList } from '../../App';
import { JSX } from 'react/jsx-runtime';

const STORE_KEY = '@scanned_qrcodes';

interface AccessRecord {

  id: number;

  nomeVisitante: string;

  nomeEvento: string;

  visitou: true;

  timestamp: string;

}

type HistoryScreenProps = StackScreenProps<RootStackParamList, 'History'>;

export default function HistoryScreen({ navigation }: HistoryScreenProps): JSX.Element {

  const [records, setRecords] = useState<AccessRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const isAccessRecord = (item: Partial<AccessRecord>): item is AccessRecord => {
    return (
      typeof item.id === 'number' &&
      typeof item.nomeVisitante === 'string' &&
      typeof item.nomeEvento === 'string' &&
      item.visitou === true &&
      typeof item.timestamp === 'string'
    );
  };

  const fetchRecords = async (): Promise<void> => {

    setIsLoading(true);

    try {
      const existingData = await AsyncStorage.getItem(STORE_KEY);
      const parsedData: unknown = existingData ? JSON.parse(existingData) : [];
      const dataArray: AccessRecord[] = Array.isArray(parsedData)
        ? parsedData.filter(isAccessRecord)
        : [];
      setRecords(dataArray.sort((a, b) => b.id - a.id));
    } catch (e) {

      console.error("Erro ao carregar o histórico:", e);
      setRecords([]);

    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRecords();
    }, [])

  );


  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchRecords();
  }, []);

  const resetToScanner = (): void => {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: 'Home' }, { name: 'Scanner' }],
      })
    );
  };

  const resetToHome = (): void => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      })
    );
  };

  const limparRegistros = async (): Promise<void> => {
    await AsyncStorage.removeItem(STORE_KEY);
    setRecords([]);
  };

  const confirmarLimpeza = (): void => {
    if (Platform.OS === 'web') {
      const confirmou = window.confirm(
        "Atenção: Isso removerá permanentemente a lista de presentes da base offline. Continuar?"
      );

      if (confirmou) {
        limparRegistros();
      }

      return;
    }

    Alert.alert(
      "Zerar Catraca",
      "Atenção: Isso removerá permanentemente a lista de presentes da base offline. Continuar?",
      [
        { text: "Voltar", style: "cancel" },
        {
          text: "Zerar Base",
          style: "destructive",
          onPress: limparRegistros,
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: AccessRecord }) => (
    <View style={styles.itemContainer}>
      <Text style={styles.dataHeader}>Portaria - Presença Confirmada:</Text>
      <Text style={styles.dataContent}>{item.nomeVisitante}</Text>
      <Text style={styles.eventText}>Evento: {item.nomeEvento}</Text>
      <Text style={styles.checkInText}>Status Check-in: ATIVO (visitou = true)</Text>
      <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleString()}</Text>
    </View>
  );


  if (isLoading && records.length === 0) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Carregando Histórico...</Text>
      </View>
    );
  }


  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <Button title="Escanear Novamente" color="#007bff" onPress={resetToScanner} />
        <View style={styles.actionSpacer} />
        <Button title="Voltar para Início" color="#6c757d" onPress={resetToHome} />
      </View>
      {records.length > 0 && (
        <View style={styles.clearButton}>
          <Button title="Zerar Base da Catraca" color="#dc3545" onPress={confirmarLimpeza} />
        </View>
      )}
      {records.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Nenhuma presença confirmada.</Text>
          <Text style={styles.emptySubText}>Escaneie uma credencial autorizada para começar.</Text>
        </View>
      ) : (
        <FlatList<AccessRecord>
          data={records}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  listContent: {
    padding: 10,
  },

  itemContainer: {
    backgroundColor: '#ffffff',
    padding: 15,
    marginVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  dataHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6c757d',
    marginBottom: 4,
  },

  dataContent: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007bff',
    marginBottom: 6,
  },

  eventText: {
    fontSize: 14,
    color: '#444',
  },

  checkInText: {
    color: '#28a745',
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 8,
  },

  timestamp: {
    fontSize: 12,
    color: '#6c757d',
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#007bff',
  },

  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#343a40',
  },

  emptySubText: {
    fontSize: 14,
    color: '#6c757d',
    marginTop: 5,
    textAlign: 'center',
  },

  clearButton: {
    padding: 10,
    backgroundColor: '#f5f5f5',
  },

  actions: {
    padding: 10,
    backgroundColor: '#f5f5f5',
  },

  actionSpacer: {
    height: 10,
  }
});
