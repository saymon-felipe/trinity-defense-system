const db = require('../../config/db');

class VestaService {
  // --- CATEGORIAS ---
  async getCategories() {
    const [rows] = await db.execute('SELECT * FROM categories ORDER BY name ASC');
    return rows;
  }

  async addCategory(name, description = null) {
    const [result] = await db.execute('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
    return { id: result.insertId, name, description };
  }

  // --- UNIDADES ---
  async getUnits() {
    const [rows] = await db.execute('SELECT * FROM measurement_units ORDER BY symbol ASC');
    return rows;
  }

  async addUnit(symbol, name) {
    const [result] = await db.execute('INSERT INTO measurement_units (symbol, name) VALUES (?, ?)', [symbol, name]);
    return { id: result.insertId, symbol, name };
  }

  // --- ESTOQUE (INVENTORY) ---
  async getInventory() {
    const [rows] = await db.execute('SELECT * FROM inventory ORDER BY name ASC');
    return rows;
  }

  async addInventoryItem(data) {
    const { name, category_id, unit_id, current_quantity, min_quantity } = data;
    
    const [existing] = await db.execute(
      'SELECT id, current_quantity FROM inventory WHERE LOWER(name) = LOWER(?)',
      [name]
    );

    if (existing.length > 0) {
      const id = existing[0].id;
      const newQty = parseFloat(existing[0].current_quantity) + parseFloat(current_quantity);
      await db.execute('UPDATE inventory SET current_quantity = ? WHERE id = ?', [newQty, id]);
      return { id, name, updated: true, newQty };
    } else {
      const [result] = await db.execute(
        `INSERT INTO inventory (name, category_id, unit_id, current_quantity, min_quantity) 
         VALUES (?, ?, ?, ?, ?)`,
        [name, category_id, unit_id, current_quantity, min_quantity]
      );
      return { id: result.insertId, ...data, updated: false };
    }
  }

  async moveStock(id, delta) {
    await db.execute(
      'UPDATE inventory SET current_quantity = current_quantity + ? WHERE id = ?',
      [delta, id]
    );
    return { id, delta };
  }

  async deleteInventoryItem(id) {
    await db.execute('DELETE FROM inventory WHERE id = ?', [id]);
    return id;
  }
}

module.exports = new VestaService();