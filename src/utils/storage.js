// src/utils/storage.js

class Storage {
  // Método universal para guardar datos
  setItem = async (key, value) => {
    try {
      // Para React Native
      if (typeof document === 'undefined') {
        // En móvil, usar AsyncStorage (pero por simplicidad usamos global)
        global[key] = value;
        return;
      }
      
      // Para Web
      localStorage.setItem(key, value);
    } catch (error) {
      console.log('Storage set error:', error);
      // Fallback a global
      global[key] = value;
    }
  };

  // Método universal para obtener datos
  getItem = async (key) => {
    try {
      // Para React Native
      if (typeof document === 'undefined') {
        return global[key] || null;
      }
      
      // Para Web
      return localStorage.getItem(key);
    } catch (error) {
      console.log('Storage get error:', error);
      return global[key] || null;
    }
  };

  // Método universal para eliminar datos
  removeItem = async (key) => {
    try {
      // Para React Native
      if (typeof document === 'undefined') {
        delete global[key];
        return;
      }
      
      // Para Web
      localStorage.removeItem(key);
    } catch (error) {
      console.log('Storage remove error:', error);
      delete global[key];
    }
  };
}

export default new Storage();