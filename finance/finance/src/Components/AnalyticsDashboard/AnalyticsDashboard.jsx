import { useState, useMemo } from 'react';
import { Card, Row, Col, Button, ProgressBar } from 'react-bootstrap';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { formatCurrency } from '../../utils/currencyFormatter';
import './AnalyticsDashboard.css';

function AnalyticsDashboard({ transactions, goals, budgets }) {
  const [timeRange, setTimeRange] = useState('month');
  const [viewMode, setViewMode] = useState('expenses');

  // Фильтрация по времени
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        return transactions;
    }
    
    return transactions.filter(t => new Date(t.date) >= startDate);
  }, [transactions, timeRange]);

  // Основная статистика
  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = income - expense;
    const savingsRate = income > 0 ? (balance / income * 100).toFixed(1) : 0;
    
    return { income, expense, balance, savingsRate };
  }, [filteredTransactions]);

  // Категории расходов
  const expenseCategories = useMemo(() => {
    const categories = {};
    
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const category = t.category || 'Без категории';
        categories[category] = (categories[category] || 0) + t.amount;
      });
    
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filteredTransactions]);

  // Ежемесячная статистика
  const monthlyStats = useMemo(() => {
    const months = {};
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const monthName = date.toLocaleDateString('ru-RU', { month: 'short' });
      months[key] = { month: monthName, income: 0, expense: 0 };
      return key;
    }).reverse();

    filteredTransactions.forEach(t => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (months[key]) {
        if (t.type === 'income') {
          months[key].income += t.amount;
        } else {
          months[key].expense += t.amount;
        }
      }
    });

    return last6Months.map(key => months[key]).filter(Boolean);
  }, [filteredTransactions]);

  // Цвета для графиков
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  // Прогресс целей
  const activeGoals = useMemo(() => {
    return goals
      .filter(g => !g.completed)
      .map(goal => ({
        ...goal,
        progress: (goal.currentAmount / goal.targetAmount) * 100
      }))
      .slice(0, 3);
  }, [goals]);

  if (transactions.length === 0) {
    return (
      <Card className="analytics-dashboard empty">
        <Card.Body className="text-center">
          <div className="empty-icon">📊</div>
          <h4>Нет данных для анализа</h4>
          <p>Добавьте несколько транзакций, чтобы увидеть аналитику</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <div className="analytics-dashboard">
      {/* Заголовок и фильтры */}
      <div className="dashboard-header">
        <h3>📊 Аналитика</h3>
        <div className="dashboard-controls">
          <div className="filter-buttons">
            {['week', 'month', 'year'].map(range => (
              <Button
                key={range}
                variant={timeRange === range ? "primary" : "outline-primary"}
                size="sm"
                onClick={() => setTimeRange(range)}
              >
                {range === 'week' && 'Неделя'}
                {range === 'month' && 'Месяц'}
                {range === 'year' && 'Год'}
              </Button>
            ))}
          </div>
          <div className="view-buttons">
            <Button
              variant={viewMode === 'expenses' ? "info" : "outline-info"}
              size="sm"
              onClick={() => setViewMode('expenses')}
            >
              Расходы
            </Button>
            <Button
              variant={viewMode === 'income' ? "info" : "outline-info"}
              size="sm"
              onClick={() => setViewMode('income')}
            >
              Доходы
            </Button>
          </div>
        </div>
      </div>

      {/* Быстрая статистика */}
      <Row className="quick-stats">
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon income">💰</div>
              <Card.Title>Доходы</Card.Title>
              <Card.Text className="stat-value">
                {formatCurrency(stats.income)}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon expense">💸</div>
              <Card.Title>Расходы</Card.Title>
              <Card.Text className="stat-value">
                {formatCurrency(stats.expense)}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon balance">⚖️</div>
              <Card.Title>Баланс</Card.Title>
              <Card.Text className={`stat-value ${stats.balance >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(stats.balance)}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon savings">🏦</div>
              <Card.Title>Накопления</Card.Title>
              <Card.Text className="stat-value">
                {stats.savingsRate}%
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Графики */}
      <Row className="charts-row">
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Header>
              <Card.Title>Распределение расходов</Card.Title>
            </Card.Header>
            <Card.Body>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={expenseCategories}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {expenseCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [formatCurrency(value), 'Сумма']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Header>
              <Card.Title>Динамика по месяцам</Card.Title>
            </Card.Header>
            <Card.Body>
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={monthlyStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [formatCurrency(value), 'Сумма']} />
                    <Legend />
                    <Bar dataKey="income" name="Доходы" fill="#4CAF50" />
                    <Bar dataKey="expense" name="Расходы" fill="#F44336" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Цели */}
      {activeGoals.length > 0 && (
        <Card className="goals-card">
          <Card.Header>
            <Card.Title>🎯 Активные цели</Card.Title>
          </Card.Header>
          <Card.Body>
            <Row>
              {activeGoals.map((goal, index) => (
                <Col md={4} key={goal.id}>
                  <div className="goal-item">
                    <div className="goal-header">
                      <span className="goal-title">{goal.title}</span>
                      <span className="goal-progress-text">
                        {goal.progress.toFixed(1)}%
                      </span>
                    </div>
                    <ProgressBar 
                      now={goal.progress} 
                      variant="success"
                      className="goal-progress-bar"
                    />
                    <div className="goal-amounts">
                      <span>{formatCurrency(goal.currentAmount)}</span>
                      <span>/</span>
                      <span>{formatCurrency(goal.targetAmount)}</span>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Категории */}
      <Card className="categories-card">
        <Card.Header>
          <Card.Title>📁 Топ категорий</Card.Title>
        </Card.Header>
        <Card.Body>
          <div className="categories-list">
            {expenseCategories.map((cat, index) => (
              <div key={index} className="category-item">
                <div className="category-info">
                  <div 
                    className="category-color"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="category-name">{cat.name}</span>
                </div>
                <span className="category-value">
                  {formatCurrency(cat.value)}
                </span>
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default AnalyticsDashboard;