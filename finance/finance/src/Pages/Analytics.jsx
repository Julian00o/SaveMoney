import { useState, useMemo } from 'react';
import { Card, Row, Col, Form, Button, Alert, ProgressBar } from 'react-bootstrap';
import { formatCurrency } from '../utils/currencyFormatter';
import './Analytics.css';

function Analytics() {
  const [timeRange, setTimeRange] = useState('month');
  
  // Загружаем данные из localStorage
  const transactions = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('transactions') || '[]');
    } catch (error) {
      console.error('Error loading transactions:', error);
      return [];
    }
  }, []);
  
  const goals = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('financialGoals') || '[]');
    } catch (error) {
      console.error('Error loading goals:', error);
      return [];
    }
  }, []);

  // Фильтрация по времени
  const filteredTransactions = useMemo(() => {
    if (!transactions || !Array.isArray(transactions)) return [];
    
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate = new Date(0);
    }
    
    return transactions.filter(t => {
      if (!t || !t.date) return false;
      return new Date(t.date) >= startDate;
    });
  }, [transactions, timeRange]);

  // Статистика
  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t && t.type === 'income')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const expense = filteredTransactions
      .filter(t => t && t.type === 'expense')
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    
    const balance = income - expense;
    const avgTransaction = filteredTransactions.length > 0 
      ? (income + expense) / filteredTransactions.length 
      : 0;
    const savingsRate = income > 0 ? ((balance) / income * 100).toFixed(1) : 0;
    const transactionCount = filteredTransactions.length;
    
    return { income, expense, balance, avgTransaction, savingsRate, transactionCount };
  }, [filteredTransactions]);

  // Категории расходов
  const expenseCategories = useMemo(() => {
    const categories = {};
    
    filteredTransactions
      .filter(t => t && t.type === 'expense')
      .forEach(t => {
        const category = t.category || 'Без категории';
        categories[category] = (categories[category] || 0) + (t.amount || 0);
      });
    
    return Object.entries(categories)
      .map(([name, value]) => ({ 
        name, 
        value,
        percentage: stats.expense > 0 ? ((value / stats.expense) * 100).toFixed(1) : 0
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [filteredTransactions, stats.expense]);

  // Ежемесячная статистика
  const monthlyData = useMemo(() => {
    const monthly = {};
    
    filteredTransactions.forEach(t => {
      if (!t || !t.date) return;
      
      const date = new Date(t.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const monthName = date.toLocaleDateString('ru-RU', { month: 'short' });
      
      if (!monthly[monthKey]) {
        monthly[monthKey] = {
          month: monthName,
          income: 0,
          expense: 0,
          balance: 0
        };
      }
      
      if (t.type === 'income') {
        monthly[monthKey].income += t.amount || 0;
      } else {
        monthly[monthKey].expense += t.amount || 0;
      }
      monthly[monthKey].balance = monthly[monthKey].income - monthly[monthKey].expense;
    });
    
    return Object.values(monthly).slice(-6);
  }, [filteredTransactions]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FF6B6B', '#4ECDC4'];

  if (!transactions || transactions.length === 0) {
    return (
      <div className="analytics-page">
        <Alert variant="info" className="empty-analytics">
          <Alert.Heading>📊 Нет данных для анализа</Alert.Heading>
          <p>
            Добавьте несколько транзакций, чтобы увидеть аналитику.
            <br />
            После добавления доходов и расходов здесь появятся графики и статистика.
          </p>
          <Button href="/" variant="primary">
            Добавить первую транзакцию
          </Button>
        </Alert>
      </div>
    );
  }

  // Найти максимальное значение для нормализации
  const maxCategoryValue = expenseCategories.length > 0 
    ? Math.max(...expenseCategories.map(c => c.value))
    : 1;

  return (
    <div className="analytics-page">
      {/* Заголовок */}
      <div className="analytics-header">
        <div className="header-left">
          <h1>📊 Аналитика финансов</h1>
          <p>Глубокий анализ ваших доходов и расходов</p>
        </div>
        <div className="header-right">
          <Form.Select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="time-selector"
          >
            <option value="week">Неделя</option>
            <option value="month">Месяц</option>
            <option value="quarter">Квартал</option>
            <option value="year">Год</option>
            <option value="all">Все время</option>
          </Form.Select>
          <Button 
            variant="outline-primary" 
            onClick={() => window.print()}
            className="print-btn"
          >
            🖨️ Печать
          </Button>
        </div>
      </div>

      {/* Ключевые метрики */}
      <Row className="stats-row">
        <Col md={3} sm={6}>
          <Card className="stat-card income">
            <Card.Body>
              <div className="stat-icon">💰</div>
              <Card.Title>Доходы</Card.Title>
              <Card.Text className="stat-value">
                {formatCurrency(stats.income)}
              </Card.Text>
              <Card.Text className="stat-subtext">
                {filteredTransactions.filter(t => t.type === 'income').length} операций
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card expense">
            <Card.Body>
              <div className="stat-icon">💸</div>
              <Card.Title>Расходы</Card.Title>
              <Card.Text className="stat-value">
                {formatCurrency(stats.expense)}
              </Card.Text>
              <Card.Text className="stat-subtext">
                {filteredTransactions.filter(t => t.type === 'expense').length} операций
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card balance">
            <Card.Body>
              <div className="stat-icon">⚖️</div>
              <Card.Title>Баланс</Card.Title>
              <Card.Text className={`stat-value ${stats.balance >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(stats.balance)}
              </Card.Text>
              <Card.Text className="stat-subtext">
                Накопления: {stats.savingsRate}%
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card avg">
            <Card.Body>
              <div className="stat-icon">📈</div>
              <Card.Title>Средний чек</Card.Title>
              <Card.Text className="stat-value">
                {formatCurrency(stats.avgTransaction)}
              </Card.Text>
              <Card.Text className="stat-subtext">
                Всего: {stats.transactionCount} транзакций
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Категории расходов */}
      <Row className="charts-row">
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Header>
              <Card.Title>🥇 Топ категорий расходов</Card.Title>
            </Card.Header>
            <Card.Body>
              {expenseCategories.length > 0 ? (
                <>
                  {/* Простая визуализация - прогресс-бары */}
                  <div className="categories-visual">
                    {expenseCategories.map((cat, index) => (
                      <div key={index} className="category-visual-item">
                        <div className="category-info">
                          <span 
                            className="category-color-dot"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="category-name">{cat.name}</span>
                          <span className="category-percentage">{cat.percentage}%</span>
                        </div>
                        <ProgressBar 
                          now={(cat.value / maxCategoryValue) * 100}
                          style={{ height: '10px', margin: '8px 0' }}
                        >
                          <ProgressBar 
                            variant="custom" 
                            now={(cat.value / maxCategoryValue) * 100}
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                        </ProgressBar>
                        <div className="category-value-row">
                          <span className="category-value">
                            {formatCurrency(cat.value)}
                          </span>
                          <small className="category-percent">
                            {((cat.value / stats.expense) * 100).toFixed(1)}% от общих расходов
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <Alert variant="info">
                  Нет данных о расходах за выбранный период
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={6}>
          <Card className="chart-card">
            <Card.Header>
              <Card.Title>📅 Динамика по месяцам</Card.Title>
            </Card.Header>
            <Card.Body>
              {monthlyData.length > 0 ? (
                <div className="monthly-chart">
                  <div className="chart-legend">
                    <div className="legend-item">
                      <div className="legend-color income"></div>
                      <span>Доходы</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color expense"></div>
                      <span>Расходы</span>
                    </div>
                  </div>
                  
                  <div className="bars-container">
                    {monthlyData.map((month, index) => {
                      const maxValue = Math.max(month.income, month.expense, 1);
                      return (
                        <div key={index} className="month-bar">
                          <div className="bar-label">{month.month}</div>
                          <div className="bars">
                            <div 
                              className="bar income-bar"
                              style={{ 
                                height: `${(month.income / maxValue) * 100}px`,
                                width: '40%'
                              }}
                              title={`Доходы: ${formatCurrency(month.income)}`}
                            >
                              <div className="bar-value">{formatCurrency(month.income)}</div>
                            </div>
                            <div 
                              className="bar expense-bar"
                              style={{ 
                                height: `${(month.expense / maxValue) * 100}px`,
                                width: '40%'
                              }}
                              title={`Расходы: ${formatCurrency(month.expense)}`}
                            >
                              <div className="bar-value">{formatCurrency(month.expense)}</div>
                            </div>
                          </div>
                          <div className="month-total">
                            Баланс: <span className={month.balance >= 0 ? 'positive' : 'negative'}>
                              {formatCurrency(month.balance)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <Alert variant="info">
                  Нет данных за выбранный период
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Подробная статистика */}
      <Card className="detailed-stats">
        <Card.Header>
          <Card.Title>📊 Подробная статистика</Card.Title>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="detail-section">
                <h5>📝 Распределение расходов</h5>
                <div className="distribution-table">
                  <div className="table-header">
                    <span>Категория</span>
                    <span>Сумма</span>
                    <span>Доля</span>
                  </div>
                  {expenseCategories.map((cat, index) => (
                    <div key={index} className="table-row">
                      <div className="category-cell">
                        <span 
                          className="color-indicator"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        {cat.name}
                      </div>
                      <div className="amount-cell">{formatCurrency(cat.value)}</div>
                      <div className="percentage-cell">
                        <div className="percentage-bar">
                          <div 
                            className="bar-fill"
                            style={{ 
                              width: `${cat.percentage}%`,
                              backgroundColor: COLORS[index % COLORS.length]
                            }}
                          />
                        </div>
                        <span>{cat.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Col>
            
            <Col md={6}>
              <div className="detail-section">
                <h5>🎯 Прогресс целей</h5>
                {goals.length > 0 ? (
                  <div className="goals-progress">
                    {goals.slice(0, 3).map((goal, index) => {
                      const progress = goal.targetAmount > 0 
                        ? (goal.currentAmount / goal.targetAmount) * 100 
                        : 0;
                      return (
                        <div key={index} className="goal-progress-item">
                          <div className="goal-header">
                            <span className="goal-title">{goal.title}</span>
                            <span className="goal-progress-text">{progress.toFixed(1)}%</span>
                          </div>
                          <ProgressBar 
                            now={progress}
                            variant={progress >= 100 ? "success" : "primary"}
                            style={{ height: '8px', margin: '5px 0' }}
                          />
                          <div className="goal-amounts">
                            <span>{formatCurrency(goal.currentAmount)}</span>
                            <span>/</span>
                            <span>{formatCurrency(goal.targetAmount)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Alert variant="info" size="sm">
                    Нет активных целей. Создайте цели на вкладке "Цели"
                  </Alert>
                )}
              </div>
              
              <div className="detail-section">
                <h5>📈 Эффективность</h5>
                <div className="efficiency-stats">
                  <div className="efficiency-item">
                    <span className="label">Коэффициент накоплений</span>
                    <span className={`value ${stats.savingsRate > 20 ? 'positive' : stats.savingsRate > 0 ? 'warning' : 'negative'}`}>
                      {stats.savingsRate}%
                    </span>
                  </div>
                  <div className="efficiency-item">
                    <span className="label">Соотношение доход/расход</span>
                    <span className={`value ${stats.income > stats.expense ? 'positive' : 'negative'}`}>
                      {stats.expense > 0 ? (stats.income / stats.expense).toFixed(2) : '∞'} : 1
                    </span>
                  </div>
                  <div className="efficiency-item">
                    <span className="label">Средний доход на транзакцию</span>
                    <span className="value positive">
                      {formatCurrency(stats.avgTransaction)}
                    </span>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Подсказки */}
      <Alert variant="info" className="analytics-tips">
        <Alert.Heading>💡 Советы по улучшению финансов</Alert.Heading>
        <ul>
          <li>Старайтесь сохранять минимум 20% от дохода</li>
          <li>Следите за крупными категориями расходов</li>
          <li>Устанавливайте финансовые цели и отслеживайте прогресс</li>
          <li>Регулярно анализируйте свои траты</li>
        </ul>
      </Alert>
    </div>
  );
}

export default Analytics;