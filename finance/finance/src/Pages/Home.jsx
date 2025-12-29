import { useState, useEffect } from 'react';
import { Alert, Modal, Button, Form } from 'react-bootstrap';
import useLocalStorage from '../hooks/useLocalStorage';
import Lobby from '../Components/Lobby/Lobby';
import AddTransaction from '../Components/AddTransaction/AddTransaction';
import GoalDistribution from '../Components/GoalDistribution/GoalDistribution';
import Recommendations from '../Components/Recommendations/Recommendations';
import ConfirmDialog from '../Components/ConfirmDialog/ConfirmDialog';
import Analytics from './Analytics'; // Исправленный импорт
import GoalsDashboard from '../Components/GoalsDashboard/GoalsDashboard';
import { formatCurrency } from '../utils/currencyFormatter';
import './Home.css';

function SaveMoney() {
  const [transactions, setTransactions] = useLocalStorage('transactions', []);
  const [goals, setGoals] = useLocalStorage('financialGoals', []);
  const [budgets] = useLocalStorage('budgets', []);
  const [user, setUser] = useLocalStorage('currentUser', { 
    name: 'User', 
    email: '', 
    avatar: '👤',
    joined: new Date().toISOString()
  });
  const [settings] = useLocalStorage('appSettings', {});
  const [showGoalDistribution, setShowGoalDistribution] = useState(false);
  const [pendingIncome, setPendingIncome] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [activeTab, setActiveTab] = useState('transactions');
  const [showNotification, setShowNotification] = useState({ show: false, message: '', type: '' });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || 'Гость');
  const [profileAvatar, setProfileAvatar] = useState(user?.avatar || '👤');
  const [timeOfDay, setTimeOfDay] = useState('');

  // Список доступных аватарок
  const availableAvatars = [
    '👤', '👨', '👩', '🧑', '👨‍💼', '👩‍💼', '👨‍🎓', '👩‍🎓',
    '🐱', '🐶', '🦊', '🐼', '🐨', '🦁', '🐯', '🐵',
    '⭐', '🌟', '🚀', '💰', '💎', '👑', '🎯', '📊',
    '🌞', '🌙', '⭐', '🌈', '🔥', '💧', '🌿', '🍀'
  ];

  // Безопасный доступ к свойствам user
  const userName = user?.name || 'Гость';
  const userAvatar = user?.avatar || '👤';
  const userEmail = user?.email || '';

  // Определяем время суток для приветствия
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay('утро');
    else if (hour < 18) setTimeOfDay('день');
    else setTimeOfDay('вечер');
  }, []);

  // Применяем тему из настроек
  useEffect(() => {
    const theme = settings?.darkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }, [settings?.darkMode]);

  // Инициализация с примерами данных если их нет
  useEffect(() => {
    if (transactions.length === 0) {
      const mockTransactions = [
        { 
          id: '1', 
          title: "Продукты", 
          amount: 3000, 
          type: "expense", 
          category: "Еда",
          date: new Date().toISOString().split("T")[0],
          description: "Еженедельные покупки"
        },
        { 
          id: '2', 
          title: "Зарплата", 
          amount: 85000, 
          type: "income", 
          category: "Зарплата",
          date: new Date().toISOString().split("T")[0],
          description: "Основная зарплата"
        },
        { 
          id: '3', 
          title: "Кафе", 
          amount: 1200, 
          type: "expense", 
          category: "Развлечения",
          date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
          description: "Обед с коллегами"
        },
        { 
          id: '4', 
          title: "Фриланс", 
          amount: 25000, 
          type: "income", 
          category: "Доп. доход",
          date: new Date(Date.now() - 172800000).toISOString().split("T")[0],
          description: "Веб-разработка"
        }
      ];
      setTransactions(mockTransactions);
    }

    if (goals.length === 0) {
      const mockGoals = [
        {
          id: '1',
          title: 'Новый ноутбук',
          targetAmount: 150000,
          currentAmount: 45000,
          deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          category: 'Техника',
          completed: false,
          priority: 'high'
        },
        {
          id: '2',
          title: 'Отпуск',
          targetAmount: 80000,
          currentAmount: 20000,
          deadline: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          category: 'Путешествия',
          completed: false,
          priority: 'medium'
        }
      ];
      setGoals(mockGoals);
    }
  }, [setTransactions, setGoals]);

  // Инициализация аватарки из localStorage
  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('currentUser'));
    if (savedUser?.avatar) {
      setProfileAvatar(savedUser.avatar);
    }
  }, []);

  const handleAddTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now().toString(),
      date: transaction.date || new Date().toISOString().split("T")[0],
      timestamp: Date.now()
    };
    
    setTransactions(prev => [newTransaction, ...prev]);
    
    setSuccessMessage(
      transaction.type === 'income' 
        ? `💰 Доход "${transaction.title}" добавлен! +${formatCurrency(transaction.amount)}` 
        : `💸 Расход "${transaction.title}" добавлен! -${formatCurrency(transaction.amount)}`
    );
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 4000);

    if (transaction.type === 'income' && goals.length > 0) {
      const activeGoals = goals.filter(g => !g.completed);
      if (activeGoals.length > 0) {
        setPendingIncome(transaction);
        setShowGoalDistribution(true);
      }
    }
  };

  const handleDistributeToGoals = (distribution) => {
    const updatedGoals = goals.map(goal => {
      const amount = distribution[goal.id] || 0;
      if (amount > 0) {
        const newAmount = goal.currentAmount + amount;
        const completed = newAmount >= goal.targetAmount;
        
        if (completed) {
          setShowNotification({
            show: true,
            message: `🎉 Цель "${goal.title}" достигнута!`,
            type: 'success'
          });
        }
        
        return {
          ...goal,
          currentAmount: newAmount,
          completed
        };
      }
      return goal;
    });

    setGoals(updatedGoals);

    const totalDistributed = Object.values(distribution).reduce((a, b) => a + b, 0);
    setShowNotification({
      show: true,
      message: `✅ Распределено ${formatCurrency(totalDistributed)} на цели`,
      type: 'success'
    });
    
    setTimeout(() => setShowNotification({ show: false, message: '', type: '' }), 3000);
  };

  const handleDeleteClick = (id) => {
    const transaction = transactions.find(t => t.id === id);
    setTransactionToDelete({ id, title: transaction?.title || 'транзакцию' });
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    if (transactionToDelete) {
      setTransactions(prev => prev.filter(transaction => transaction.id !== transactionToDelete.id));
      setTransactionToDelete(null);
      setShowNotification({
        show: true,
        message: `🗑️ Транзакция "${transactionToDelete.title}" удалена`,
        type: 'warning'
      });
      setTimeout(() => setShowNotification({ show: false, message: '', type: '' }), 3000);
    }
    setShowDeleteConfirm(false);
  };

  const handleQuickAdd = (type) => {
    const quickAmounts = { expense: 1000, income: 5000 };
    const categories = { 
      expense: ['Продукты', 'Транспорт', 'Развлечения'], 
      income: ['Зарплата', 'Фриланс', 'Подарок'] 
    };
    
    const randomCategory = categories[type][Math.floor(Math.random() * categories[type].length)];
    const title = type === 'income' ? 'Быстрый доход' : 'Быстрый расход';
    
    const quickTransaction = {
      title,
      amount: quickAmounts[type],
      type,
      category: randomCategory,
      description: 'Быстрое добавление'
    };
    
    handleAddTransaction(quickTransaction);
  };

  const handleSaveProfile = () => {
    const updatedUser = { 
      ...user, 
      name: profileName || 'User',
      avatar: profileAvatar || '👤'
    };
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    setShowProfileModal(false);
    
    setShowNotification({
      show: true,
      message: '✅ Профиль сохранен!',
      type: 'success'
    });
    setTimeout(() => setShowNotification({ show: false, message: '', type: '' }), 3000);
  };

  const handleAvatarSelect = (avatar) => {
    setProfileAvatar(avatar);
  };

  const handleBackToMain = () => {
    // Если вы хотите вернуться на главную страницу приложения
    // window.location.href = '/'; // или используйте react-router
    setActiveTab('transactions'); // Или возвращаем на первую вкладку
  };

  // Рассчет статистики
  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const monthlyIncome = transactions
    .filter(t => t.type === "income" && 
      new Date(t.date).getMonth() === currentMonth &&
      new Date(t.date).getFullYear() === currentYear)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = transactions
    .filter(t => t.type === "expense" && 
      new Date(t.date).getMonth() === currentMonth &&
      new Date(t.date).getFullYear() === currentYear)
    .reduce((sum, t) => sum + t.amount, 0);

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1) : 0;
  const monthlyBalance = monthlyIncome - monthlyExpense;

  const activeGoalsCount = goals.filter(g => !g.completed).length;
  const completedGoalsCount = goals.filter(g => g.completed).length;

  const greeting = () => {
    const greetings = {
      утро: `🌅 Доброе ${timeOfDay},`,
      день: `☀️ Добрый ${timeOfDay},`,
      вечер: `🌙 Добрый ${timeOfDay},`
    };
    return greetings[timeOfDay] || '👋 Привет,';
  };

  return (
    <div className="saveMoneyContainer">
      {/* Шапка с кнопкой назад и профилем */}
      <div className="saveMoneyHeader">
        <button className="backButton" onClick={handleBackToMain}>
          ← На главную
        </button>
        
        <div className="headerCenter">
          <h1 className="greeting">
            {greeting()} <span className="userName">{userName}</span>!
          </h1>
          <p className="dateDisplay">
            {new Date().toLocaleDateString('ru-RU', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long',
              year: 'numeric'
            })}
          </p>
        </div>
        
        <div className="headerRight">
          <button className="profileButton" onClick={() => setShowProfileModal(true)}>
            <span className="profileAvatar">
              {userAvatar}
            </span>
            <span className="profileName">{userName}</span>
          </button>
        </div>
      </div>

      {/* Уведомления */}
      {showSuccessToast && (
        <Alert 
          variant="success" 
          className="notification-toast success"
          onClose={() => setShowSuccessToast(false)} 
          dismissible
        >
          ✅ {successMessage}
        </Alert>
      )}

      {showNotification.show && (
        <Alert 
          variant={showNotification.type === 'success' ? 'success' : 'warning'} 
          className="notification-toast"
          onClose={() => setShowNotification({ show: false, message: '', type: '' })} 
          dismissible
        >
          {showNotification.type === 'success' ? '✅' : '⚠️'} {showNotification.message}
        </Alert>
      )}

      {/* Статистика */}
      <div className="summary">
        <div className="balanceBox">
          <div className="balance-header">
            <span className="balance-label">Текущий баланс</span>
            <span className="balance-change">
              {monthlyBalance >= 0 ? '📈' : '📉'} {monthlyBalance >= 0 ? '+' : ''}
              {formatCurrency(monthlyBalance)} в этом месяце
            </span>
          </div>
          <h2 className={balance >= 0 ? 'positive' : 'negative'}>{formatCurrency(balance)}</h2>
          <div className="balance-details">
            <div className="detail-item">
              <span className="detail-label">Ставка накоплений</span>
              <span className={`detail-value ${savingsRate >= 20 ? 'positive' : savingsRate >= 10 ? 'warning' : 'negative'}`}>
                {savingsRate}%
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Активных целей</span>
              <span className="detail-value">{activeGoalsCount}</span>
            </div>
          </div>
        </div>
        
        <div className="statsGrid">
          <div className="statCard income" onClick={() => handleQuickAdd('income')}>
            <div className="statIcon">📈</div>
            <div className="statInfo">
              <span className="statLabel">Доходы</span>
              <span className="statValue">{formatCurrency(totalIncome)}</span>
              <span className="statSubtext">Нажмите для быстрого дохода</span>
            </div>
          </div>
          
          <div className="statCard expense" onClick={() => handleQuickAdd('expense')}>
            <div className="statIcon">📉</div>
            <div className="statInfo">
              <span className="statLabel">Расходы</span>
              <span className="statValue">{formatCurrency(totalExpense)}</span>
              <span className="statSubtext">Нажмите для быстрого расхода</span>
            </div>
          </div>
          
          <div className="statCard goals">
            <div className="statIcon">🎯</div>
            <div className="statInfo">
              <span className="statLabel">Цели</span>
              <span className="statValue">{activeGoalsCount} активных</span>
              <span className="statSubtext">{completedGoalsCount} завершено</span>
            </div>
          </div>
          
          <div className="statCard transactions">
            <div className="statIcon">💰</div>
            <div className="statInfo">
              <span className="statLabel">Транзакции</span>
              <span className="statValue">{transactions.length}</span>
              <span className="statSubtext">всего записей</span>
            </div>
          </div>
        </div>
      </div>

      {/* Навигация по вкладкам */}
      <div className="tabsNavigation">
        <button 
          className={`tabButton ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          <span className="tabIcon">💰</span>
          <span className="tabLabel">Транзакции</span>
          {transactions.length > 0 && (
            <span className="tabBadge">{transactions.length}</span>
          )}
        </button>
        
        <button 
          className={`tabButton ${activeTab === 'goals' ? 'active' : ''}`}
          onClick={() => setActiveTab('goals')}
        >
          <span className="tabIcon">🎯</span>
          <span className="tabLabel">Цели</span>
          {activeGoalsCount > 0 && (
            <span className="tabBadge">{activeGoalsCount}</span>
          )}
        </button>
        
        <button 
          className={`tabButton ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <span className="tabIcon">📊</span>
          <span className="tabLabel">Аналитика</span>
        </button>
        
        <button 
          className={`tabButton ${activeTab === 'recommendations' ? 'active' : ''}`}
          onClick={() => setActiveTab('recommendations')}
        >
          <span className="tabIcon">💡</span>
          <span className="tabLabel">Советы</span>
          {transactions.length > 5 && (
            <span className="tabBadge new">NEW</span>
          )}
        </button>
      </div>

      {/* Контент вкладок */}
      <div className="tabContent">
        {activeTab === 'transactions' && (
          <div className="transactionsTab">
            <div className="transactionHeader">
              <AddTransaction onAdd={handleAddTransaction} />
              <div className="quickActions">
                <button className="quickBtn" onClick={() => handleQuickAdd('income')}>
                  <span>💰</span> Быстрый доход
                </button>
                <button className="quickBtn" onClick={() => handleQuickAdd('expense')}>
                  <span>💸</span> Быстрый расход
                </button>
              </div>
            </div>
            <Lobby 
              data={transactions} 
              onDelete={handleDeleteClick} 
            />
          </div>
        )}

        {activeTab === 'goals' && (
          <GoalsDashboard 
            goals={goals}
            setGoals={setGoals}
          />
        )}

        {activeTab === 'analytics' && (
          <Analytics />
        )}

        {activeTab === 'recommendations' && (
          <Recommendations 
            transactions={transactions}
            goals={goals}
            budgets={budgets}
          />
        )}
      </div>

      {/* Модальные окна */}
      {pendingIncome && (
        <GoalDistribution
          show={showGoalDistribution}
          onHide={() => {
            setShowGoalDistribution(false);
            setPendingIncome(null);
          }}
          incomeAmount={pendingIncome.amount}
          goals={goals}
          onDistribute={handleDistributeToGoals}
        />
      )}
      
      <ConfirmDialog
        show={showDeleteConfirm}
        onHide={() => {
          setShowDeleteConfirm(false);
          setTransactionToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Удалить транзакцию?"
        message={`Вы уверены, что хотите удалить "${transactionToDelete?.title}"? Это действие нельзя отменить.`}
        confirmText="Удалить"
        cancelText="Отмена"
        variant="danger"
      />

      {/* Улучшенный модальный профиль */}
      <Modal show={showProfileModal} onHide={() => setShowProfileModal(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>👤 Профиль пользователя</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="profileModalContent">
            <div className="profileSection">
              <div className="avatarSection">
                <div className="currentAvatarPreview">
                  <div className="selectedAvatarLarge">
                    {profileAvatar}
                  </div>
                  <p className="avatarHint">Текущая аватарка</p>
                </div>
                
                <div className="avatarPicker">
                  <h6>Выберите аватарку:</h6>
                  <div className="avatarGrid">
                    {availableAvatars.map((avatar, index) => (
                      <button
                        key={index}
                        className={`avatarOption ${profileAvatar === avatar ? 'selected' : ''}`}
                        onClick={() => handleAvatarSelect(avatar)}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <Form className="profileForm">
                <Form.Group className="mb-3">
                  <Form.Label>Имя пользователя</Form.Label>
                  <Form.Control
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Введите ваше имя"
                  />
                  <Form.Text className="text-muted">
                    Это имя будет отображаться в приветствии
                  </Form.Text>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    value={userEmail}
                    placeholder="email@example.com"
                    onChange={(e) => setUser(prev => ({ ...prev, email: e.target.value }))}
                  />
                  <Form.Text className="text-muted">
                    Для уведомлений и восстановления доступа
                  </Form.Text>
                </Form.Group>
                
                <div className="profileStats">
                  <h6>Ваша статистика:</h6>
                  <div className="statsGridModal">
                    <div className="statCardModal">
                      <span className="statNumberModal">{transactions.length}</span>
                      <span className="statLabelModal">Транзакций</span>
                    </div>
                    <div className="statCardModal">
                      <span className="statNumberModal">{goals.length}</span>
                      <span className="statLabelModal">Целей</span>
                    </div>
                    <div className="statCardModal">
                      <span className="statNumberModal">{budgets.length}</span>
                      <span className="statLabelModal">Бюджетов</span>
                    </div>
                    <div className="statCardModal">
                      <span className="statNumberModal">{formatCurrency(balance)}</span>
                      <span className="statLabelModal">Баланс</span>
                    </div>
                  </div>
                </div>
              </Form>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer className="profileModalFooter">
          <Button variant="outline-secondary" onClick={() => setShowProfileModal(false)}>
            Отмена
          </Button>
          <Button variant="primary" onClick={handleSaveProfile}>
            <span className="saveIcon">💾</span> Сохранить профиль
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default SaveMoney;