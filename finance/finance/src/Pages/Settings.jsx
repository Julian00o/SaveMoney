import { useState, useEffect } from 'react';
import { Card, Form, Button, Alert, Row, Col, Tab, Nav, Badge } from 'react-bootstrap';
import './Settings.css';

function Settings() {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('appSettings');
    return saved ? JSON.parse(saved) : {
      darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
      currency: 'RUB',
      language: 'ru',
      notifications: true,
      autoSave: true,
      budgetAlerts: true,
      goalReminders: true,
      exportFormat: 'csv',
      dateFormat: 'dd.mm.yyyy',
      firstDayOfWeek: 1,
      decimalPlaces: 2,
      currencySymbolPosition: 'after',
      thousandSeparator: true,
      categories: [
        { id: 1, name: 'Продукты', icon: '🛒', color: '#4CAF50' },
        { id: 2, name: 'Транспорт', icon: '🚗', color: '#2196F3' },
        { id: 3, name: 'Развлечения', icon: '🎬', color: '#FF9800' },
        { id: 4, name: 'Жилье', icon: '🏠', color: '#9C27B0' },
        { id: 5, name: 'Здоровье', icon: '🏥', color: '#F44336' },
        { id: 6, name: 'Образование', icon: '📚', color: '#607D8B' },
        { id: 7, name: 'Одежда', icon: '👕', color: '#795548' },
        { id: 8, name: 'Другое', icon: '📦', color: '#9E9E9E' },
      ],
      incomeCategories: [
        { id: 1, name: 'Зарплата', icon: '💰', color: '#4CAF50' },
        { id: 2, name: 'Фриланс', icon: '💻', color: '#2196F3' },
        { id: 3, name: 'Инвестиции', icon: '📈', color: '#FF9800' },
        { id: 4, name: 'Подарки', icon: '🎁', color: '#9C27B0' },
        { id: 5, name: 'Другое', icon: '📦', color: '#9E9E9E' },
      ]
    };
  });

  const [newCategory, setNewCategory] = useState({ name: '', icon: '📦', color: '#9E9E9E' });
  const [newIncomeCategory, setNewIncomeCategory] = useState({ name: '', icon: '💰', color: '#4CAF50' });
  const [saveStatus, setSaveStatus] = useState('');
  const [activeTab, setActiveTab] = useState('general');

  const currencyOptions = [
    { value: 'RUB', label: 'Российский рубль (₽)', symbol: '₽' },
    { value: 'USD', label: 'Доллар США ($)', symbol: '$' },
    { value: 'EUR', label: 'Евро (€)', symbol: '€' },
    { value: 'KZT', label: 'Казахстанский тенге (₸)', symbol: '₸' },
    { value: 'BYN', label: 'Белорусский рубль (Br)', symbol: 'Br' },
  ];

  const languageOptions = [
    { value: 'ru', label: 'Русский' },
    { value: 'en', label: 'English' },
    { value: 'kz', label: 'Қазақша' },
    { value: 'be', label: 'Беларуская' },
  ];

  const dateFormatOptions = [
    { value: 'dd.mm.yyyy', label: 'ДД.ММ.ГГГГ' },
    { value: 'mm/dd/yyyy', label: 'ММ/ДД/ГГГГ' },
    { value: 'yyyy-mm-dd', label: 'ГГГГ-ММ-ДД' },
    { value: 'dd/mm/yyyy', label: 'ДД/ММ/ГГГГ' },
  ];

  const iconOptions = [
    '🛒', '🚗', '🏠', '🏥', '🎬', '📚', '👕', '👟', '🍽️', '☕', 
    '✈️', '🎮', '🎧', '📱', '💻', '💡', '💧', '⚡', '📺', '🛏️',
    '🧴', '💄', '✂️', '🎁', '💝', '🏆', '🎓', '⚽', '🎨', '🎭'
  ];

  const colorOptions = [
    '#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0',
    '#607D8B', '#795548', '#9E9E9E', '#FFC107', '#00BCD4',
    '#8BC34A', '#FF5722', '#673AB7', '#3F51B5', '#009688'
  ];

  // Применяем тему
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.classList.add('dark-theme');
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.body.classList.remove('dark-theme');
    }
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setSaveStatus('Настройки сохранены');
    setTimeout(() => setSaveStatus(''), 3000);
  };

  const handleCategoryChange = (index, field, value) => {
    const updatedCategories = [...settings.categories];
    updatedCategories[index] = { ...updatedCategories[index], [field]: value };
    handleSettingChange('categories', updatedCategories);
  };

  const addCategory = () => {
    if (!newCategory.name.trim()) return;
    
    const updatedCategories = [
      ...settings.categories,
      {
        id: Date.now(),
        name: newCategory.name.trim(),
        icon: newCategory.icon,
        color: newCategory.color
      }
    ];
    
    handleSettingChange('categories', updatedCategories);
    setNewCategory({ name: '', icon: '📦', color: '#9E9E9E' });
  };

  const removeCategory = (id) => {
    if (window.confirm('Удалить эту категорию? Это не удалит транзакции в этой категории.')) {
      const updatedCategories = settings.categories.filter(cat => cat.id !== id);
      handleSettingChange('categories', updatedCategories);
    }
  };

  const addIncomeCategory = () => {
    if (!newIncomeCategory.name.trim()) return;
    
    const updatedCategories = [
      ...settings.incomeCategories,
      {
        id: Date.now(),
        name: newIncomeCategory.name.trim(),
        icon: newIncomeCategory.icon,
        color: newIncomeCategory.color
      }
    ];
    
    handleSettingChange('incomeCategories', updatedCategories);
    setNewIncomeCategory({ name: '', icon: '💰', color: '#4CAF50' });
  };

  const removeIncomeCategory = (id) => {
    if (window.confirm('Удалить эту категорию доходов?')) {
      const updatedCategories = settings.incomeCategories.filter(cat => cat.id !== id);
      handleSettingChange('incomeCategories', updatedCategories);
    }
  };

  const resetSettings = () => {
    if (window.confirm('Сбросить все настройки к значениям по умолчанию?')) {
      const defaultSettings = {
        darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
        currency: 'RUB',
        language: 'ru',
        notifications: true,
        autoSave: true,
        budgetAlerts: true,
        goalReminders: true,
        exportFormat: 'csv',
        dateFormat: 'dd.mm.yyyy',
        firstDayOfWeek: 1,
        decimalPlaces: 2,
        currencySymbolPosition: 'after',
        thousandSeparator: true,
        categories: [
          { id: 1, name: 'Продукты', icon: '🛒', color: '#4CAF50' },
          { id: 2, name: 'Транспорт', icon: '🚗', color: '#2196F3' },
          { id: 3, name: 'Развлечения', icon: '🎬', color: '#FF9800' },
          { id: 4, name: 'Жилье', icon: '🏠', color: '#9C27B0' },
          { id: 5, name: 'Здоровье', icon: '🏥', color: '#F44336' },
          { id: 6, name: 'Образование', icon: '📚', color: '#607D8B' },
          { id: 7, name: 'Одежда', icon: '👕', color: '#795548' },
          { id: 8, name: 'Другое', icon: '📦', color: '#9E9E9E' },
        ],
        incomeCategories: [
          { id: 1, name: 'Зарплата', icon: '💰', color: '#4CAF50' },
          { id: 2, name: 'Фриланс', icon: '💻', color: '#2196F3' },
          { id: 3, name: 'Инвестиции', icon: '📈', color: '#FF9800' },
          { id: 4, name: 'Подарки', icon: '🎁', color: '#9C27B0' },
          { id: 5, name: 'Другое', icon: '📦', color: '#9E9E9E' },
        ]
      };
      
      setSettings(defaultSettings);
      setSaveStatus('Настройки сброшены');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const exportSettings = () => {
    const data = {
      settings,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'money-flow-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importSettings = () => {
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
          if (data.settings) {
            setSettings(data.settings);
            setSaveStatus('Настройки импортированы');
            setTimeout(() => setSaveStatus(''), 3000);
          }
        } catch (error) {
          alert('Ошибка при чтении файла настроек');
        }
      };
      reader.readAsText(file);
    };
    
    input.click();
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div className="header-left">
          <h1>⚙️ Настройки</h1>
          <p>Настройте приложение под свои потребности</p>
        </div>
        <div className="header-right">
          {saveStatus && (
            <Alert variant="success" className="save-status">
              ✅ {saveStatus}
            </Alert>
          )}
        </div>
      </div>

      <Tab.Container activeKey={activeTab} onSelect={setActiveTab}>
        <Row>
          <Col lg={3}>
            <Card className="settings-menu">
              <Card.Body>
                <Nav variant="pills" className="flex-column">
                  <Nav.Item><Nav.Link eventKey="general">🌐 Основные</Nav.Link></Nav.Item>
                  <Nav.Item><Nav.Link eventKey="categories">📂 Категории</Nav.Link></Nav.Item>
                  <Nav.Item><Nav.Link eventKey="notifications">🔔 Уведомления</Nav.Link></Nav.Item>
                  <Nav.Item><Nav.Link eventKey="display">🎨 Внешний вид</Nav.Link></Nav.Item>
                  <Nav.Item><Nav.Link eventKey="data">💾 Данные</Nav.Link></Nav.Item>
                  <Nav.Item><Nav.Link eventKey="about">ℹ️ О программе</Nav.Link></Nav.Item>
                </Nav>
              </Card.Body>
            </Card>

            <Card className="quick-actions-card">
              <Card.Body>
                <h5>Быстрые действия</h5>
                <div className="quick-actions">
                  <Button variant="outline-primary" onClick={exportSettings}>📤 Экспорт настроек</Button>
                  <Button variant="outline-success" onClick={importSettings}>📥 Импорт настроек</Button>
                  <Button variant="outline-danger" onClick={resetSettings}>🔄 Сбросить настройки</Button>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={9}>
            <Tab.Content>
              {/* Основные настройки */}
              <Tab.Pane eventKey="general">
                <Card className="settings-section">
                  <Card.Header>
                    <Card.Title>🌐 Основные настройки</Card.Title>
                  </Card.Header>
                  <Card.Body>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Язык</Form.Label>
                          <Form.Select value={settings.language} onChange={(e) => handleSettingChange('language', e.target.value)}>
                            {languageOptions.map(lang => (
                              <option key={lang.value} value={lang.value}>{lang.label}</option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Валюта</Form.Label>
                          <Form.Select value={settings.currency} onChange={(e) => handleSettingChange('currency', e.target.value)}>
                            {currencyOptions.map(curr => (
                              <option key={curr.value} value={curr.value}>{curr.label}</option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Формат даты</Form.Label>
                          <Form.Select value={settings.dateFormat} onChange={(e) => handleSettingChange('dateFormat', e.target.value)}>
                            {dateFormatOptions.map(format => (
                              <option key={format.value} value={format.value}>{format.label}</option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Первый день недели</Form.Label>
                          <Form.Select value={settings.firstDayOfWeek} onChange={(e) => handleSettingChange('firstDayOfWeek', Number(e.target.value))}>
                            <option value={1}>Понедельник</option>
                            <option value={0}>Воскресенье</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Check type="switch" label="Автосохранение" checked={settings.autoSave} onChange={(e) => handleSettingChange('autoSave', e.target.checked)} />
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Tab.Pane>

              {/* Категории */}
              <Tab.Pane eventKey="categories">
                <Card className="settings-section">
                  <Card.Header>
                    <Card.Title>📂 Категории расходов</Card.Title>
                    <Badge bg="info">{settings.categories.length} категорий</Badge>
                  </Card.Header>
                  <Card.Body>
                    <div className="categories-list">
                      {settings.categories.map((category, index) => (
                        <div key={category.id} className="category-item">
                          <div className="category-info">
                            <div className="category-icon" style={{ color: category.color }}>
                              {category.icon}
                            </div>
                            <Form.Control type="text" value={category.name} onChange={(e) => handleCategoryChange(index, 'name', e.target.value)} />
                            <div className="category-color-picker">
                              {colorOptions.slice(0, 5).map(color => (
                                <button key={color} className={`color-dot ${category.color === color ? 'active' : ''}`} style={{ backgroundColor: color }} onClick={() => handleCategoryChange(index, 'color', color)} />
                              ))}
                            </div>
                            <Form.Select value={category.icon} onChange={(e) => handleCategoryChange(index, 'icon', e.target.value)} size="sm">
                              {iconOptions.map(icon => (
                                <option key={icon} value={icon}>{icon}</option>
                              ))}
                            </Form.Select>
                          </div>
                          <Button variant="outline-danger" size="sm" onClick={() => removeCategory(category.id)}>🗑️</Button>
                        </div>
                      ))}
                    </div>

                    <div className="add-category">
                      <h5>Добавить категорию</h5>
                      <Row>
                        <Col md={4}>
                          <Form.Control type="text" placeholder="Название категории" value={newCategory.name} onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} />
                        </Col>
                        <Col md={3}>
                          <Form.Select value={newCategory.icon} onChange={(e) => setNewCategory({...newCategory, icon: e.target.value})}>
                            {iconOptions.map(icon => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </Form.Select>
                        </Col>
                        <Col md={3}>
                          <div className="color-picker">
                            {colorOptions.slice(0, 8).map(color => (
                              <button key={color} className={`color-dot ${newCategory.color === color ? 'active' : ''}`} style={{ backgroundColor: color }} onClick={() => setNewCategory({...newCategory, color})} />
                            ))}
                          </div>
                        </Col>
                        <Col md={2}>
                          <Button variant="primary" onClick={addCategory} disabled={!newCategory.name.trim()}>Добавить</Button>
                        </Col>
                      </Row>
                    </div>
                  </Card.Body>
                </Card>

                <Card className="settings-section mt-4">
                  <Card.Header>
                    <Card.Title>💰 Категории доходов</Card.Title>
                    <Badge bg="success">{settings.incomeCategories.length} категорий</Badge>
                  </Card.Header>
                  <Card.Body>
                    <div className="categories-list">
                      {settings.incomeCategories.map((category, index) => (
                        <div key={category.id} className="category-item">
                          <div className="category-info">
                            <div className="category-icon" style={{ color: category.color }}>{category.icon}</div>
                            <Form.Control type="text" value={category.name} onChange={(e) => {
                              const updated = [...settings.incomeCategories];
                              updated[index] = { ...updated[index], name: e.target.value };
                              handleSettingChange('incomeCategories', updated);
                            }} />
                            <div className="category-color-picker">
                              {colorOptions.slice(0, 5).map(color => (
                                <button key={color} className={`color-dot ${category.color === color ? 'active' : ''}`} style={{ backgroundColor: color }} onClick={() => {
                                  const updated = [...settings.incomeCategories];
                                  updated[index] = { ...updated[index], color };
                                  handleSettingChange('incomeCategories', updated);
                                }} />
                              ))}
                            </div>
                            <Form.Select value={category.icon} onChange={(e) => {
                              const updated = [...settings.incomeCategories];
                              updated[index] = { ...updated[index], icon: e.target.value };
                              handleSettingChange('incomeCategories', updated);
                            }} size="sm">
                              {iconOptions.map(icon => (
                                <option key={icon} value={icon}>{icon}</option>
                              ))}
                            </Form.Select>
                          </div>
                          <Button variant="outline-danger" size="sm" onClick={() => removeIncomeCategory(category.id)}>🗑️</Button>
                        </div>
                      ))}
                    </div>

                    <div className="add-category">
                      <h5>Добавить категорию доходов</h5>
                      <Row>
                        <Col md={4}>
                          <Form.Control type="text" placeholder="Название категории" value={newIncomeCategory.name} onChange={(e) => setNewIncomeCategory({...newIncomeCategory, name: e.target.value})} />
                        </Col>
                        <Col md={3}>
                          <Form.Select value={newIncomeCategory.icon} onChange={(e) => setNewIncomeCategory({...newIncomeCategory, icon: e.target.value})}>
                            {iconOptions.map(icon => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </Form.Select>
                        </Col>
                        <Col md={3}>
                          <div className="color-picker">
                            {colorOptions.slice(0, 8).map(color => (
                              <button key={color} className={`color-dot ${newIncomeCategory.color === color ? 'active' : ''}`} style={{ backgroundColor: color }} onClick={() => setNewIncomeCategory({...newIncomeCategory, color})} />
                            ))}
                          </div>
                        </Col>
                        <Col md={2}>
                          <Button variant="primary" onClick={addIncomeCategory} disabled={!newIncomeCategory.name.trim()}>Добавить</Button>
                        </Col>
                      </Row>
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>

              {/* Уведомления */}
              <Tab.Pane eventKey="notifications">
                <Card className="settings-section">
                  <Card.Header>
                    <Card.Title>🔔 Уведомления</Card.Title>
                  </Card.Header>
                  <Card.Body>
                    <Form.Group className="mb-4">
                      <Form.Check type="switch" label="Включить уведомления" checked={settings.notifications} onChange={(e) => handleSettingChange('notifications', e.target.checked)} />
                    </Form.Group>
                    <Form.Group className="mb-4">
                      <Form.Check type="switch" label="Предупреждения о бюджете" checked={settings.budgetAlerts} onChange={(e) => handleSettingChange('budgetAlerts', e.target.checked)} />
                    </Form.Group>
                    <Form.Group className="mb-4">
                      <Form.Check type="switch" label="Напоминания о целях" checked={settings.goalReminders} onChange={(e) => handleSettingChange('goalReminders', e.target.checked)} />
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Tab.Pane>

              {/* Внешний вид */}
              <Tab.Pane eventKey="display">
                <Card className="settings-section">
                  <Card.Header>
                    <Card.Title>🎨 Внешний вид</Card.Title>
                  </Card.Header>
                  <Card.Body>
                    <Form.Group className="mb-4">
                      <Form.Check type="switch" label="Тёмная тема" checked={settings.darkMode} onChange={(e) => handleSettingChange('darkMode', e.target.checked)} />
                    </Form.Group>

                    <Form.Group className="mb-4">
                      <Form.Label>Цветовая схема</Form.Label>
                      <div className="theme-selector">
                        <button className={`theme-option ${!settings.darkMode ? 'active' : ''}`} onClick={() => handleSettingChange('darkMode', false)}>
                          <div className="theme-preview light">
                            <div className="preview-header"></div>
                            <div className="preview-content"></div>
                          </div>
                          <span>Светлая</span>
                        </button>
                        <button className={`theme-option ${settings.darkMode ? 'active' : ''}`} onClick={() => handleSettingChange('darkMode', true)}>
                          <div className="theme-preview dark">
                            <div className="preview-header"></div>
                            <div className="preview-content"></div>
                          </div>
                          <span>Тёмная</span>
                        </button>
                      </div>
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Tab.Pane>

              {/* Данные */}
              <Tab.Pane eventKey="data">
                <Card className="settings-section">
                  <Card.Header>
                    <Card.Title>💾 Управление данными</Card.Title>
                  </Card.Header>
                  <Card.Body>
                    <div className="data-stats">
                      <div className="stat-item">
                        <span className="stat-label">Транзакций:</span>
                        <span className="stat-value">{JSON.parse(localStorage.getItem('transactions') || '[]').length}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Целей:</span>
                        <span className="stat-value">{JSON.parse(localStorage.getItem('financialGoals') || '[]').length}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Бюджетов:</span>
                        <span className="stat-value">{JSON.parse(localStorage.getItem('budgets') || '[]').length}</span>
                      </div>
                    </div>

                    <div className="data-actions">
                      <Button variant="outline-primary" className="mb-2">📤 Экспорт всех данных</Button>
                      <Button variant="outline-success" className="mb-2">📥 Импорт данных</Button>
                      <Button variant="outline-warning" className="mb-2">🗑️ Очистить кэш</Button>
                      <Button variant="outline-danger" className="mb-2">🔥 Удалить все данные</Button>
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>

              {/* О программе */}
              <Tab.Pane eventKey="about">
                <Card className="settings-section">
                  <Card.Header>
                    <Card.Title>ℹ️ О программе</Card.Title>
                  </Card.Header>
                  <Card.Body>
                    <div className="about-content">
                      <div className="app-info">
                        <div className="app-logo-large">💰</div>
                        <div>
                          <h3>Money Flow Pro</h3>
                          <p className="version">Версия 2.1.0</p>
                          <p className="description">Мощное приложение для управления личными финансами</p>
                        </div>
                      </div>

                      <div className="about-details">
                        <h5>Возможности</h5>
                        <ul>
                          <li>Учет доходов и расходов</li>
                          <li>Финансовые цели и накопления</li>
                          <li>Бюджетирование и планирование</li>
                          <li>Расширенная аналитика</li>
                          <li>Экспорт и импорт данных</li>
                          <li>Тёмная тема</li>
                        </ul>

                        <h5>Техническая информация</h5>
                        <div className="tech-info">
                          <p><strong>Платформа:</strong> Web (React)</p>
                          <p><strong>Локализация:</strong> Русский, Английский</p>
                          <p><strong>Лицензия:</strong> MIT</p>
                        </div>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>
            </Tab.Content>
          </Col>
        </Row>
      </Tab.Container>
    </div>
  );
}

export default Settings;