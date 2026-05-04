const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all accounts for current user
router.get('/', authenticateToken, (req, res) => {
  const accounts = db.prepare(
    'SELECT * FROM accounts WHERE user_id = ? AND is_active = 1'
  ).all(req.user.id);
  res.json(accounts);
});

// Get account details
router.get('/:id', authenticateToken, (req, res) => {
  const account = db.prepare(
    'SELECT * FROM accounts WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);
  
  if (!account) {
    return res.status(404).json({ error: 'Рахунок не знайдено' });
  }
  res.json(account);
});

// Create new account (savings type)
router.post('/', authenticateToken, (req, res) => {
  const { account_type } = req.body;
  
  const validTypes = ['checking', 'savings'];
  if (!validTypes.includes(account_type)) {
    return res.status(400).json({ error: 'Невірний тип рахунку' });
  }

  const accountNumber = db.generateAccountNumber();
  
  try {
    const result = db.prepare(
      'INSERT INTO accounts (user_id, account_number, account_type, balance) VALUES (?, ?, ?, ?)'
    ).run(req.user.id, accountNumber, account_type, 0);

    const account = db.prepare('SELECT * FROM accounts WHERE id = ?').get(result.lastInsertRowid);
    res.json(account);
  } catch (err) {
    res.status(500).json({ error: 'Помилка створення рахунку' });
  }
});

// Get transactions for account
router.get('/:id/transactions', authenticateToken, (req, res) => {
  const account = db.prepare(
    'SELECT * FROM accounts WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);
  
  if (!account) {
    return res.status(404).json({ error: 'Рахунок не знайдено' });
  }

  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;

  const transactions = db.prepare(`
    SELECT t.*, 
      fa.account_number as from_account_number,
      ta.account_number as to_account_number,
      fu.full_name as from_user_name,
      tu.full_name as to_user_name
    FROM transactions t
    LEFT JOIN accounts fa ON t.from_account_id = fa.id
    LEFT JOIN accounts ta ON t.to_account_id = ta.id
    LEFT JOIN users fu ON fa.user_id = fu.id
    LEFT JOIN users tu ON ta.user_id = tu.id
    WHERE t.from_account_id = ? OR t.to_account_id = ?
    ORDER BY t.created_at DESC
    LIMIT ? OFFSET ?
  `).all(account.id, account.id, limit, offset);

  res.json(transactions);
});

// Get all transactions for user (across all accounts)
router.get('/user/all-transactions', authenticateToken, (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;

  const transactions = db.prepare(`
    SELECT t.*, 
      fa.account_number as from_account_number,
      ta.account_number as to_account_number,
      fu.full_name as from_user_name,
      tu.full_name as to_user_name
    FROM transactions t
    LEFT JOIN accounts fa ON t.from_account_id = fa.id
    LEFT JOIN accounts ta ON t.to_account_id = ta.id
    LEFT JOIN users fu ON fa.user_id = fu.id
    LEFT JOIN users tu ON ta.user_id = tu.id
    WHERE fa.user_id = ? OR ta.user_id = ?
    ORDER BY t.created_at DESC
    LIMIT ? OFFSET ?
  `).all(req.user.id, req.user.id, limit, offset);

  res.json(transactions);
});

// Issue virtual card
router.post('/:id/card', authenticateToken, (req, res) => {
  const account = db.prepare(
    'SELECT * FROM accounts WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);
  
  if (!account) {
    return res.status(404).json({ error: 'Рахунок не знайдено' });
  }

  // Generate card number (Visa-like)
  const cardNumber = '4' + Array.from({length: 15}, () => Math.floor(Math.random() * 10)).join('');
  const expiry = new Date();
  expiry.setFullYear(expiry.getFullYear() + 3);
  const expiryStr = `${String(expiry.getMonth() + 1).padStart(2, '0')}/${expiry.getFullYear().toString().slice(-2)}`;
  const cvv = String(Math.floor(Math.random() * 900) + 100);

  try {
    const result = db.prepare(
      'INSERT INTO cards (account_id, card_number, expiry_date, cvv, card_type) VALUES (?, ?, ?, ?, ?)'
    ).run(account.id, cardNumber, expiryStr, cvv, account.account_type === 'checking' ? 'debit' : 'credit');

    const card = db.prepare('SELECT * FROM cards WHERE id = ?').get(result.lastInsertRowid);
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: 'Помилка випуску картки' });
  }
});

// Get cards for account
router.get('/:id/cards', authenticateToken, (req, res) => {
  const account = db.prepare(
    'SELECT * FROM accounts WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);
  
  if (!account) {
    return res.status(404).json({ error: 'Рахунок не знайдено' });
  }

  const cards = db.prepare('SELECT * FROM cards WHERE account_id = ?').all(account.id);
  res.json(cards);
});

module.exports = router;
