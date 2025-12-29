import { RouterProvider } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import myRouter from './router'
import './App.css'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState(0)
  const [particles, setParticles] = useState([])
  const containerRef = useRef(null)

  const loadingPhases = [
    { text: 'Загрузка финансовых данных', emoji: '📊' },
    { text: 'Настройка системы накоплений', emoji: '💰' },
    { text: 'Оптимизация расходов', emoji: '📉' },
    { text: 'Готово к использованию', emoji: '✅' }
  ]

  useEffect(() => {
    // Создаем частицы для фона
    const newParticles = []
    for (let i = 0; i < 15; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 2,
        speed: Math.random() * 0.5 + 0.2,
        delay: Math.random() * 2,
        emoji: ['💰', '💸', '💳', '📈', '📉', '💎', '🏦', '🎯', '💹', '📊'][Math.floor(Math.random() * 10)]
      })
    }
    setParticles(newParticles)

    // Анимация загрузки
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 0.8
        
        // Меняем фазы
        if (newProgress >= 25 && phase < 1) setPhase(1)
        if (newProgress >= 50 && phase < 2) setPhase(2)
        if (newProgress >= 75 && phase < 3) setPhase(3)
        
        if (newProgress >= 100) {
          clearInterval(interval)
          setTimeout(() => setIsLoading(false), 800)
          return 100
        }
        return newProgress
      })
    }, 20)

    return () => clearInterval(interval)
  }, [phase])

  const LoadingScreen = () => (
    <div className="app-loading" ref={containerRef}>
      {/* Анимированный фон */}
      <div className="background-effects">
        <div className="gradient-overlay"></div>
        <div className="grid-pattern"></div>
        
        {particles.map(particle => (
          <div
            key={particle.id}
            className="floating-particle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              fontSize: `${particle.size * 6}px`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${3 / particle.speed}s`
            }}
          >
            {particle.emoji}
          </div>
        ))}
      </div>

      {/* Основной контент загрузки */}
      <div className="loading-container">
        {/* Логотип с анимацией */}
        <div className="logo-animation">
          <div className="logo-circle">
            <div className="logo-inner">
              <span className="logo-icon">💰</span>
            </div>
            <div className="logo-ring"></div>
            <div className="logo-glow"></div>
          </div>
        </div>

        {/* Заголовок */}
        <div className="title-section">
          <h1 className="main-title">
            <span className="title-gradient">Save</span>
            <span className="title-outline">Money</span>
          </h1>
          <p className="subtitle">Умные накопления и контроль расходов</p>
        </div>

        {/* Индикатор фазы */}
        <div className="phase-indicator">
          <div className="phase-content">
            <span className="phase-emoji">{loadingPhases[phase].emoji}</span>
            <span className="phase-text">{loadingPhases[phase].text}</span>
          </div>
          <div className="phase-progress">
            <div className="phase-dots">
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`phase-dot ${i <= phase ? 'active' : ''} ${i === phase ? 'current' : ''}`}
                >
                  {i < phase && <span className="check">✓</span>}
                </div>
              ))}
            </div>
            <div className="phase-line"></div>
          </div>
        </div>

        {/* Прогресс бар */}
        <div className="progress-section">
          <div className="progress-header">
            <span className="progress-label">Прогресс загрузки</span>
            <span className="progress-percent">{Math.round(progress)}%</span>
          </div>
          
          <div className="progress-container">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            >
              <div className="progress-shine"></div>
            </div>
            
            {/* Маркеры прогресса */}
            <div className="progress-markers">
              {[0, 25, 50, 75, 100].map(marker => (
                <div 
                  key={marker}
                  className={`progress-marker ${progress >= marker ? 'active' : ''}`}
                  style={{ left: `${marker}%` }}
                >
                  <div className="marker-dot"></div>
                  <span className="marker-value">{marker}%</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="progress-stats">
            <div className="stat">
              <span className="stat-label">Скорость</span>
              <span className="stat-value">{(progress / 100 * 3.7).toFixed(2)} MB/s</span>
            </div>
            <div className="stat">
              <span className="stat-label">Осталось</span>
              <span className="stat-value">{Math.round((100 - progress) / 10)}s</span>
            </div>
          </div>
        </div>

        {/* Детали загрузки */}
        <div className="loading-details">
          <div className="detail-item">
            <span className="detail-icon">🔧</span>
            <span className="detail-text">Инициализация системы</span>
            <span className="detail-status">✓</span>
          </div>
          <div className="detail-item">
            <span className="detail-icon">📁</span>
            <span className="detail-text">Загрузка финансовых данных</span>
            <span className={`detail-status ${progress > 40 ? 'done' : 'pending'}`}>
              {progress > 40 ? '✓' : '...'}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-icon">🎯</span>
            <span className="detail-text">Настройка целей накопления</span>
            <span className={`detail-status ${progress > 70 ? 'done' : 'pending'}`}>
              {progress > 70 ? '✓' : '...'}
            </span>
          </div>
        </div>

        {/* Копирайт */}
        <div className="copyright">
          <p>© 2024 SaveMoney Pro. Все права защищены.</p>
          <p className="version">Версия 3.2.1 • Build #5210</p>
        </div>
      </div>
    </div>
  )

  const MainApp = () => (
    <div className="app-main">
      <RouterProvider router={myRouter} />
    </div>
  )

  return isLoading ? <LoadingScreen /> : <MainApp />
}

export default App