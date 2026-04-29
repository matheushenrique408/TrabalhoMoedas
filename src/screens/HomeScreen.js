import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, SafeAreaView, ScrollView, Image
} from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';

export default function HomeScreen({ navigation }) {
  const [cotacoes, setCotacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState('');

  // moedas com país/unidade reconhecida
  const currencyToCountry = {
    USD: 'us',
    EUR: 'eu',
    GBP: 'gb',
    ARS: 'ar',
    CAD: 'ca',
    AUD: 'au',
    JPY: 'jp',
    CHF: 'ch',
    CNY: 'cn',
    MXN: 'mx',
    BRL: 'br',
    NZD: 'nz',
    ZAR: 'za',
    SEK: 'se',
    NOK: 'no',
    DKK: 'dk',
    RUB: 'ru',
    INR: 'in',
    KRW: 'kr',
    SGD: 'sg',
    HKD: 'hk',
    TRY: 'tr',
    ILS: 'il',
    PLN: 'pl',
    THB: 'th',
    AED: 'ae',
    CLP: 'cl',
    COP: 'co',
    PYG: 'py',
    UYU: 'uy',
    PEN: 'pe',
    VES: 've',

    // sem país (ativos)
    BTC: null,
    ETH: null,
    XRP: null,
    LTC: null,
    XAU: null,
    XAG: null
  };

  // pega bandeira se existir
  const getFlagUrl = (code) => {
    const country = currencyToCountry[code];
    return country ? `https://flagcdn.com/w40/${country}.png` : null;
  };

  const fetchCotacoes = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://economia.awesomeapi.com.br/json/all');
      const data = await response.json();

      const lista = Object.values(data)
        .filter(item => item.codein === 'BRL'); // mantém tudo vs BRL

      setCotacoes(lista);

      const now = new Date();
      setLastUpdate(
        now.toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit'
        })
      );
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

  const renderPercentage = (pctChange) => {
    const value = parseFloat(pctChange);
    const isPositive = value >= 0;
    const color = isPositive ? '#2ecc71' : '#e74c3c';
    const icon = isPositive ? '▲' : '▼';

    return (
      <Text style={[styles.percentage, { color }]}>
        {icon} {Math.abs(value).toFixed(2)}%
      </Text>
    );
  };

  if (loading && cotacoes.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2B3A67" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* HEADER */}
        <View style={styles.headerBackground}>
          <Text style={styles.headerTitle}>
            Conversor de{'\n'}Moedas <Text style={styles.headerTitlePro}>Pro</Text>
          </Text>
        </View>

        {/* UPDATE CARD */}
        <View style={styles.updateCard}>
          <Text style={styles.updateTitle}>Cotação Atual</Text>
          <Text style={styles.updateSubtitle}>
            Última atualização: {lastUpdate}
          </Text>
        </View>

        {/* CARDS */}
        <View style={styles.cardsContainer}>

          {cotacoes.map((item, index) => {
            const flagUrl = getFlagUrl(item.code);
            const hasFlag = flagUrl !== null;

            return (
              <View key={index} style={styles.currencyCard}>

                {/* BANDEIRAS */}
                <View style={styles.flagsContainer}>

                  {/* origem */}
                  {hasFlag ? (
                    <Image
                      source={{ uri: flagUrl }}
                      style={styles.flagTopImg}
                    />
                  ) : (
                    <Text style={styles.noFlag}>❔</Text>
                  )}

                  {/* BRL sempre */}
                  <Image
                    source={{ uri: getFlagUrl('BRL') }}
                    style={styles.flagBottomImg}
                  />

                </View>

                {/* INFO */}
                <View style={styles.currencyInfo}>
                  <Text style={styles.currencyCode}>
                    {item.code} / BRL
                  </Text>
                  <Text style={styles.currencyName}>
                    {item.name}
                  </Text>
                </View>

                {/* VALOR */}
                <View style={styles.valueInfo}>
                  <Text style={styles.currencyValue}>
                    R$ {parseFloat(item.bid).toFixed(2)}
                  </Text>
                  {renderPercentage(item.pctChange)}
                </View>

              </View>
            );
          })}

          {/* BOTÃO */}
          <TouchableOpacity
            style={styles.updateButton}
            onPress={fetchCotacoes}
          >
            <Text style={styles.updateButtonText}>
              Atualizar Cotações
            </Text>
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* NAV */}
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

  headerBackground: {
    backgroundColor: '#2B3A67',
    paddingTop: 60,
    paddingBottom: 70,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center'
  },

  headerTitlePro: {
    fontStyle: 'italic',
    color: '#FFB870'
  },

  updateCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: -40,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 5,
  },

  updateTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  updateSubtitle: { fontSize: 12, color: '#888', marginTop: 5 },

  cardsContainer: { padding: 20 },

  currencyCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 3,
  },

  flagsContainer: {
    width: 45,
    height: 45,
    marginRight: 10,
    position: 'relative'
  },

  flagTopImg: {
    width: 26,
    height: 18,
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 3
  },

  flagBottomImg: {
    width: 26,
    height: 18,
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: 3
  },

  noFlag: {
    fontSize: 18,
    textAlign: 'center'
  },

  currencyInfo: { flex: 1 },
  currencyCode: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  currencyName: { fontSize: 12, color: '#888', marginTop: 2 },

  valueInfo: { alignItems: 'flex-end' },
  currencyValue: { fontSize: 18, fontWeight: 'bold', color: '#333' },

  percentage: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2
  },

  updateButton: {
    backgroundColor: '#529B88',
    padding: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },

  updateButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold'
  },

  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 15,
    borderTopWidth: 1,
    borderColor: '#EEE',
    justifyContent: 'space-around',
  },

  navItem: { alignItems: 'center' },
  navIconActive: { fontSize: 20, color: '#2B3A67', fontWeight: 'bold' },
  navTextActive: { fontSize: 12, color: '#2B3A67', fontWeight: 'bold', marginTop: 4 },
  navIcon: { fontSize: 20, color: '#888' },
  navText: { fontSize: 12, color: '#888', marginTop: 4 }
});
