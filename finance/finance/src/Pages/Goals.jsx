import { useState, useEffect } from 'react';
import { Card, Button, Form, ProgressBar, Alert, Modal, Row, Col } from 'react-bootstrap';
import { formatCurrency } from '../utils/currencyFormatter';
import './Goals.css';

function Goals() {
  const [goals, setGoals] = useState(() => {
    return JSON.parse(localStorage.getItem('financialGoals') || '[]');
  });
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '0',
    deadline: '',
    category: '',
    priority: 'medium',
    description: ''
  });

  const priorities = [
    { value: 'low', label: 'Низкий', color: '#4CAF50' },
    { value: 'medium', label: 'Средний', color: '#FF9800' },
    { value: 'high', label: 'Высокий', color: '#F44336' }
  ];

  const categories = [
    'Накопления', 'Путешествия', 'Техника', 'Образование', 
    'Здоровье', 'Недвижимость', 'Автомобиль', 'Развлечения', 'Другое'
  ];

  useEffect(() => {
    localStorage.setItem('financialGoals', JSON.stringify(goals));
  }, [goals]);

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
      category: '',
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

  const totalGoalsValue = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalProgress = totalGoalsValue > 0 ? (totalSaved / totalGoalsValue * 100).toFixed(1) : 0;
  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  const getPriorityColor = (priority) => {
    return priorities.find(p => p.value === priority)?.color || '#666';
  };

  const getDaysLeft = (deadline) => {
    if (!deadline) return null;
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  return (
    <div className="goals-page">
      {/* Заголовок */}
      <div className="goals-header">
        <div className="header-left">
          <h1>🎯 Финансовые цели</h1>
          <p>Ставьте цели и отслеживайте прогресс</p>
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
              <Card.Text className="stat-subtext">
                {activeGoals.length} активных, {completedGoals.length} выполнено
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon">💰</div>
              <Card.Title>Общая цель</Card.Title>
              <Card.Text className="stat-value">{formatCurrency(totalGoalsValue)}</Card.Text>
              <Card.Text className="stat-subtext">
                {formatCurrency(totalSaved)} собрано
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon">📊</div>
              <Card.Title>Прогресс</Card.Title>
              <Card.Text className="stat-value">{totalProgress}%</Card.Text>
              <ProgressBar now={totalProgress} style={{ height: '8px', marginTop: '10px' }} />
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-icon">⏱️</div>
              <Card.Title>Ближайшая цель</Card.Title>
              <Card.Text className="stat-value">
                {activeGoals.length > 0 
                  ? activeGoals[0]?.title?.substring(0, 15) + '...'
                  : 'Нет'
                }
              </Card.Text>
              <Card.Text className="stat-subtext">
                {activeGoals.length > 0 && activeGoals[0]?.deadline 
                  ? `${getDaysLeft(activeGoals[0].deadline)} дней осталось`
                  : 'Добавьте цель'
                }
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Активные цели */}
      <Card className="section-card">
        <Card.Header>
          <Card.Title>📈 Активные цели ({activeGoals.length})</Card.Title>
        </Card.Header>
        <Card.Body>
          {activeGoals.length === 0 ? (
            <Alert variant="info">
              Нет активных целей. Создайте новую цель для начала отслеживания.
            </Alert>
          ) : (
            <div className="goals-grid">
              {activeGoals.map(goal => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100;
                const daysLeft = getDaysLeft(goal.deadline);
                const neededMonthly = daysLeft > 0 
                  ? Math.ceil((goal.targetAmount - goal.currentAmount) / (daysLeft / 30))
                  : 0;
                
                return (
                  <Card key={goal.id} className="goal-card">
                    <Card.Body>
                      <div className="goal-header">
                        <div className="goal-title-section">
                          <h5 className="goal-title">{goal.title}</h5>
                          <span 
                            className="goal-priority"
                            style={{ backgroundColor: getPriorityColor(goal.priority) }}
                          >
                            {priorities.find(p => p.value === goal.priority)?.label}
                          </span>
                        </div>
                        <div className="goal-actions">
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => {
                              setEditingGoal(goal);
                              setShowEditModal(true);
                            }}
                          >
                            ✏️
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteGoal(goal.id)}
                          >
                            🗑️
                          </Button>
                        </div>
                      </div>
                      
                      {goal.description && (
                        <p className="goal-description">{goal.description}</p>
                      )}
                      
                      <div className="goal-progress">
                        <div className="progress-info">
                          <span className="progress-percent">{progress.toFixed(1)}%</span>
                          <span className="progress-amounts">
                            {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                          </span>
                        </div>
                        <ProgressBar now={progress} style={{ height: '10px', marginBottom: '15px' }} />
                      </div>
                      
                      <div className="goal-details">
                        <div className="detail-item">
                          <span className="detail-label">Категория:</span>
                          <span className="detail-value">{goal.category || 'Не указана'}</span>
                        </div>
                        
                        <div className="detail-item">
                          <span className="detail-label">Дедлайн:</span>
                          <span className="detail-value">
                            {goal.deadline 
                              ? new Date(goal.deadline).toLocaleDateString('ru-RU')
                              : 'Не установлен'
                            }
                            {daysLeft !== null && daysLeft > 0 && (
                              <span className="days-left"> ({daysLeft} дней)</span>
                            )}
                          </span>
                        </div>
                        
                        {neededMonthly > 0 && (
                          <div className="detail-item">
                            <span className="detail-label">В месяц нужно:</span>
                            <span className="detail-value">{formatCurrency(neededMonthly)}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="goal-quick-actions">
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
        <Card className="section-card completed">
          <Card.Header>
            <Card.Title>✅ Выполненные цели ({completedGoals.length})</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="goals-grid">
              {completedGoals.map(goal => (
                <Card key={goal.id} className="goal-card completed">
                  <Card.Body>
                    <div className="goal-header">
                      <div className="goal-title-section">
                        <h5 className="goal-title">{goal.title}</h5>
                        <span className="goal-status-completed">✅ Выполнено!</span>
                      </div>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDeleteGoal(goal.id)}
                      >
                        🗑️
                      </Button>
                    </div>
                    
                    <div className="goal-progress">
                      <ProgressBar variant="success" now={100} style={{ height: '8px' }} />
                    </div>
                    
                    <div className="goal-details">
                      <div className="detail-item">
                        <span className="detail-label">Собрано:</span>
                        <span className="detail-value">{formatCurrency(goal.currentAmount)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Цель:</span>
                        <span className="detail-value">{formatCurrency(goal.targetAmount)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Завершено:</span>
                        <span className="detail-value">
                          {goal.deadline 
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

      {/* Модальное окно добавления цели */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>🎯 Новая финансовая цель</Modal.Title>
        </Modal.Header>
        <Modal.Body>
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
            
            <Form.Group className="mb-3">
              <Form.Label>Категория</Form.Label>
              <Form.Select
                value={newGoal.category}
                onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
              >
                <option value="">Выберите категорию</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Приоритет</Form.Label>
                  <Form.Select
                    value={newGoal.priority}
                    onChange={(e) => setNewGoal({...newGoal, priority: e.target.value})}
                  >
                    {priorities.map(p => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Дедлайн</Form.Label>
                  <Form.Control
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Описание (необязательно)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Дополнительная информация о цели..."
                value={newGoal.description}
                onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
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
        </Modal.Footer>
      </Modal>

      {/* Модальное окно редактирования цели */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>✏️ Редактирование цели</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingGoal && (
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
              
              <Form.Group className="mb-3">
                <Form.Label>Категория</Form.Label>
                <Form.Select
                  value={editingGoal.category}
                  onChange={(e) => setEditingGoal({...editingGoal, category: e.target.value})}
                >
                  <option value="">Выберите категорию</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </Form.Select>
              </Form.Group>
              
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Приоритет</Form.Label>
                    <Form.Select
                      value={editingGoal.priority}
                      onChange={(e) => setEditingGoal({...editingGoal, priority: e.target.value})}
                    >
                      {priorities.map(p => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Дедлайн</Form.Label>
                    <Form.Control
                      type="date"
                      value={editingGoal.deadline}
                      onChange={(e) => setEditingGoal({...editingGoal, deadline: e.target.value})}
                    />
                  </Form.Group>
                </Col>
              </Row>
              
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
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Отмена
          </Button>
          <Button 
            variant="primary" 
            onClick={handleEditGoal}
            disabled={!editingGoal?.title || !editingGoal?.targetAmount}
          >
            Сохранить изменения
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Подсказки */}
      <Card className="tips-card">
        <Card.Body>
          <h5>💡 Советы по достижению целей:</h5>
          <ul className="tips-list">
            <li>Начинайте с небольших, достижимых целей</li>
            <li>Устанавливайте реалистичные сроки</li>
            <li>Автоматизируйте накопления (например, откладывайте 10% от каждого дохода)</li>
            <li>Регулярно пересматривайте прогресс и при необходимости корректируйте цели</li>
            <li>Празднуйте достижение промежуточных результатов</li>
          </ul>
        </Card.Body>
      </Card>
    </div>
  );
}

export default Goals;