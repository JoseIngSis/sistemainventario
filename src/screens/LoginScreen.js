import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { authAPI } from '../services/api';
import Storage from '../utils/storage';

const LoginScreen = ({ navigation }) => {
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('password');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Por favor ingresa usuario y contraseña');
            return;
        }

        setLoading(true);
        try {
            const response = await authAPI.login(username, password);
            
            // Guardar token de forma persistente
            await Storage.setItem('token', response.data.token);
            global.token = response.data.token;
            
            Alert.alert('Éxito', 'Login exitoso');
            
            // Navegar a Products
            navigation.reset({
                index: 0,
                routes: [{ name: 'Products' }],
            });
        } catch (error) {
            console.log('Login error:', error);
            let errorMessage = 'Error de conexión. Verifica tu backend.';
            
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.code === 'NETWORK_ERROR') {
                errorMessage = 'No se puede conectar al servidor. Verifica que el backend esté corriendo.';
            }
            
            Alert.alert('Error', errorMessage);
        } finally {
            setLoading(false);
        }
    };


    return (
        <KeyboardAvoidingView 
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.content}>
                <Text style={styles.title}>📦 Sistema de Inventario</Text>
                <Text style={styles.subtitle}>Inicia sesión para continuar</Text>
                
                <TextInput
                    style={styles.input}
                    placeholder="Usuario"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                />
                
                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    editable={!loading}
                />
                
                <TouchableOpacity 
                    style={[styles.button, loading && styles.buttonDisabled]} 
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Iniciar Sesión</Text>
                    )}
                </TouchableOpacity>

                <View style={styles.demoSection}>
                    <Text style={styles.demoTitle}>Credenciales de prueba:</Text>
                    <Text style={styles.demoText}>Usuario: admin</Text>
                    <Text style={styles.demoText}>Contraseña: password</Text>
                </View>

                <Text style={styles.note}>
                    💡 Asegúrate de que el backend esté corriendo en puerto 5000
                </Text>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
        color: '#333',
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 40,
        color: '#666',
    },
    input: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#ddd',
        fontSize: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    buttonDisabled: {
        backgroundColor: '#ccc',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    demoSection: {
        marginTop: 30,
        padding: 15,
        backgroundColor: '#e3f2fd',
        borderRadius: 10,
        borderLeftWidth: 4,
        borderLeftColor: '#2196F3',
    },
    demoTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#1976D2',
    },
    demoText: {
        fontSize: 14,
        color: '#333',
        marginBottom: 2,
    },
    note: {
        textAlign: 'center',
        marginTop: 20,
        color: '#666',
        fontStyle: 'italic',
        fontSize: 12,
    },
});

export default LoginScreen;