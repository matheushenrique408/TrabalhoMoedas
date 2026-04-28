import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';

export default function HomeScreen({ navigation }) {
  const [cotacoes, setCotacoes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState('');

  const fetchCotacoes = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL');
      const data = await response.json();
      setCotacoes(data);
      
      const now = new Date();
      // Formata a hora no estilo "10:35 AM"
      setLastUpdate(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    } catch (error) {
      console.error("Erro ao buscar cotações:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCotacoes();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigation.replace('Login');
  };

  // Função auxiliar para renderizar a variação (positiva/negativa)
  const renderPercentage = (pctChange) => {
    const value = parseFloat(pctChange);
    const isPositive = value >= 0;
    const color = isPositive ? '#2ecc71' : '#e74c3c'; // Verde ou Vermelho
    const icon = isPositive ? '▲' : '▼';
    
    return (
      <Text style={[styles.percentage, { color }]}>
        {icon} {Math.abs(value).toFixed(2)}%
      </Text>
    );
  };

  if (loading && !cotacoes) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2B3A67" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Cabeçalho Azul */}
        <View style={styles.headerBackground}>
          <Text style={styles.headerTitle}>
            Conversor de{'\n'}Moedas <Text style={styles.headerTitlePro}>Pro</Text>
          </Text>
        </View>

        {/* Cartão de Última Atualização (Sobreposto) */}
        <View style={styles.updateCard}>
          <Text style={styles.updateTitle}>Cotação Atual</Text>
          <Text style={styles.updateSubtitle}>Última atualização: {lastUpdate}</Text>
        </View>

        {/* Lista de Moedas */}
        <View style={styles.cardsContainer}>
          
          {/* Cartão Dólar */}
          <View style={styles.currencyCard}>
            <View style={styles.flagsContainer}>
              <Text style={styles.flagTop}>🇺🇸</Text>
              <Text style={styles.flagBottom}>🇧🇷</Text>
            </View>
            <View style={styles.currencyInfo}>
              <Text style={styles.currencyCode}>USD / BRL</Text>
              <Text style={styles.currencyName}>1 Dólar Americano</Text>
            </View>
            <View style={styles.valueInfo}>
              <Text style={styles.currencyValue}>
                R$ {parseFloat(cotacoes?.USDBRL?.bid).toFixed(2)}
              </Text>
              {renderPercentage(cotacoes?.USDBRL?.pctChange)}
            </View>
          </View>

          {/* Cartão Euro */}
          <View style={styles.currencyCard}>
            <View style={styles.flagsContainer}>
              <Text style={styles.flagTop}>🇪🇺</Text>
              <Text style={styles.flagBottom}>🇧🇷</Text>
            </View>
            <View style={styles.currencyInfo}>
              <Text style={styles.currencyCode}>EUR / BRL</Text>
              <Text style={styles.currencyName}>1 Euro</Text>
            </View>
            <View style={styles.valueInfo}>
              <Text style={styles.currencyValue}>
                R$ {parseFloat(cotacoes?.EURBRL?.bid).toFixed(2)}
              </Text>
              {renderPercentage(cotacoes?.EURBRL?.pctChange)}
            </View>
          </View>

          {/* Botão de Atualizar */}
          <TouchableOpacity style={styles.updateButton} onPress={fetchCotacoes}>
            <Text style={styles.updateButtonText}>Atualizar Cotações</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* Barra de Navegação Inferior (Mock) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIconActive}>$</Text>
          <Text style={styles.navTextActive}>Cotações</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={handleLogout}>
          <Text style={styles.navIcon}>🚪</Text>
          <Text style={styles.navText}>Sair</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 100 },
  
  // Cabeçalho
  headerBackground: {
    backgroundColor: '#2B3A67',
    paddingTop: 60,
    paddingBottom: 70,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    alignItems: 'center',
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFF', textAlign: 'center' },
  headerTitlePro: { fontStyle: 'italic', color: '#FFB870' }, // Tom laranja claro para o "Pro"

  // Cartão Sobreposto
  updateCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: -40, // Puxa o cartão para cima do cabeçalho
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 5,
  },
  updateTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  updateSubtitle: { fontSize: 12, color: '#888', marginTop: 5 },

  // Container dos Cartões
  cardsContainer: { padding: 20 },
  
  currencyCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 3,
  },
  
  // Lógica para simular as bandeiras sobrepostas
  flagsContainer: { width: 45, height: 45, marginRight: 10, position: 'relative' },
  flagTop: { fontSize: 24, position: 'absolute', top: 0, left: 0, zIndex: 2 },
  flagBottom: { fontSize: 24, position: 'absolute', bottom: 0, right: 0, zIndex: 1 },
  
  currencyInfo: { flex: 1 },
  currencyCode: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  currencyName: { fontSize: 12, color: '#888', marginTop: 2 },
  
  valueInfo: { alignItems: 'flex-end' },
  currencyValue: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  percentage: { fontSize: 12, fontWeight: 'bold', marginTop: 2 },

  // Botão
  updateButton: {
    backgroundColor: '#529B88', // Verde água da imagem
    padding: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#529B88', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 4,
  },
  updateButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

  // Navegação Inferior
  bottomNav: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 15,
    borderTopWidth: 1, borderColor: '#EEE',
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  navItem: { alignItems: 'center' },
  navIconActive: { fontSize: 20, color: '#2B3A67', fontWeight: 'bold' },
  navTextActive: { fontSize: 12, color: '#2B3A67', fontWeight: 'bold', marginTop: 4 },
  navIcon: { fontSize: 20, color: '#888' },
  navText: { fontSize: 12, color: '#888', marginTop: 4 }
});