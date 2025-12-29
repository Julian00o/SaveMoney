import { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert, ProgressBar } from 'react-bootstrap';
import { formatCurrency } from '../../utils/currencyFormatter';
import './GoalDistribution.css';

function GoalDistribution({ show, onHide, incomeAmount, goals, onDistribute }) {
  const [distribution, setDistribution] = useState({});
  const [totalDistributed, setTotalDistributed] = useState(0);
  const [error, setError] = useState('');
  const [suggestedPercent, setSuggestedPercent] = useState(30);

  useEffect(() => {
    if (show && goals.length > 0) {
      const initialDistribution = {};
      goals.forEach(goal => {
        if (!goal.completed) {
          initialDistribution[goal.id] = 0;
        }
      });
      setDistribution(initialDistribution);
      setTotalDistributed(0);
      setError('');
      
      // Автоматически предлагаем распределить 30%
      setTimeout(() => handleQuickDistribute(30), 100);
    }
  }, [show, goals]);

  useEffect(() => {
    const total = Object.values(distribution).reduce((sum, amount) => sum + amount, 0);
    setTotalDistributed(total);
  }, [distribution]);

  const handleAmountChange = (goalId, amount) => {
    const numAmount = Number(amount) || 0;
    setDistribution(prev => ({
      ...prev,
      [goalId]: numAmount
    }));
  };

  const handlePercentageChange = (goalId, percentage) => {
    const amount = Math.round((incomeAmount * percentage) / 100);
    handleAmountChange(goalId, amount);
  };

  const handleQuickDistribute = (percentage) => {
    const newDistribution = {};
    const activeGoals = goals.filter(g => !g.completed);
    
    if (activeGoals.length === 0) {
      setError('🎯 Нет активных целей для распределения');
      return;
    }

    const amountPerGoal = Math.round((incomeAmount * percentage) / activeGoals.length);
    
    activeGoals.forEach(goal => {
      newDistribution[goal.id] = amountPerGoal;
    });

    setDistribution(newDistribution);
    setSuggestedPercent(percentage);
  };

  const handleSmartDistribute = () => {
    const activeGoals = goals.filter(g => !g.completed);
    if (activeGoals.length === 0) return;

    const newDistribution = {};
    const totalRemaining = activeGoals.reduce((sum, goal) => {
      const remaining = goal.targetAmount - goal.currentAmount;
      return sum + Math.max(0, remaining);
    }, 0);

    activeGoals.forEach(goal => {
      const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
      const share = totalRemaining > 0 ? remaining / totalRemaining : 0;
      const suggestedAmount = Math.round(incomeAmount * 0.3 * share); // 30% от дохода распределяем по нуждам
      newDistribution[goal.id] = suggestedAmount;
    });

    setDistribution(newDistribution);
    setSuggestedPercent(30);
  };

  const handleSubmit = () => {
    if (totalDistributed > incomeAmount) {
      setError(`⚠️ Распределено ${formatCurrency(totalDistributed)}, но доход только ${formatCurrency(incomeAmount)}`);
      return;
    }

    if (totalDistributed === 0) {
      setError('💰 Распределите хотя бы часть дохода на цели');
      return;
    }

    onDistribute(distribution);
    onHide();
    
    // Показываем успешное уведомление
    const event = new CustomEvent('showNotification', {
      detail: {
        type: 'success',
        message: `🎉 Успешно распределено ${formatCurrency(totalDistributed)} на цели!`
      }
    });
    window.dispatchEvent(event);
  };

  const activeGoals = goals.filter(g => !g.completed);
  const remaining = incomeAmount - totalDistributed;
  const remainingPercentage = incomeAmount > 0 ? Math.round((remaining / incomeAmount) * 100) : 0;

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '1.2rem'
            }}>
              💰
            </div>
            <div>
              <div>Распределение дохода</div>
              <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>
                {formatCurrency(incomeAmount)} доступно
              </div>
            </div>
          </div>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="goal-distribution-summary">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h5>💰 Доход: {formatCurrency(incomeAmount)}</h5>
              <p className={remaining >= 0 ? 'summary-positive' : 'summary-negative'}>
                📊 Распределено: {formatCurrency(totalDistributed)} ({100 - remainingPercentage}%) | 
                💵 Остаток: {formatCurrency(remaining)} ({remainingPercentage}%)
              </p>
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '0.9rem'
            }}>
              Рекомендуем распределить 30-50%
            </div>
          </div>
          
          <ProgressBar style={{ marginTop: '15px', height: '8px' }}>
            <ProgressBar 
              variant="success" 
              now={totalDistributed / incomeAmount * 100} 
              key={1}
              label={`${Math.round(totalDistributed / incomeAmount * 100)}%`}
            />
          </ProgressBar>
        </div>

        {error && (
          <Alert 
            variant="danger" 
            onClose={() => setError('')} 
            dismissible
            style={{ borderRadius: '10px', border: 'none' }}
          >
            {error}
          </Alert>
        )}

        {/* Быстрое распределение */}
        <div className="quick-distribute">
          <p>⚡ Быстрое распределение:</p>
          <div className="quick-distribute-buttons">
            <Button 
              variant={suggestedPercent === 10 ? "primary" : "outline-primary"} 
              size="sm" 
              onClick={() => handleQuickDistribute(10)}
            >
              10% ({formatCurrency(incomeAmount * 0.1)})
            </Button>
            <Button 
              variant={suggestedPercent === 20 ? "primary" : "outline-primary"} 
              size="sm" 
              onClick={() => handleQuickDistribute(20)}
            >
              20% ({formatCurrency(incomeAmount * 0.2)})
            </Button>
            <Button 
              variant={suggestedPercent === 30 ? "primary" : "outline-primary"} 
              size="sm" 
              onClick={() => handleQuickDistribute(30)}
            >
              30% ({formatCurrency(incomeAmount * 0.3)})
            </Button>
            <Button 
              variant={suggestedPercent === 50 ? "primary" : "outline-primary"} 
              size="sm" 
              onClick={() => handleQuickDistribute(50)}
            >
              50% ({formatCurrency(incomeAmount * 0.5)})
            </Button>
          </div>
          <Button 
            variant="outline-success" 
            size="sm" 
            onClick={handleSmartDistribute}
            style={{ marginTop: '10px', width: '100%' }}
          >
            🧠 Умное распределение (по потребностям целей)
          </Button>
        </div>

        {/* Список целей */}
        {activeGoals.length === 0 ? (
          <Alert variant="info" style={{ borderRadius: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.2rem' }}>🎯</span>
              <div>
                <strong>Нет активных целей</strong>
                <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                  Создайте финансовые цели на странице "Цели"
                </div>
              </div>
            </div>
          </Alert>
        ) : (
          <div>
            <h6 className="goal-distribution-section-title">
              📝 Распределение по целям ({activeGoals.length} активных):
            </h6>
            {activeGoals.map(goal => {
              const amount = distribution[goal.id] || 0;
              const percentage = incomeAmount > 0 ? Math.round((amount / incomeAmount) * 100) : 0;
              const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
              const withNewAmount = goal.currentAmount + amount;
              const newProgress = goal.targetAmount > 0 ? (withNewAmount / goal.targetAmount) * 100 : 0;
              
              return (
                <div key={goal.id} className="goal-distribution-item">
                  <div className="goal-distribution-item-header">
                    <div style={{ flex: 1 }}>
                      <div className="goal-distribution-item-title">
                        {goal.title}
                        {goal.deadline && (
                          <span style={{
                            fontSize: '0.8rem',
                            marginLeft: '10px',
                            color: '#6c757d'
                          }}>
                            📅 до {new Date(goal.deadline).toLocaleDateString('ru-RU')}
                          </span>
                        )}
                      </div>
                      <div className="goal-distribution-item-progress">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                          <span>Прогресс: {progress.toFixed(1)}% → {newProgress.toFixed(1)}%</span>
                          <span>{formatCurrency(goal.currentAmount)} → {formatCurrency(withNewAmount)} / {formatCurrency(goal.targetAmount)}</span>
                        </div>
                        <ProgressBar>
                          <ProgressBar variant="info" now={progress} key={1} />
                          <ProgressBar variant="success" now={newProgress - progress} key={2} />
                        </ProgressBar>
                      </div>
                    </div>
                    <div className="goal-distribution-item-amount">
                      {formatCurrency(amount)} ({percentage}%)
                    </div>
                  </div>
                  
                  <div className="goal-distribution-item-inputs">
                    <div style={{ position: 'relative' }}>
                      <Form.Control
                        type="number"
                        placeholder="Введите сумму"
                        value={amount || ''}
                        onChange={(e) => handleAmountChange(goal.id, e.target.value)}
                        min="0"
                        step="100"
                        style={{ paddingLeft: '40px' }}
                      />
                      <span style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#667eea',
                        fontWeight: 'bold'
                      }}>
                        ₽
                      </span>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Form.Control
                        type="number"
                        placeholder="%"
                        value={percentage || ''}
                        onChange={(e) => handlePercentageChange(goal.id, e.target.value)}
                        min="0"
                        max="100"
                        step="1"
                        className="percentage-input"
                        style={{ paddingRight: '30px' }}
                      />
                      <span style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#6c757d'
                      }}>
                        %
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onHide}>
          Пропустить
        </Button>
        <Button 
          variant="primary" 
          onClick={handleSubmit}
          disabled={totalDistributed === 0 || totalDistributed > incomeAmount}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            padding: '10px 30px',
            fontWeight: '600'
          }}
        >
          ✅ Распределить {formatCurrency(totalDistributed)}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default GoalDistribution;