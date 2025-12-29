import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import './ProfileModal.css';

function ProfileModal({ show, onHide, user, onSave }) {
  const [name, setName] = useState(user?.name || '');

  const handleSave = () => {
    onSave(name);
  };

  const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
  const goals = JSON.parse(localStorage.getItem('financialGoals') || '[]');
  const budgets = JSON.parse(localStorage.getItem('budgets') || '[]');

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>👤 Профиль</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="profileModalContent">
          <div className="profileAvatar">
            {user?.avatar || (user?.name ? user.name.charAt(0).toUpperCase() : '👤')}
          </div>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Имя</Form.Label>
              <Form.Control
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Введите ваше имя"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={user?.email || ''}
                placeholder="email@example.com"
                disabled
              />
            </Form.Group>
          </Form>
          <div className="profileStats">
            <h6>📊 Ваша статистика</h6>
            <div className="statsGrid">
              <div className="statItem">
                <span className="statIcon">💰</span>
                <div>
                  <span className="statValue">{transactions.length}</span>
                  <span className="statLabel">Транзакций</span>
                </div>
              </div>
              <div className="statItem">
                <span className="statIcon">🎯</span>
                <div>
                  <span className="statValue">{goals.length}</span>
                  <span className="statLabel">Целей</span>
                </div>
              </div>
              <div className="statItem">
                <span className="statIcon">📊</span>
                <div>
                  <span className="statValue">{budgets.length}</span>
                  <span className="statLabel">Бюджетов</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Закрыть
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Сохранить
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ProfileModal;