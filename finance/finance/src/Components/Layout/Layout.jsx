import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Button } from 'react-bootstrap';
import './Layout.css';

function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const menuItems = [
    { path: '/', icon: '🏠', label: 'Главная', exact: true },
    { path: '/statistics', icon: '📊', label: 'Статистика' },
    { path: '/analytics', icon: '📈', label: 'Аналитика' },
    { path: '/goals', icon: '🎯', label: 'Цели' },
    { path: '/plans', icon: '📋', label: 'Планы' },
    { path: '/budgets', icon: '💰', label: 'Бюджеты' },
    { path: '/reports', icon: '📄', label: 'Отчеты' },
    { path: '/info', icon: 'ℹ️', label: 'Финансовый помощник' },
    { path: '/settings', icon: '⚙️', label: 'Настройки' },
  ];

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const exportData = () => {
    const data = {
      transactions: JSON.parse(localStorage.getItem('transactions') || '[]'),
      goals: JSON.parse(localStorage.getItem('financialGoals') || '[]'),
      budgets: JSON.parse(localStorage.getItem('budgets') || '[]'),
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `money-flow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          if (confirm('Заменить текущие данные? Это действие нельзя отменить.')) {
            if (data.transactions) localStorage.setItem('transactions', JSON.stringify(data.transactions));
            if (data.goals) localStorage.setItem('financialGoals', JSON.stringify(data.goals));
            if (data.budgets) localStorage.setItem('budgets', JSON.stringify(data.budgets));
            window.location.reload();
          }
        } catch (error) {
          alert('Ошибка при чтении файла');
        }
      };
      reader.readAsText(file);
    };
    
    input.click();
  };

  return (
    <div className={`app-container ${darkMode ? 'dark' : 'light'}`}>
      {/* Боковое меню */}
      <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!isSidebarCollapsed && (
            <div className="app-brand">
              <span className="app-logo">💰</span>
              <div>
                <h1 className="app-title">Save Money Pro</h1>
                <p className="app-subtitle">Управление финансами</p>
              </div>
            </div>
          )}
          <button 
            className="sidebar-toggle"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            title={isSidebarCollapsed ? 'Развернуть меню' : 'Свернуть меню'}
          >
            {isSidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${(item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)) ? 'active' : ''}`}
              title={isSidebarCollapsed ? item.label : ''}
            >
              <span className="nav-icon">{item.icon}</span>
              {!isSidebarCollapsed && <span className="nav-label">{item.label}</span>}
              {!isSidebarCollapsed && location.pathname === item.path && (
                <span className="nav-indicator">▶</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          {!isSidebarCollapsed && (
            <>
              <div className="user-info">
                <div className="user-avatar">💸</div>
                <div className="user-details">
                  <span className="user-name">SaveMoney</span>
                  <span className="user-email">для сохранения и инвестиции выших денег</span>
                </div>
              </div>
              
              <div className="sidebar-actions">
                <Button 
                  variant="outline-secondary" 
                  size="sm" 
                  onClick={toggleDarkMode}
                  className="dark-mode-toggle"
                >
                  {darkMode ? '☀️ Светлая' : '🌙 Тёмная'}
                </Button>
                
                <div className="data-actions">
                  <Button variant="outline-primary" size="sm" onClick={exportData}>
                    📤 Экспорт
                  </Button>
                  <Button variant="outline-success" size="sm" onClick={importData}>
                    📥 Импорт
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Основной контент */}
      <main className="main-content">
        <header className="main-header">
          <div className="header-left">
            <h2 className="page-title">
              {menuItems.find(item => 
                item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
              )?.label || 'Главная'}
            </h2>
            <p className="page-subtitle">
              {new Date().toLocaleDateString('ru-RU', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          
          <div className="header-right">
            <div className="quick-stats">
              <div className="stat-item">
                <span className="stat-label">Баланс:</span>
                <span className="stat-value positive">
                  {(() => {
                    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
                    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
                    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
                    const balance = income - expense;
                    return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' }).format(balance);
                  })()}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Активных целей:</span>
                <span className="stat-value">
                  {JSON.parse(localStorage.getItem('financialGoals') || '[]').filter(g => !g.completed).length}
                </span>
              </div>
            </div>
            
            <button 
              className="notification-btn"
              onClick={() => navigate('/settings')}
              title="Уведомления"
            >
              ⚙️
              <span className="notification-badge">3</span>
            </button>
            
            <div className="user-menu">
              <button className="user-btn">
                <span className="user-avatar-small">X</span>
              </button>
            </div>
          </div>
        </header>

        <div className="content-wrapper">
          <Outlet />
        </div>

        <footer className="main-footer">
          <div className="footer-content">
            <p> Save Money Pro. Все права защищены.</p>
            <div className="footer-links">
              <a href="#privacy">Конфиденциальность</a>
              <a href="#terms">Условия</a>
              <a href="#help">Помощь</a>
              <a href="#contact">Контакты</a>
            </div>
            <p className="footer-version">Сайт планируеться в дальнейших улучшениях</p>
          </div>
        </footer>
      </main>

      {/* Быстрые действия */}
      <div className="quick-actions">
        <button 
          className="quick-action-btn primary"
          onClick={() => navigate('/')}
          title="Добавить транзакцию"
        >
          💰
        </button>
        <button 
          className="quick-action-btn success"
          onClick={() => navigate('/goals')}
          title="Добавить цель"
        >
          🎯
        </button>
        <button 
          className="quick-action-btn info"
          onClick={() => navigate('/reports')}
          title="Создать отчет"
        >
          📄
        </button>
      </div>
    </div>
  );
}

export default Layout;