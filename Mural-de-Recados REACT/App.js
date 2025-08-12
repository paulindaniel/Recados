import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { mainStyles as s, cardStyles as cs, modalStyles as ms } from './style';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';

const API_URL = 'https://api-mural.onrender.com/recados';

const RecadoCard = ({ recado }) => {
  const formatarData = (isoString) => new Date(isoString).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

  return (
    <View style={cs.recado}>
      <LinearGradient colors={['#dcd1f3', '#c5b2e8']} style={cs.titleBar}>
        <Text style={cs.autor}>{recado.autor}</Text>
        <View style={cs.windowControls}>
          <View style={cs.controlButton}><Text style={cs.controlButtonText}>_</Text></View>
          <View style={cs.controlButton}><Text style={cs.controlButtonText}>□</Text></View>
          <View style={[cs.controlButton, cs.controlButtonClose]}><Text style={[cs.controlButtonText, cs.controlButtonTextClose]}>×</Text></View>
        </View>
      </LinearGradient>
      <View style={cs.menuBar}><Text style={cs.menuBarText}>File  Edit  Help</Text></View>
      <View style={cs.recadoBody}>
        <Text style={cs.mensagem}>{recado.mensagem}</Text>
        <Text style={cs.data}>{formatarData(recado.data_criacao)}</Text>
      </View>
    </View>
  );
};

export default function App() {
  const [recadosData, setRecadosData] = useState([]);
  const [filteredRecados, setFilteredRecados] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [autorInput, setAutorInput] = useState('');
  const [mensagemInput, setMensagemInput] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const buscarRecados = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setRecadosData(data);
      setFilteredRecados(data);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar os recados.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    buscarRecados();
  }, [buscarRecados]);

  const filtrarRecados = (text) => {
    setSearchTerm(text);
    if (!text) {
      setFilteredRecados(recadosData);
    } else {
      const termo = text.toLowerCase();
      const filtrados = recadosData.filter(r =>
        r.autor.toLowerCase().includes(termo) ||
        r.mensagem.toLowerCase().includes(termo)
      );
      setFilteredRecados(filtrados);
    }
  };

  const handlePostarRecado = async () => {
    if (!autorInput.trim() || !mensagemInput.trim()) {
      return Alert.alert("Atenção", "Preencha todos os campos.");
    }
    setIsPosting(true);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autor: autorInput, mensagem: mensagemInput }),
      });
      setIsModalVisible(false);
      setAutorInput('');
      setMensagemInput('');
      buscarRecados();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível postar o recado.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.mainHeader}>
        <Text style={s.headerTitle}>Mural de Recados</Text>
      </View>

      <View style={s.searchContainer}>
        <TextInput
          style={s.searchInput}
          placeholder="Buscar por autor ou mensagem..."
          value={searchTerm}
          onChangeText={filtrarRecados}
        />
        <TouchableOpacity style={s.searchButton}>
          <Feather name="search" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#512da8" />
      ) : (
        <FlatList
          data={filteredRecados}
          renderItem={({ item }) => <RecadoCard recado={item} />}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={s.muralContainer}
          onRefresh={buscarRecados}
          refreshing={isLoading}
        />
      )}

      <TouchableOpacity style={s.floatingButton} onPress={() => setIsModalVisible(true)}>
        <Text style={s.floatingButtonText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={ms.modalOverlay}>
          <View style={ms.modalContent}>
            <TouchableOpacity style={ms.closeButton} onPress={() => setIsModalVisible(false)}>
              <Feather name="x" size={28} color="#aaa" />
            </TouchableOpacity>

            <Text style={ms.formTitle}>Adicionar Novo Recado</Text>
            <View style={ms.form}>
              <TextInput
                style={ms.formInput}
                placeholder="Seu nome"
                value={autorInput}
                onChangeText={setAutorInput}
              />
              <TextInput
                style={[ms.formInput, { height: 100, textAlignVertical: 'top' }]}
                placeholder="Sua mensagem"
                value={mensagemInput}
                onChangeText={setMensagemInput}
                multiline
              />
              <TouchableOpacity style={ms.formButton} onPress={handlePostarRecado} disabled={isPosting}>
                {isPosting ? <ActivityIndicator color="#fff" /> : <Text style={ms.formButtonText}>Publicar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}