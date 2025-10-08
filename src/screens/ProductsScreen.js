import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Alert,
    TextInput,
    Modal,
    RefreshControl,
    ActivityIndicator
} from 'react-native';
import { productsAPI } from '../services/api';

const ProductsScreen = ({ navigation }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        cantidad: '',
        categoria: ''
    });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const response = await productsAPI.getProducts();
            setProducts(response.data);
        } catch (error) {
            console.log('Error loading products:', error);
            Alert.alert('Error', 'No se pudieron cargar los productos. Verifica tu conexión.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        loadProducts();
    };

    const handleSubmit = async () => {
        // Validaciones básicas
        if (!formData.nombre.trim()) {
            Alert.alert('Error', 'El nombre es requerido');
            return;
        }

        try {
            const productData = {
                ...formData,
                precio: parseFloat(formData.precio) || 0,
                cantidad: parseInt(formData.cantidad) || 0
            };

            if (editingProduct) {
                await productsAPI.updateProduct(editingProduct.id, productData);
                Alert.alert('Éxito', 'Producto actualizado correctamente');
            } else {
                await productsAPI.createProduct(productData);
                Alert.alert('Éxito', 'Producto creado correctamente');
            }
            
            setModalVisible(false);
            resetForm();
            loadProducts();
        } catch (error) {
            console.log('Error saving product:', error);
            Alert.alert('Error', 'No se pudo guardar el producto');
        }
    };

    const handleDelete = (product) => {
    Alert.alert(
        'Confirmar Eliminación',
        `¿Estás seguro de eliminar "${product.nombre}"?`,
        [
            { text: 'Cancelar', style: 'cancel' },
            { 
                text: 'Eliminar', 
                style: 'destructive',
                onPress: async () => {
                    try {
                        console.log('Eliminando producto ID:', product.id);
                        
                        const response = await productsAPI.deleteProduct(product.id);
                        console.log('Respuesta de eliminación:', response);
                        
                        Alert.alert('Éxito', 'Producto eliminado correctamente');
                        
                        // Recargar la lista
                        await loadProducts();
                    } catch (error) {
                        console.log('Error completo al eliminar:', error);
                        console.log('Response data:', error.response?.data);
                        console.log('Response status:', error.response?.status);
                        
                        let errorMessage = 'No se pudo eliminar el producto';
                        
                        if (error.response?.status === 401) {
                            errorMessage = 'Sesión expirada. Por favor inicia sesión nuevamente.';
                            // Redirigir al login
                            navigation.reset({
                                index: 0,
                                routes: [{ name: 'Login' }],
                            });
                        } else if (error.response?.data?.message) {
                            errorMessage = error.response.data.message;
                        }
                        
                        Alert.alert('Error', errorMessage);
                    }
                }
            }
        ]
    );
};

    const resetForm = () => {
        setFormData({
            nombre: '',
            descripcion: '',
            precio: '',
            cantidad: '',
            categoria: ''
        });
        setEditingProduct(null);
    };

    const openEditModal = (product) => {
        setFormData({
            nombre: product.nombre,
            descripcion: product.descripcion || '',
            precio: product.precio.toString(),
            cantidad: product.cantidad.toString(),
            categoria: product.categoria || ''
        });
        setEditingProduct(product);
        setModalVisible(true);
    };

    const renderProduct = ({ item }) => (
        <View style={styles.productCard}>
            <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.nombre}</Text>
                {item.descripcion ? (
                    <Text style={styles.productDescription}>{item.descripcion}</Text>
                ) : null}
                <Text style={styles.productDetails}>
                    💰 ${parseFloat(item.precio).toFixed(2)} | 📦 {item.cantidad} unidades
                </Text>
                {item.categoria ? (
                    <Text style={styles.productCategory}>🏷️ {item.categoria}</Text>
                ) : null}
            </View>
            <View style={styles.productActions}>
                <TouchableOpacity 
                    style={styles.editButton}
                    onPress={() => openEditModal(item)}
                >
                    <Text style={styles.buttonText}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item)}
                >
                    <Text style={styles.buttonText}>🗑️</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Cargando productos...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>📦 Inventario</Text>
                <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => {
                        resetForm();
                        setModalVisible(true);
                    }}
                >
                    <Text style={styles.addButtonText}>+ Agregar</Text>
                </TouchableOpacity>
            </View>

            {/* Lista de productos */}
            <FlatList
                data={products}
                renderItem={renderProduct}
                keyExtractor={item => item.id.toString()}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={['#007AFF']}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateText}>No hay productos</Text>
                        <Text style={styles.emptyStateSubtext}>
                            Presiona "+ Agregar" para crear el primer producto
                        </Text>
                    </View>
                }
                contentContainerStyle={products.length === 0 && styles.emptyList}
            />

            {/* Modal para agregar/editar */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>
                            {editingProduct ? '✏️ Editar Producto' : '➕ Nuevo Producto'}
                        </Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Nombre del producto *"
                            value={formData.nombre}
                            onChangeText={(text) => setFormData({...formData, nombre: text})}
                        />
                        
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Descripción"
                            value={formData.descripcion}
                            onChangeText={(text) => setFormData({...formData, descripcion: text})}
                            multiline
                            numberOfLines={3}
                        />
                        
                        <View style={styles.row}>
                            <TextInput
                                style={[styles.input, styles.halfInput]}
                                placeholder="Precio"
                                value={formData.precio}
                                onChangeText={(text) => setFormData({...formData, precio: text})}
                                keyboardType="decimal-pad"
                            />
                            
                            <TextInput
                                style={[styles.input, styles.halfInput]}
                                placeholder="Cantidad"
                                value={formData.cantidad}
                                onChangeText={(text) => setFormData({...formData, cantidad: text})}
                                keyboardType="number-pad"
                            />
                        </View>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="Categoría"
                            value={formData.categoria}
                            onChangeText={(text) => setFormData({...formData, categoria: text})}
                        />
                        
                        <View style={styles.modalActions}>
                            <TouchableOpacity 
                                style={styles.cancelButton}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={styles.saveButton}
                                onPress={handleSubmit}
                            >
                                <Text style={styles.saveButtonText}>
                                    {editingProduct ? 'Actualizar' : 'Guardar'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    addButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 6,
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    productCard: {
        backgroundColor: '#fff',
        margin: 10,
        marginVertical: 5,
        padding: 15,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    productInfo: {
        flex: 1,
        marginRight: 10,
    },
    productName: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
        color: '#333',
    },
    productDescription: {
        color: '#666',
        marginBottom: 4,
        fontSize: 14,
    },
    productDetails: {
        color: '#333',
        marginBottom: 2,
        fontSize: 14,
        fontWeight: '500',
    },
    productCategory: {
        color: '#007AFF',
        fontStyle: 'italic',
        fontSize: 13,
    },
    productActions: {
        flexDirection: 'row',
        gap: 5,
    },
    editButton: {
        backgroundColor: '#FFA500',
        padding: 8,
        borderRadius: 6,
        minWidth: 40,
        alignItems: 'center',
    },
    deleteButton: {
        backgroundColor: '#FF3B30',
        padding: 8,
        borderRadius: 6,
        minWidth: 40,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
    },
    emptyList: {
        flexGrow: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyStateText: {
        fontSize: 18,
        color: '#666',
        marginBottom: 8,
    },
    emptyStateSubtext: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        marginBottom: 15,
        backgroundColor: '#f9f9f9',
        fontSize: 16,
    },
    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
    },
    halfInput: {
        flex: 1,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        gap: 10,
    },
    cancelButton: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#8E8E93',
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    saveButton: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#007AFF',
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default ProductsScreen;