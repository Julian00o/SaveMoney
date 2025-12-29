import { useState, useMemo, useEffect } from 'react';
import { Card, Button, Form, Row, Col, Alert, Table, Dropdown } from 'react-bootstrap';
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { formatCurrency } from '../utils/currencyFormatter';
import { formatDate } from '../utils/dateFormatter';
import './Reports.css';

// Стили для PDF
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
    borderBottom: '2pt solid #667eea',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#667eea',
  },
  table: {
    display: 'table',
    width: 'auto',
    marginBottom: 15,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    borderBottomStyle: 'solid',
    minHeight: 30,
    alignItems: 'center',
  },
  tableHeader: {
    backgroundColor: '#f8f9fa',
    fontWeight: 'bold',
  },
  tableCell: {
    padding: 8,
    fontSize: 10,
  },
  statCard: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
});

// Компонент PDF документа
const PDFReport = ({ reportData, reportType, dateRange }) => {
  const { stats, transactions, categories, budgets, goals } = reportData;
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Заголовок */}
        <View style={styles.header}>
          <Text style={styles.title}>Финансовый отчет</Text>
          <Text style={styles.subtitle}>
            Период: {dateRange.start} - {dateRange.end} | Тип: {reportType === 'monthly' ? 'Месячный' : 'Годовой'}
          </Text>
          <Text style={styles.subtitle}>
            Сгенерировано: {new Date().toLocaleDateString('ru-RU')}
          </Text>
        </View>

        {/* Статистика */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Общая статистика</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Доходы</Text>
              <Text style={[styles.statValue, styles.positive]}>
                {formatCurrency(stats.income)}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Расходы</Text>
              <Text style={[styles.statValue, styles.negative]}>
                {formatCurrency(stats.expense)}
              </Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Баланс</Text>
              <Text style={[styles.statValue, stats.balance >= 0 ? styles.positive : styles.negative]}>
                {formatCurrency(stats.balance)}
              </Text>
            </View>
          </View>
        </View>

        {/* Транзакции */}
        {transactions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💰 Транзакции ({transactions.length})</Text>
            <View style={styles.table}>
              <View style={[styles.tableRow, styles.tableHeader]}>
                <Text style={[styles.tableCell, { width: '40%' }]}>Описание</Text>
                <Text style={[styles.tableCell, { width: '20%' }]}>Категория</Text>
                <Text style={[styles.tableCell, { width: '20%' }]}>Дата</Text>
                <Text style={[styles.tableCell, { width: '20%' }]}>Сумма</Text>
              </View>
              {transactions.slice(0, 50).map((t, i) => (
                <View key={i} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { width: '40%' }]}>{t.title}</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>{t.category || '-'}</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>
                    {new Date(t.date).toLocaleDateString('ru-RU')}
                  </Text>
                  <Text style={[styles.tableCell, { width: '20%', color: t.type === 'income' ? '#4CAF50' : '#F44336' }]}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Категории расходов */}
        {categories.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📈 Расходы по категориям</Text>
            <View style={styles.table}>
              <View style={[styles.tableRow, styles.tableHeader]}>
                <Text style={[styles.tableCell, { width: '60%' }]}>Категория</Text>
                <Text style={[styles.tableCell, { width: '20%' }]}>Сумма</Text>
                <Text style={[styles.tableCell, { width: '20%' }]}>Доля</Text>
              </View>
              {categories.map((cat, i) => (
                <View key={i} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { width: '60%' }]}>{cat.name}</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>{formatCurrency(cat.value)}</Text>
                  <Text style={[styles.tableCell, { width: '20%' }]}>{cat.percent}%</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Футер */}
        <View style={styles.footer}>
          <Text>Money Flow Pro | Отчет сгенерирован автоматически</Text>
          <Text>Страница 1 из 1</Text>
        </View>
      </Page>
    </Document>
  );
};

function Reports() {
  const [reportType, setReportType] = useState('monthly');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [includeTransactions, setIncludeTransactions] = useState(true);
  const [includeCategories, setIncludeCategories] = useState(true);
  const [includeBudgets, setIncludeBudgets] = useState(false);
  const [includeGoals, setIncludeGoals] = useState(false);
  const [generatedReport, setGeneratedReport] = useState(null);

  // Загрузка данных
  const transactions = useMemo(() => {
    return JSON.parse(localStorage.getItem('transactions') || '[]');
  }, []);

  const goals = useMemo(() => {
    return JSON.parse(localStorage.getItem('financialGoals') || '[]');
  }, []);

  const budgets = useMemo(() => {
    return JSON.parse(localStorage.getItem('budgets') || '[]');
  }, []);

  // Фильтрация по дате
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      return tDate >= startDate && tDate <= endDate;
    });
  }, [transactions, dateRange]);

  // Подготовка данных для отчета
  const reportData = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = filteredTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = income - expense;
    
    // Категории расходов
    const categories = {};
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const cat = t.category || 'Без категории';
        categories[cat] = (categories[cat] || 0) + t.amount;
      });
    
    const categoryArray = Object.entries(categories).map(([name, value]) => ({
      name,
      value,
      percent: expense > 0 ? ((value / expense) * 100).toFixed(1) : 0
    })).sort((a, b) => b.value - a.value);
    
    return {
      stats: { income, expense, balance },
      transactions: includeTransactions ? filteredTransactions : [],
      categories: includeCategories ? categoryArray : [],
      budgets: includeBudgets ? budgets : [],
      goals: includeGoals ? goals : [],
      dateRange
    };
  }, [filteredTransactions, includeTransactions, includeCategories, includeBudgets, includeGoals, budgets, goals, dateRange]);

  const generateReport = () => {
    setGeneratedReport({
      ...reportData,
      generatedAt: new Date().toISOString(),
      reportType
    });
  };

  const exportToCSV = () => {
    const headers = ['Дата', 'Тип', 'Категория', 'Описание', 'Сумма'];
    const rows = filteredTransactions.map(t => [
      t.date,
      t.type === 'income' ? 'Доход' : 'Расход',
      t.category || '',
      t.title,
      t.amount
    ]);
    
    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${dateRange.start}-${dateRange.end}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToExcel = () => {
    alert('Экспорт в Excel будет реализован позже. Пока используйте CSV или PDF.');
  };

  // Пресеты дат
  const applyPreset = (preset) => {
    const today = new Date();
    const start = new Date();
    
    switch (preset) {
      case 'today':
        setDateRange({
          start: today.toISOString().split('T')[0],
          end: today.toISOString().split('T')[0]
        });
        break;
      case 'week':
        start.setDate(today.getDate() - 7);
        setDateRange({
          start: start.toISOString().split('T')[0],
          end: today.toISOString().split('T')[0]
        });
        break;
      case 'month':
        start.setMonth(today.getMonth() - 1);
        setDateRange({
          start: start.toISOString().split('T')[0],
          end: today.toISOString().split('T')[0]
        });
        break;
      case 'year':
        start.setFullYear(today.getFullYear() - 1);
        setDateRange({
          start: start.toISOString().split('T')[0],
          end: today.toISOString().split('T')[0]
        });
        break;
      case 'all':
        if (transactions.length > 0) {
          const dates = transactions.map(t => new Date(t.date));
          const minDate = new Date(Math.min(...dates));
          setDateRange({
            start: minDate.toISOString().split('T')[0],
            end: today.toISOString().split('T')[0]
          });
        }
        break;
    }
  };

  return (
    <div className="reports-page">
      {/* Заголовок */}
      <div className="reports-header">
        <div className="header-left">
          <h1>📄 Финансовые отчеты</h1>
          <p>Создавайте и экспортируйте детальные отчеты</p>
        </div>
      </div>

      <Row>
        {/* Панель настроек */}
        <Col lg={4}>
          <Card className="settings-card">
            <Card.Header>
              <Card.Title>⚙️ Настройки отчета</Card.Title>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Тип отчета</Form.Label>
                  <Form.Select 
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <option value="monthly">Месячный отчет</option>
                    <option value="yearly">Годовой отчет</option>
                    <option value="custom">Произвольный период</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Период</Form.Label>
                  <div className="date-presets">
                    <Button variant="outline-secondary" size="sm" onClick={() => applyPreset('today')}>
                      Сегодня
                    </Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => applyPreset('week')}>
                      Неделя
                    </Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => applyPreset('month')}>
                      Месяц
                    </Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => applyPreset('year')}>
                      Год
                    </Button>
                    <Button variant="outline-secondary" size="sm" onClick={() => applyPreset('all')}>
                      Все время
                    </Button>
                  </div>
                  
                  <Row className="mt-2">
                    <Col>
                      <Form.Label>Начало</Form.Label>
                      <Form.Control
                        type="date"
                        value={dateRange.start}
                        onChange={(e) => setDateRange(prev => ({...prev, start: e.target.value}))}
                      />
                    </Col>
                    <Col>
                      <Form.Label>Конец</Form.Label>
                      <Form.Control
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange(prev => ({...prev, end: e.target.value}))}
                      />
                    </Col>
                  </Row>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Включить в отчет:</Form.Label>
                  <div className="report-options">
                    <Form.Check
                      type="checkbox"
                      label="Транзакции"
                      checked={includeTransactions}
                      onChange={(e) => setIncludeTransactions(e.target.checked)}
                    />
                    <Form.Check
                      type="checkbox"
                      label="Категории расходов"
                      checked={includeCategories}
                      onChange={(e) => setIncludeCategories(e.target.checked)}
                    />
                    <Form.Check
                      type="checkbox"
                      label="Бюджеты"
                      checked={includeBudgets}
                      onChange={(e) => setIncludeBudgets(e.target.checked)}
                    />
                    <Form.Check
                      type="checkbox"
                      label="Цели"
                      checked={includeGoals}
                      onChange={(e) => setIncludeGoals(e.target.checked)}
                    />
                  </div>
                </Form.Group>

                <Button 
                  variant="primary" 
                  size="lg" 
                  className="w-100"
                  onClick={generateReport}
                >
                  🔄 Сгенерировать отчет
                </Button>
              </Form>
            </Card.Body>
          </Card>

          {/* Экспорт */}
          <Card className="export-card">
            <Card.Header>
              <Card.Title>📤 Экспорт данных</Card.Title>
            </Card.Header>
            <Card.Body>
              <div className="export-buttons">
                <Button variant="outline-primary" onClick={exportToCSV}>
                  📝 CSV
                </Button>
                <Button variant="outline-success" onClick={exportToExcel}>
                  📊 Excel
                </Button>
                {generatedReport && (
                  <PDFDownloadLink
                    document={<PDFReport reportData={generatedReport} reportType={reportType} dateRange={dateRange} />}
                    fileName={`financial-report-${dateRange.start}-${dateRange.end}.pdf`}
                  >
                    {({ blob, url, loading, error }) => (
                      <Button variant="outline-danger" disabled={loading}>
                        {loading ? 'Генерация...' : '📄 PDF'}
                      </Button>
                    )}
                  </PDFDownloadLink>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Предпросмотр отчета */}
        <Col lg={8}>
          {generatedReport ? (
            <Card className="preview-card">
              <Card.Header>
                <Card.Title>👁️ Предпросмотр отчета</Card.Title>
                <div className="report-meta">
                  <span className="report-date">
                    {new Date(dateRange.start).toLocaleDateString('ru-RU')} - {new Date(dateRange.end).toLocaleDateString('ru-RU')}
                  </span>
                  <span className="report-count">
                    {filteredTransactions.length} транзакций
                  </span>
                </div>
              </Card.Header>
              <Card.Body>
                {/* Статистика */}
                <Row className="stats-preview">
                  <Col md={4}>
                    <div className="stat-preview income">
                      <div className="stat-label">Доходы</div>
                      <div className="stat-value positive">
                        {formatCurrency(generatedReport.stats.income)}
                      </div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="stat-preview expense">
                      <div className="stat-label">Расходы</div>
                      <div className="stat-value negative">
                        {formatCurrency(generatedReport.stats.expense)}
                      </div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="stat-preview balance">
                      <div className="stat-label">Баланс</div>
                      <div className={`stat-value ${generatedReport.stats.balance >= 0 ? 'positive' : 'negative'}`}>
                        {formatCurrency(generatedReport.stats.balance)}
                      </div>
                    </div>
                  </Col>
                </Row>

                {/* Транзакции */}
                {includeTransactions && filteredTransactions.length > 0 && (
                  <div className="transactions-preview">
                    <h5>Транзакции</h5>
                    <Table striped hover>
                      <thead>
                        <tr>
                          <th>Дата</th>
                          <th>Описание</th>
                          <th>Категория</th>
                          <th>Сумма</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTransactions.slice(0, 10).map((t, i) => (
                          <tr key={i}>
                            <td>{formatDate(t.date)}</td>
                            <td>{t.title}</td>
                            <td>{t.category || '-'}</td>
                            <td className={t.type === 'income' ? 'text-success' : 'text-danger'}>
                              {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                    {filteredTransactions.length > 10 && (
                      <div className="more-transactions">
                        ... и еще {filteredTransactions.length - 10} транзакций
                      </div>
                    )}
                  </div>
                )}

                {/* Категории */}
                {includeCategories && generatedReport.categories.length > 0 && (
                  <div className="categories-preview">
                    <h5>Расходы по категориям</h5>
                    <Table striped>
                      <thead>
                        <tr>
                          <th>Категория</th>
                          <th>Сумма</th>
                          <th>Доля</th>
                        </tr>
                      </thead>
                      <tbody>
                        {generatedReport.categories.map((cat, i) => (
                          <tr key={i}>
                            <td>{cat.name}</td>
                            <td>{formatCurrency(cat.value)}</td>
                            <td>{cat.percent}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>
          ) : (
            <Card className="empty-report">
              <Card.Body>
                <div className="empty-icon">📊</div>
                <h3>Отчет не сгенерирован</h3>
                <p>
                  Настройте параметры отчета и нажмите "Сгенерировать отчет", 
                  чтобы увидеть предпросмотр.
                </p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* История отчетов */}
      <Card className="history-card">
        <Card.Header>
          <Card.Title>📜 История отчетов</Card.Title>
        </Card.Header>
        <Card.Body>
          <Table hover>
            <thead>
              <tr>
                <th>Дата создания</th>
                <th>Период</th>
                <th>Тип</th>
                <th>Транзакций</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{new Date().toLocaleDateString('ru-RU')}</td>
                <td>Текущий месяц</td>
                <td>Месячный</td>
                <td>{transactions.length}</td>
                <td><span className="status-active">Активный</span></td>
                <td>
                  <Button variant="outline-primary" size="sm">
                    Просмотр
                  </Button>
                </td>
              </tr>
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
}

export default Reports;