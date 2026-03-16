const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../../config/db');

class AuthService {
  async registerUser(username, password, role = 'VISITANTE', accessLevel = 1) {
    const [existing] = await db.execute('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      throw new Error('Usuario ja existe nos registros do Mainframe.');
    }

    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const [result] = await db.execute(
      'INSERT INTO users (username, password_hash, role, access_level) VALUES (?, ?, ?, ?)',
      [username, passwordHash, role, accessLevel]
    );

    return { id: result.insertId, username, role, access_level: accessLevel };
  }

  async login(username, password) {
    const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
    const user = rows[0];

    if (!user) {
      throw new Error('Credenciais invalidas.');
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw new Error('Credenciais invalidas.');
    }

    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        role: user.role, 
        access_level: user.access_level 
      },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    return { token, user: { id: user.id, username: user.username, role: user.role } };
  }
}

module.exports = new AuthService();