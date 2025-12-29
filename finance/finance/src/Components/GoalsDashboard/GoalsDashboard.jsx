import { useState, useMemo } from 'react';
import { Card, Button, Form, ProgressBar, Alert, Row, Col } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currencyFormatter';
import './GoalsDashboard.css';

function GoalsDashboard({ goals, setGoals }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '0',
    deadline: '',
    category: 'Накопления',
    priority: 'medium',
    description: ''
  });

  const priorities = [
    { value: 'low', label: 'Низкий', color: '#4CAF50', icon: '🔵' },
    { value: 'medium', label: 'Средний', color: '#FF9800', icon: '🟡' },
    { value: 'high', label: 'Высокий', color: '#F44336', icon: '🔴' }
  ];

  const categories = [
    'Накопления', 'Путешествия', 'Техника', 'Образование', 
    'Здоровье', 'Недвижимость', 'Автомобиль', 'Развлечения', 'Другое'
  ];

  // Фильтрация целей
  const activeGoals = useMemo(() => 
    goals.filter(g => !g.completed), 
  [goals]);

  const completedGoals = useMemo(() => 
    goals.filter(g => g.completed), 
  [goals]);

  // Статистика
  const stats = useMemo(() => {
    const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
    const totalCurrent = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
    const totalProgress = totalTarget > 0 ? (totalCurrent / totalTarget * 100).toFixed(1) : 0;
    const nearestGoal = activeGoals.length > 0 
      ? activeGoals.reduce((nearest, goal) => {
          if (!goal.deadline) return nearest;
          const daysLeft = getDaysLeft(goal.deadline);
          return daysLeft < getDaysLeft(nearest?.deadline || Infinity) ? goal : nearest;
        })
      : null;

    return {
      totalTarget,
      totalCurrent,
      totalProgress,
      nearestGoal,
      activeCount: activeGoals.length,
      completedCount: completedGoals.length
    };
  }, [goals, activeGoals, completedGoals]);

  const getDaysLeft = (deadline) => {
    if (!deadline) return Infinity;
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const getPriorityInfo = (priority) => {
    return priorities.find(p => p.value === priority) || priorities[1];
  };

  const handleAddGoal = () => {
    if (!newGoal.title || !newGoal.targetAmount) return;
    
    const goal = {
      id: Date.now().toString(),
      ...newGoal,
      targetAmount: Number(newGoal.targetAmount),
      currentAmount: Number(newGoal.currentAmount),
      completed: Number(newGoal.currentAmount) >= Number(newGoal.targetAmount),
      createdAt: new Date().toISOString()
    };
    
    setGoals(prev => [...prev, goal]);
    setNewGoal({
      title: '',
      targetAmount: '',
      currentAmount: '0',
      deadline: '',
      category: 'Накопления',
      priority: 'medium',
      description: ''
    });
    setShowAddModal(false);
  };

  const handleEditGoal = () => {
    if (!editingGoal) return;
    
    setGoals(prev => prev.map(goal => 
      goal.id === editingGoal.id 
        ? {
            ...editingGoal,
            targetAmount: Number(editingGoal.targetAmount),
            currentAmount: Number(editingGoal.currentAmount),
            completed: Number(editingGoal.currentAmount) >= Number(editingGoal.targetAmount)
          }
        : goal
    ));
    
    setEditingGoal(null);
    setShowEditModal(false);
  };

  const handleDeleteGoal = (id) => {
    if (window.confirm('Удалить эту цель?')) {
      setGoals(prev => prev.filter(goal => goal.id !== id));
    }
  };

  const handleAddAmount = (id, amount) => {
    setGoals(prev => prev.map(goal => {
      if (goal.id === id) {
        const newAmount = goal.currentAmount + amount;
        return {
          ...goal,
          currentAmount: newAmount,
          completed: newAmount >= goal.targetAmount
        };
      }
      return goal;
    }));
  };

  const getNeededMonthly = (goal) => {
    const daysLeft = getDaysLeft(goal.deadline);
    const amountLeft = goal.targetAmount - goal.currentAmount;
    
    if (daysLeft > 0 && amountLeft > 0) {
      return Math.ceil(amountLeft / (daysLeft / 30));
    }
    return 0;
  };

  return (
    <div className="goals-dashboard">
      {/* Заголовок и статистика */}
      <div className="goals-header">
        <div className="header-left">
          <h2>🎯 Финансовые цели</h2>
          <p>Планируйте и отслеживайте ваши финансовые цели</p>
        </div>
        <div className="header-right">
          <Button 
            variant="primary" 
            size="lg"
            onClick={() => setShowAddModal(true)}
          >
            + Новая цель
          </Button>
        </div>
      </div>

      {/* Общая статистика */}
      <Row className="goals-stats">
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon">🎯</div>
              <Card.Title>Всего целей</Card.Title>
              <Card.Text className="stat-value">{goals.length}</Card.Text>
              <div className="stat-details">
                <span className="stat-detail active">{stats.activeCount} активных</span>
                <span className="stat-detail completed">{stats.completedCount} выполнено</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon">💰</div>
              <Card.Title>Общая цель</Card.Title>
              <Card.Text className="stat-value">{formatCurrency(stats.totalTarget)}</Card.Text>
              <div className="stat-progress">
                <span className="progress-text">{stats.totalProgress}%</span>
                <ProgressBar now={stats.totalProgress} style={{ height: '6px' }} />
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon">🏦</div>
              <Card.Title>Собрано</Card.Title>
              <Card.Text className="stat-value">{formatCurrency(stats.totalCurrent)}</Card.Text>
              <div className="stat-details">
                <span className="stat-detail">
                  Осталось: {formatCurrency(stats.totalTarget - stats.totalCurrent)}
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon">⏱️</div>
              <Card.Title>Ближайшая цель</Card.Title>
              <Card.Text className="stat-value">
                {stats.nearestGoal 
                  ? formatCurrency(stats.nearestGoal.targetAmount - stats.nearestGoal.currentAmount)
                  : '-'
                }
              </Card.Text>
              <div className="stat-details">
                {stats.nearestGoal && (
                  <span className="stat-detail">
                    {getDaysLeft(stats.nearestGoal.deadline)} дней осталось
                  </span>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Активные цели */}
      <Card className="goals-section">
        <Card.Header>
          <div className="section-header">
            <h4>📈 Активные цели ({activeGoals.length})</h4>
            <span className="section-badge">Требуют внимания</span>
          </div>
        </Card.Header>
        <Card.Body>
          {activeGoals.length === 0 ? (
            <Alert variant="info" className="empty-goals">
              <div className="empty-content">
                <span className="empty-icon">🎯</span>
                <div>
                  <h5>Нет активных целей</h5>
                  <p>Создайте новую цель для начала отслеживания</p>
                </div>
              </div>
            </Alert>
          ) : (
            <div className="goals-grid">
              {activeGoals.map(goal => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100;
                const daysLeft = getDaysLeft(goal.deadline);
                const neededMonthly = getNeededMonthly(goal);
                const priorityInfo = getPriorityInfo(goal.priority);
                
                return (
                  <Card key={goal.id} className="goal-card">
                    <Card.Body>
                      <div className="goal-header">
                        <div className="goal-title-section">
                          <h5 className="goal-title">{goal.title}</h5>
                          <div className="goal-tags">
                            <span 
                              className="goal-priority"
                              style={{ 
                                backgroundColor: priorityInfo.color,
                                color: 'white'
                              }}
                            >
                              {priorityInfo.icon} {priorityInfo.label}
                            </span>
                            <span className="goal-category">{goal.category}</span>
                          </div>
                        </div>
                        <div className="goal-actions">
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => {
                              setEditingGoal(goal);
                              setShowEditModal(true);
                            }}
                            title="Редактировать"
                          >
                            ✏️
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteGoal(goal.id)}
                            title="Удалить"
                          >
                            🗑️
                          </Button>
                        </div>
                      </div>
                      
                      {goal.description && (
                        <p className="goal-description">{goal.description}</p>
                      )}
                      
                      <div className="goal-progress">
                        <div className="progress-header">
                          <span className="progress-percent">{progress.toFixed(1)}%</span>
                          <span className="progress-amounts">
                            {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                          </span>
                        </div>
                        <ProgressBar now={progress} style={{ height: '10px', borderRadius: '5px' }} />
                      </div>
                      
                      <div className="goal-details">
                        {goal.deadline && (
                          <div className="detail-item">
                            <span className="detail-label">📅 Дедлайн:</span>
                            <span className="detail-value">
                              {new Date(goal.deadline).toLocaleDateString('ru-RU')}
                              {daysLeft > 0 && (
                                <span className="days-left"> ({daysLeft} дней)</span>
                              )}
                            </span>
                          </div>
                        )}
                        
                        {neededMonthly > 0 && (
                          <div className="detail-item">
                            <span className="detail-label">💰 В месяц:</span>
                            <span className="detail-value">{formatCurrency(neededMonthly)}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="goal-quick-actions">
                        <span className="quick-action-label">Быстро добавить:</span>
                        <div className="quick-action-buttons">
                          <Button 
                            variant="outline-success" 
                            size="sm"
                            onClick={() => handleAddAmount(goal.id, 1000)}
                          >
                            +1,000 ₽
                          </Button>
                          <Button 
                            variant="outline-success" 
                            size="sm"
                            onClick={() => handleAddAmount(goal.id, 5000)}
                          >
                            +5,000 ₽
                          </Button>
                          <Button 
                            variant="outline-success" 
                            size="sm"
                            onClick={() => handleAddAmount(goal.id, 10000)}
                          >
                            +10,000 ₽
                          </Button>
                        </div>
                        <div className="custom-amount">
                          <Form.Control 
                            type="number"
                            placeholder="Другая сумма"
                            size="sm"
                            style={{ maxWidth: '120px' }}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && e.target.value) {
                                handleAddAmount(goal.id, Number(e.target.value));
                                e.target.value = '';
                              }
                            }}
                          />
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                );
              })}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Выполненные цели */}
      {completedGoals.length > 0 && (
        <Card className="goals-section completed">
          <Card.Header>
            <div className="section-header">
              <h4>✅ Выполненные цели ({completedGoals.length})</h4>
              <span className="section-badge success">Успех!</span>
            </div>
          </Card.Header>
          <Card.Body>
            <div className="goals-grid">
              {completedGoals.map(goal => (
                <Card key={goal.id} className="goal-card completed">
                  <Card.Body>
                    <div className="goal-header">
                      <div className="goal-title-section">
                        <h5 className="goal-title">
                          {goal.title}
                          <span className="completed-badge">✅ Выполнено!</span>
                        </h5>
                        <div className="goal-tags">
                          <span className="goal-category">{goal.category}</span>
                        </div>
                      </div>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDeleteGoal(goal.id)}
                        title="Удалить"
                      >
                        🗑️
                      </Button>
                    </div>
                    
                    <div className="goal-progress completed">
                      <ProgressBar variant="success" now={100} style={{ height: '8px' }} />
                      <div className="progress-details">
                        <span className="progress-amount">
                          {formatCurrency(goal.currentAmount)} собрано
                        </span>
                        <span className="progress-date">
                          Завершено: {goal.deadline 
                            ? new Date(goal.deadline).toLocaleDateString('ru-RU')
                            : 'Без срока'
                          }
                        </span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Советы */}
      <Card className="tips-section">
        <Card.Body>
          <h5>💡 Советы по достижению целей</h5>
          <div className="tips-grid">
            <div className="tip-item">
              <div className="tip-icon">🎯</div>
              <div className="tip-content">
                <h6>Начинайте с малого</h6>
                <p>Ставьте небольшие, достижимые цели для поддержания мотивации</p>
              </div>
            </div>
            <div className="tip-item">
              <div className="tip-icon">📅</div>
              <div className="tip-content">
                <h6>Устанавливайте сроки</h6>
                <p>Четкие дедлайны помогают сохранять фокус и дисциплину</p>
              </div>
            </div>
            <div className="tip-item">
              <div className="tip-icon">💰</div>
              <div className="tip-content">
                <h6>Автоматизируйте накопления</h6>
                <p>Настройте автоматические переводы на цели</p>
              </div>
            </div>
            <div className="tip-item">
              <div className="tip-icon">📊</div>
              <div className="tip-content">
                <h6>Следите за прогрессом</h6>
                <p>Регулярно проверяйте прогресс и корректируйте цели</p>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Модальное окно добавления цели */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>🎯 Новая финансовая цель</h3>
              <Button 
                variant="link" 
                onClick={() => setShowAddModal(false)}
                className="close-btn"
              >
                ✕
              </Button>
            </div>
            <div className="modal-body">
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Название цели *</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Например: Новый ноутбук"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                  />
                </Form.Group>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Целевая сумма (₽) *</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="150000"
                        value={newGoal.targetAmount}
                        onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Уже собрано (₽)</Form.Label>
                      <Form.Control
                        type="number"
                        placeholder="0"
                        value={newGoal.currentAmount}
                        onChange={(e) => setNewGoal({...newGoal, currentAmount: e.target.value})}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Приоритет</Form.Label>
                      <Form.Select
                        value={newGoal.priority}
                        onChange={(e) => setNewGoal({...newGoal, priority: e.target.value})}
                      >
                        {priorities.map(p => (
                          <option key={p.value} value={p.value}>
                            {p.icon} {p.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Категория</Form.Label>
                      <Form.Select
                        value={newGoal.category}
                        onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Дедлайн (опционально)</Form.Label>
                  <Form.Control
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Описание (опционально)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Дополнительная информация о цели..."
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                  />
                </Form.Group>
              </Form>
            </div>
            <div className="modal-footer">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                Отмена
              </Button>
              <Button 
                variant="primary" 
                onClick={handleAddGoal}
                disabled={!newGoal.title || !newGoal.targetAmount}
              >
                Создать цель
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно редактирования */}
      {showEditModal && editingGoal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>✏️ Редактирование цели</h3>
              <Button 
                variant="link" 
                onClick={() => setShowEditModal(false)}
                className="close-btn"
              >
                ✕
              </Button>
            </div>
            <div className="modal-body">
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Название цели *</Form.Label>
                  <Form.Control
                    type="text"
                    value={editingGoal.title}
                    onChange={(e) => setEditingGoal({...editingGoal, title: e.target.value})}
                  />
                </Form.Group>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Целевая сумма (₽) *</Form.Label>
                      <Form.Control
                        type="number"
                        value={editingGoal.targetAmount}
                        onChange={(e) => setEditingGoal({...editingGoal, targetAmount: e.target.value})}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Текущая сумма (₽)</Form.Label>
                      <Form.Control
                        type="number"
                        value={editingGoal.currentAmount}
                        onChange={(e) => setEditingGoal({...editingGoal, currentAmount: e.target.value})}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Приоритет</Form.Label>
                      <Form.Select
                        value={editingGoal.priority}
                        onChange={(e) => setEditingGoal({...editingGoal, priority: e.target.value})}
                      >
                        {priorities.map(p => (
                          <option key={p.value} value={p.value}>
                            {p.icon} {p.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Категория</Form.Label>
                      <Form.Select
                        value={editingGoal.category}
                        onChange={(e) => setEditingGoal({...editingGoal, category: e.target.value})}
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Дедлайн</Form.Label>
                  <Form.Control
                    type="date"
                    value={editingGoal.deadline}
                    onChange={(e) => setEditingGoal({...editingGoal, deadline: e.target.value})}
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Описание</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={editingGoal.description}
                    onChange={(e) => setEditingGoal({...editingGoal, description: e.target.value})}
                  />
                </Form.Group>
              </Form>
            </div>
            <div className="modal-footer">
              <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                Отмена
              </Button>
              <Button 
                variant="primary" 
                onClick={handleEditGoal}
                disabled={!editingGoal.title || !editingGoal.targetAmount}
              >
                Сохранить изменения
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GoalsDashboard;