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
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6'
  },

  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },

  scrollContent: {
    paddingBottom: 110
  },

  headerBackground: {
    backgroundColor: '#1F2937',
    paddingTop: 65,
    paddingBottom: 55,
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: '#F9FAFB',
    letterSpacing: 0.4,
    textAlign: 'center'
  },

  headerTitlePro: {
    fontStyle: 'italic',
    color: '#cc3e16'
  },

  updateCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -30,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center'
  },

  updateTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827'
  },

  updateSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 3
  },

  cardsContainer: {
    padding: 16
  },

  currencyCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
    alignItems: 'center'
  },

  flagsContainer: {
    width: 40,
    height: 40,
    marginRight: 12,
    position: 'relative'
  },

  flagTopImg: {
    width: 22,
    height: 15,
    position: 'absolute',
    top: 0,
    left: 0
  },

  flagBottomImg: {
    width: 22,
    height: 15,
    position: 'absolute',
    bottom: 0,
    right: 0
  },

  noFlag: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center'
  },

  currencyInfo: {
    flex: 1
  },

  currencyCode: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827'
  },

  currencyName: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2
  },

  valueInfo: {
    alignItems: 'flex-end'
  },

  currencyValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827'
  },

  percentage: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
    overflow: 'hidden'
  },

  updateButton: {
    backgroundColor: '#111827',
    padding: 13,
    alignItems: 'center',
    marginTop: 10
  },

  updateButtonText: {
    color: '#F9FAFB',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3
  },

  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'space-around'
  },

  navItem: {
    alignItems: 'center'
  },

  navIconActive: {
    fontSize: 18,
    color: '#111827',
    fontWeight: '700'
  },

  navTextActive: {
    fontSize: 10,
    color: '#111827',
    fontWeight: '600',
    marginTop: 2
  },

  navIcon: {
    fontSize: 18,
    color: '#9CA3AF'
  },

  navText: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2
  }
});
