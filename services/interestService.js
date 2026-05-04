const db = require('../db/database');

function accrueInterest() {
  // Accrue interest on active deposits (monthly)
  const deposits = db.prepare('SELECT * FROM deposits WHERE status = ?').all('active');
  
  for (const deposit of deposits) {
    const monthlyRate = deposit.interest_rate / 100 / 12;
    const interest = deposit.current_amount * monthlyRate;
    const newAmount = deposit.current_amount + interest;
    const newMonths = deposit.months_elapsed + 1;

    // Check if deposit matured
    if (newMonths >= deposit.term_months) {
      // Mature the deposit - return to account
      db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(newAmount, deposit.account_id);
      db.prepare('UPDATE deposits SET current_amount = ?, months_elapsed = ?, status = ? WHERE id = ?')
        .run(newAmount, newMonths, 'matured', deposit.id);
      db.prepare(
        'INSERT INTO transactions (to_account_id, amount, transaction_type, description) VALUES (?, ?, ?, ?)'
      ).run(deposit.account_id, newAmount, 'deposit_matured', `Депозит #${deposit.id} завершено. Нараховано: ${(newAmount - deposit.principal).toFixed(2)} VCN`);
    } else {
      db.prepare('UPDATE deposits SET current_amount = ?, months_elapsed = ? WHERE id = ?')
        .run(newAmount, newMonths, deposit.id);
    }
  }

  console.log(`Interest accrued for ${deposits.length} deposits`);
}

module.exports = { accrueInterest };
