import React, { useState, useEffect } from 'react';
import { Button, Form, Container, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const navigate = useNavigate();

  // Загружаем сохраненный email при монтировании
  useEffect(() => {
    const savedEmail = localStorage.getItem('savedEmail');
    const savedRemember = localStorage.getItem('rememberMe') === 'true';
    
    if (savedEmail && savedRemember) {
      setFormData(prev => ({
        ...prev,
        email: savedEmail,
        rememberMe: savedRemember
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      throw new Error('Введите ваш email');
    }

    if (!formData.password) {
      throw new Error('Введите ваш пароль');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      throw new Error('Введите корректный email');
    }
  };

  const handleDemoLogin = (userType) => {
    setLoading(true);
    
    // Демо пользователи
    const demoUsers = {
      basic: {
        email: 'demo@moneyflow.com',
        password: 'Demo123',
        name: 'Демо Пользователь',
        avatar: '👤',
        currency: 'RUB'
      },
      premium: {
        email: 'premium@moneyflow.com',
        password: 'Premium123',
        name: 'Премиум Пользователь',
        avatar: '👨‍💼',
        currency: 'USD'
      }
    };

    const user = demoUsers[userType];
    
    // Имитация задержки API
    setTimeout(() => {
      // Сохраняем пользователя в localStorage
      const userData = {
        ...user,
        joined: new Date().toISOString(),
        settings: {
          darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
          currency: user.currency,
          language: 'ru',
          notifications: true,
          autoSave: true,
          budgetAlerts: true,
          goalReminders: true,
          exportFormat: 'csv',
          dateFormat: 'dd.mm.yyyy'
        }
      };

      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      // Настройки по умолчанию
      const defaultSettings = {
        darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
        currency: user.currency,
        language: 'ru',
        notifications: true,
        autoSave: true,
        budgetAlerts: true,
        goalReminders: true,
        exportFormat: 'csv',
        dateFormat: 'dd.mm.yyyy',
        categories: [
          { id: 1, name: 'Продукты', icon: '🛒', color: '#4CAF50' },
          { id: 2, name: 'Транспорт', icon: '🚗', color: '#2196F3' },
        ]
      };
      localStorage.setItem('appSettings', JSON.stringify(defaultSettings));
      
      // Перенаправляем на главную
      navigate('/');
      setLoading(false);
    }, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      validateForm();

      // Проверяем попытки входа
      if (loginAttempts >= 3) {
        throw new Error('Слишком много попыток. Попробуйте позже или используйте демо-аккаунт.');
      }

      // TODO: Интеграция с backend API для реальной аутентификации
      // const response = await fetch('/api/auth/login', { ... });
      
      // Имитация задержки API
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Здесь будет проверка с бекенда
      // Для демо: проверяем на тестовые аккаунты
      const demoEmails = ['demo@moneyflow.com', 'premium@moneyflow.com', 'test@test.com'];
      if (!demoEmails.includes(formData.email)) {
        setLoginAttempts(prev => prev + 1);
        throw new Error('Неверный email или пароль. Попробуйте использовать демо-аккаунт.');
      }

      // Сохраняем email если выбрано "запомнить меня"
      if (formData.rememberMe) {
        localStorage.setItem('savedEmail', formData.email);
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('savedEmail');
        localStorage.removeItem('rememberMe');
      }

      // Для демо создаем тестового пользователя
      const userData = {
        name: formData.email === 'premium@moneyflow.com' ? 'Премиум Пользователь' : 'Демо Пользователь',
        email: formData.email,
        avatar: formData.email === 'premium@moneyflow.com' ? '👨‍💼' : '👤',
        currency: 'RUB',
        joined: new Date().toISOString(),
        settings: {
          darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
          currency: 'RUB',
          language: 'ru',
          notifications: true,
          autoSave: true,
          budgetAlerts: true,
          goalReminders: true,
          exportFormat: 'csv',
          dateFormat: 'dd.mm.yyyy'
        }
      };

      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      // Перенаправляем на главную
      navigate('/');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (!formData.email) {
      setError('Введите email для восстановления пароля');
      return;
    }
    
    setError('');
    setLoading(true);
    
    // Имитация отправки email
    setTimeout(() => {
      setLoading(false);
      alert(`📧 Ссылка для сброса пароля отправлена на ${formData.email}`);
    }, 1500);
  };

  return (
    <Container className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <span>💰</span>
            <h1>MoneyFlow</h1>
          </div>
          <h2 className="login-title">Добро пожаловать</h2>
          <p className="login-subtitle">
            Войдите в свой аккаунт
          </p>
        </div>

        {error && (
          <Alert variant="danger" className="login-alert">
            <span className="alert-icon">⚠️</span>
            {error}
            {loginAttempts >= 2 && (
              <div className="attempts-warning">
                Попыток: {loginAttempts}/3
              </div>
            )}
          </Alert>
        )}

        <Form onSubmit={handleSubmit} className="login-form">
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
              disabled={loading}
              className="form-input"
            />
          </Form.Group>

          <Form.Group controlId="formPassword" className="mb-3">
            <Form.Label>
              <span className="form-label-icon">🔒</span>
              Пароль
            </Form.Label>
            <div className="password-input-wrapper">
              <Form.Control
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Введите ваш пароль"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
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
            <div className="password-actions">
              <Form.Check
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                label="Запомнить меня"
                checked={formData.rememberMe}
                onChange={handleChange}
                disabled={loading}
                className="remember-checkbox"
              />
              <button
                type="button"
                className="forgot-password-btn"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                Забыли пароль?
              </button>
            </div>
          </Form.Group>

          <Button 
            variant="primary" 
            type="submit" 
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Вход...
              </>
            ) : (
              <>
                <span className="btn-icon">🚪</span>
                Войти
              </>
            )}
          </Button>

          <div className="divider">
            <span>или</span>
          </div>

          <div className="demo-login-section">
            <p className="demo-title">Попробуйте демо-аккаунт:</p>
            <div className="demo-buttons">
              <button
                type="button"
                className="demo-btn basic"
                onClick={() => handleDemoLogin('basic')}
                disabled={loading}
              >
                <span className="demo-icon">👤</span>
                Базовый демо
              </button>
              <button
                type="button"
                className="demo-btn premium"
                onClick={() => handleDemoLogin('premium')}
                disabled={loading}
              >
                <span className="demo-icon">👑</span>
                Премиум демо
              </button>
            </div>
            <p className="demo-hint">
              Демо-аккаунты содержат тестовые данные
            </p>
          </div>
        </Form>

        <div className="login-footer">
          <p className="register-link">
            Нет аккаунта? <Link to="/register" className="register-link-btn">Зарегистрироваться</Link>
          </p>
          
          <div className="login-features">
            <h5>Преимущества MoneyFlow:</h5>
            <ul className="features-list">
              <li>📊 Подробная аналитика расходов</li>
              <li>🎯 Умное планирование целей</li>
              <li>💰 Контроль бюджета</li>
              <li>📈 Рекомендации по оптимизации</li>
            </ul>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default Login;