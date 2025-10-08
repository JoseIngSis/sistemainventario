const db = require('../config/database');

// Obtener todos los productos
const getProducts = (req, res) => {
    db.execute('CALL sp_obtener_productos()', (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Error fetching products' });
        }
        res.json(results[0]);
    });
};

// Crear nuevo producto
const createProduct = (req, res) => {
    const { nombre, descripcion, precio, cantidad, categoria } = req.body;

    db.execute(
        'CALL sp_crear_producto(?, ?, ?, ?, ?)',
        [nombre, descripcion, precio, cantidad, categoria],
        (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Error creating product' });
            }
            res.status(201).json({
                message: 'Product created successfully',
                productId: results[0][0].id
            });
        }
    );
};

// Editar producto
const updateProduct = (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, precio, cantidad, categoria } = req.body;

    db.execute(
        'CALL sp_editar_producto(?, ?, ?, ?, ?, ?)',
        [id, nombre, descripcion, precio, cantidad, categoria],
        (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ message: 'Error updating product' });
            }
            res.json({ message: 'Product updated successfully' });
        }
    );
};

// Eliminar producto
const deleteProduct = (req, res) => {
    const { id } = req.params;

    db.execute('CALL sp_eliminar_producto(?)', [id], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Error deleting product' });
        }
        res.json({ message: 'Product deleted successfully' });
    });
};

module.exports = {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct
};