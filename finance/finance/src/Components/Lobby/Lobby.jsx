import { useState, useMemo } from 'react';
import { formatCurrency } from '../../utils/currencyFormatter';
import { formatDate } from '../../utils/dateFormatter';
import './Lobby.css';

function Lobby({ data, onDelete }) {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);

  // Получаем уникальные категории
  const categories = useMemo(() => {
    const cats = data.reduce((acc, transaction) => {
      if (transaction.category && !acc.includes(transaction.category)) {
        acc.push(transaction.category);
      }
      return acc;
    }, []);
    return cats.sort();
  }, [data]);

  // Фильтрация и сортировка транзакций
  const filteredTransactions = useMemo(() => {
    let filtered = [...data];

    // Поиск по названию
    if (searchQuery) {
      filtered = filtered.filter(transaction =>
        transaction.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (transaction.description && transaction.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Фильтр по типу
    if (filter !== 'all') {
      filtered = filtered.filter(transaction => transaction.type === filter);
    }

    // Фильтр по категориям
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(transaction =>
        selectedCategories.includes(transaction.category)
      );
    }

    // Сортировка
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(b.date) - new Date(a.date);
          break;
        case 'amount':
          comparison = b.amount - a.amount;
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        default:
          comparison = new Date(b.date) - new Date(a.date);
      }
      
      return sortOrder === 'desc' ? comparison : -comparison;
    });

    return filtered;
  }, [data, filter, sortBy, sortOrder, searchQuery, selectedCategories]);

  // Статистика
  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return { income, expense, count: filteredTransactions.length };
  }, [filteredTransactions]);

  const handleCategoryToggle = (category) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕️';
    return sortOrder === 'desc' ? '⬇️' : '⬆️';
  };

  // Группировка по дням
  const groupedTransactions = useMemo(() => {
    const groups = {};
    
    filteredTransactions.forEach(transaction => {
      const date = new Date(transaction.date).toLocaleDateString('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      });
      
      if (!groups[date]) {
        groups[date] = {
          date: transaction.date,
          displayDate: date,
          transactions: [],
          total: 0
        };
      }
      
      groups[date].transactions.push(transaction);
      groups[date].total += transaction.type === 'income' ? transaction.amount : -transaction.amount;
    });
    
    return Object.values(groups).sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [filteredTransactions]);

  return (
    <div className="lobby">
      <div className="lobby-header">
        <h2>
          📋 История транзакций
          <span className="transactions-count">({filteredTransactions.length})</span>
        </h2>
        
        <div className="lobby-stats">
          <div className="stat income">
            <span className="stat-label">Доходы:</span>
            <span className="stat-value positive">+{formatCurrency(stats.income)}</span>
          </div>
          <div className="stat expense">
            <span className="stat-label">Расходы:</span>
            <span className="stat-value negative">-{formatCurrency(stats.expense)}</span>
          </div>
        </div>
      </div>

      {/* Панель управления */}
      <div className="lobby-controls">
        {/* Поиск */}
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Поиск транзакций..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button 
              className="clear-search"
              onClick={() => setSearchQuery('')}
              title="Очистить поиск"
            >
              ✕
            </button>
          )}
        </div>

        {/* Фильтры */}
        <div className="filters">
          <div className="filter-buttons">
            {['all', 'income', 'expense'].map(type => (
              <button
                key={type}
                className={`filter-btn ${filter === type ? 'active' : ''}`}
                onClick={() => setFilter(type)}
              >
                {type === 'all' && 'Все'}
                {type === 'income' && '📈 Доходы'}
                {type === 'expense' && '📉 Расходы'}
              </button>
            ))}
          </div>

          {/* Сортировка */}
          <div className="sort-buttons">
            <span className="sort-label">Сортировка:</span>
            {['date', 'amount', 'title'].map(field => (
              <button
                key={field}
                className={`sort-btn ${sortBy === field ? 'active' : ''}`}
                onClick={() => handleSort(field)}
              >
                {field === 'date' && '📅 Дата'}
                {field === 'amount' && '💰 Сумма'}
                {field === 'title' && '📝 Название'}
                <span className="sort-icon">{getSortIcon(field)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Категории */}
        {categories.length > 0 && (
          <div className="category-filters">
            <span className="categories-label">Категории:</span>
            <div className="category-tags">
              {categories.map(category => (
                <button
                  key={category}
                  className={`category-tag ${selectedCategories.includes(category) ? 'active' : ''}`}
                  onClick={() => handleCategoryToggle(category)}
                >
                  {category}
                  {selectedCategories.includes(category) && ' ✓'}
                </button>
              ))}
              {selectedCategories.length > 0 && (
                <button
                  className="category-tag clear-all"
                  onClick={() => setSelectedCategories([])}
                >
                  ✕ Очистить
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Список транзакций */}
      {filteredTransactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Транзакций не найдено</h3>
          <p>
            {searchQuery 
              ? 'Попробуйте изменить поисковый запрос'
              : 'Добавьте свою первую транзакцию!'}
          </p>
        </div>
      ) : (
        <div className="transactions-container">
          {groupedTransactions.map(group => (
            <div key={group.date} className="transaction-group">
              <div className="group-header">
                <h4 className="group-date">{group.displayDate}</h4>
                <span className={`group-total ${group.total >= 0 ? 'positive' : 'negative'}`}>
                  Итого: {group.total >= 0 ? '+' : ''}{formatCurrency(group.total)}
                </span>
              </div>
              
              <div className="transactions-list">
                {group.transactions.map((transaction) => (
                  <div 
                    key={transaction.id} 
                    className={`transaction-item ${transaction.type}`}
                  >
                    <div className="transaction-icon">
                      {transaction.type === 'income' ? '📈' : '📉'}
                    </div>
                    
                    <div className="transaction-info">
                      <div className="transaction-main">
                        <span className="title">{transaction.title}</span>
                        {transaction.description && (
                          <span className="description">{transaction.description}</span>
                        )}
                        {transaction.category && (
                          <span className="category-badge">
                            {transaction.category}
                          </span>
                        )}
                      </div>
                      <div className="transaction-meta">
                        <span className="date">{formatDate(transaction.date)}</span>
                        <span className={`amount ${transaction.type}`}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </span>
                      </div>
                    </div>
                    
                    <button 
                      className="delete-btn"
                      onClick={() => onDelete(transaction.id)}
                      title="Удалить транзакцию"
                      aria-label="Удалить транзакцию"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"/>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Итоговая статистика */}
      {filteredTransactions.length > 0 && (
        <div className="summary-footer">
          <div className="summary-item">
            <span>Всего транзакций:</span>
            <strong>{stats.count}</strong>
          </div>
          <div className="summary-item">
            <span>Общий доход:</span>
            <strong className="positive">+{formatCurrency(stats.income)}</strong>
          </div>
          <div className="summary-item">
            <span>Общие расходы:</span>
            <strong className="negative">-{formatCurrency(stats.expense)}</strong>
          </div>
          <div className="summary-item total">
            <span>Итог:</span>
            <strong className={stats.income - stats.expense >= 0 ? 'positive' : 'negative'}>
              {stats.income - stats.expense >= 0 ? '+' : ''}{formatCurrency(stats.income - stats.expense)}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}

export default Lobby;