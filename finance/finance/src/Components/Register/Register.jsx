import React, { useState } from 'react';
import { Button, Form, Container, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    avatar: '👤',
    currency: 'RUB'
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const currencies = [
    { value: 'RUB', label: 'Рубль (₽)', symbol: '₽' },
    { value: 'USD', label: 'Доллар ($)', symbol: '$' },
    { value: 'EUR', label: 'Евро (€)', symbol: '€' },
    { value: 'KZT', label: 'Тенге (₸)', symbol: '₸' },
    { value: 'BYN', label: 'Бел. рубль (Br)', symbol: 'Br' }
  ];

  const avatars = [
    '👤', '👨', '👩', '👨‍💼', '👩‍💼', '🧑‍🎓', '🧑‍💼', '👨‍🍳', '👩‍🍳', 
    '👨‍🔬', '👩‍🔬', '👨‍🚀', '👩‍🚀', '🦸', '🦸‍♀️', '🧙', '🧙‍♀️'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarSelect = (avatar) => {
    setFormData(prev => ({
      ...prev,
      avatar
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      throw new Error('Введите ваше имя');
    }

    if (!formData.email.trim()) {
      throw new Error('Введите ваш email');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      throw new Error('Введите корректный email');
    }

    if (formData.password.length < 6) {
      throw new Error('Пароль должен содержать минимум 6 символов');
    }

    if (!/[A-Z]/.test(formData.password)) {
      throw new Error('Пароль должен содержать хотя бы одну заглавную букву');
    }

    if (!/[0-9]/.test(formData.password)) {
      throw new Error('Пароль должен содержать хотя бы одну цифру');
    }

    if (formData.password !== formData.confirmPassword) {
      throw new Error('Пароли не совпадают');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      validateForm();

      // TODO: Интеграция с backend API для реальной регистрации
      // const response = await fetch('/api/auth/register', { ... });
      
      // Имитация задержки API
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Сохраняем пользователя в localStorage
      const userData = {
        name: formData.name,
        email: formData.email,
        avatar: formData.avatar,
        currency: formData.currency,
        joined: new Date().toISOString(),
        settings: {
          darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
          currency: formData.currency,
          language: 'ru',
          notifications: true
        }
      };

      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      setSuccess(true);
      
      // Перенаправляем через 2 секунды
      setTimeout(() => {
        navigate('/');
      }, 2000);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="register-logo">
            <span>💰</span>
            <h1>MoneyFlow</h1>
          </div>
          <h2 className="register-title">Создайте аккаунт</h2>
          <p className="register-subtitle">
            Начните управлять своими финансами эффективно
          </p>
        </div>

        {error && (
          <Alert variant="danger" className="register-alert">
            <span className="alert-icon">⚠️</span>
            {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" className="register-alert success">
            <span className="alert-icon">✅</span>
            Аккаунт успешно создан! Перенаправляем на главную страницу...
          </Alert>
        )}

        <Form onSubmit={handleSubmit} className="register-form">
          <div className="avatar-section">
            <label className="avatar-label">Выберите аватар</label>
            <div className="avatar-grid">
              {avatars.map((avatar, index) => (
                <button
                  key={index}
                  type="button"
                  className={`avatar-option ${formData.avatar === avatar ? 'selected' : ''}`}
                  onClick={() => handleAvatarSelect(avatar)}
                >
                  {avatar}
                </button>
              ))}
            </div>
            <div className="current-avatar">
              <span className="avatar-preview">{formData.avatar}</span>
              <span>Ваш аватар</span>
            </div>
          </div>

          <Form.Group controlId="formName" className="mb-3">
            <Form.Label>
              <span className="form-label-icon">👤</span>
              Имя
            </Form.Label>
            <Form.Control
              type="text"
              name="name"
              placeholder="Введите ваше имя"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading || success}
              className="form-input"
            />
          </Form.Group>

          <Form.Group controlId="formEmail" className="mb-3">
            <Form.Label>
              <span className="form-label-icon">📧</span>
              Email
            </Form.Label>
            <Form.Control
              type="email"
              name="email"
              placeholder="example@email.com"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading || success}
              className="form-input"
            />
          </Form.Group>

          <Form.Group controlId="formCurrency" className="mb-3">
            <Form.Label>
              <span className="form-label-icon">💰</span>
              Основная валюта
            </Form.Label>
            <Form.Select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              disabled={loading || success}
              className="form-input"
            >
              {currencies.map(currency => (
                <option key={currency.value} value={currency.value}>
                  {currency.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <div className="password-section">
            <Form.Group controlId="formPassword" className="mb-3">
              <Form.Label>
                <span className="form-label-icon">🔒</span>
                Пароль
              </Form.Label>
              <div className="password-input-wrapper">
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Не менее 6 символов"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading || success}
                  className="form-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </Form.Group>

            <Form.Group controlId="formConfirmPassword" className="mb-4">
              <Form.Label>
                <span className="form-label-icon">✅</span>
                Подтверждение пароля
              </Form.Label>
              <Form.Control
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Повторите пароль"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={loading || success}
                className="form-input"
              />
            </Form.Group>

            <div className="password-rules">
              <p className="password-rules-title">Требования к паролю:</p>
              <ul className="password-rules-list">
                <li className={formData.password.length >= 6 ? 'valid' : ''}>
                  {formData.password.length >= 6 ? '✅' : '○'} Минимум 6 символов
                </li>
                <li className={/[A-Z]/.test(formData.password) ? 'valid' : ''}>
                  {/[A-Z]/.test(formData.password) ? '✅' : '○'} Заглавная буква
                </li>
                <li className={/[0-9]/.test(formData.password) ? 'valid' : ''}>
                  {/[0-9]/.test(formData.password) ? '✅' : '○'} Хотя бы одна цифра
                </li>
              </ul>
            </div>
          </div>

          <Button 
            variant="primary" 
            type="submit" 
            className="register-btn"
            disabled={loading || success}
          >
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Регистрация...
              </>
            ) : success ? (
              <>
                <span className="btn-icon">✅</span>
                Успешно!
              </>
            ) : (
              <>
                <span className="btn-icon">🚀</span>
                Создать аккаунт
              </>
            )}
          </Button>
        </Form>

        <div className="register-footer">
          <p className="login-link">
            Уже есть аккаунт? <Link to="/login" className="login-link-btn">Войти</Link>
          </p>
          
          <div className="register-terms">
            <p>
              Нажимая "Создать аккаунт", вы соглашаетесь с{' '}
              <Link to="/terms">Условиями использования</Link> и{' '}
              <Link to="/privacy">Политикой конфиденциальности</Link>
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default Register;