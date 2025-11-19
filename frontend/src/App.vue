<template>
  <div class="app">
    <div class="container">
      <h1>Нагрузочное тестирование API</h1>
      
      <div class="form-section">
        <h2>Параметры теста</h2>
        <div class="form-group">
          <label for="requestsCount">Количество запросов:</label>
          <input
            id="requestsCount"
            v-model.number="requestsCount"
            type="number"
            min="1"
            :disabled="isRunning"
            placeholder="Введите количество запросов"
          />
        </div>
        
        <div class="form-group">
          <label for="delayMs">Задержка между запросами (мс):</label>
          <input
            id="delayMs"
            v-model.number="delayMs"
            type="number"
            min="0"
            :disabled="isRunning"
            placeholder="Задержка в миллисекундах"
          />
        </div>
        
        <div class="form-group">
          <label>
            <input
              v-model="parallelMode"
              type="checkbox"
              :disabled="isRunning"
            />
            Параллельные запросы
          </label>
        </div>
        
        <button
          class="btn btn-primary"
          :disabled="isRunning || !canStart"
          @click="startTest"
        >
          {{ isRunning ? 'Тест выполняется...' : 'Старт нагрузочного теста' }}
        </button>
        
        <button
          v-if="isRunning"
          class="btn btn-secondary"
          @click="stopTest"
        >
          Остановить
        </button>
      </div>
      
      <div v-if="hasResults" class="results-section">
        <h2>Результаты теста</h2>
        
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">Отправлено запросов</div>
            <div class="stat-value">{{ stats.sent }}</div>
          </div>
          
          <div class="stat-card success">
            <div class="stat-label">Успешно выполнено</div>
            <div class="stat-value">{{ stats.success }}</div>
          </div>
          
          <div class="stat-card error">
            <div class="stat-label">Ошибок</div>
            <div class="stat-value">{{ stats.errors }}</div>
          </div>
          
          <div class="stat-card">
            <div class="stat-label">Время выполнения</div>
            <div class="stat-value">{{ elapsedTime }}</div>
          </div>
        </div>
        
        <div v-if="stats.sent > 0" class="progress-section">
          <div class="progress-label">
            Прогресс: {{ Math.round((stats.sent / requestsCount) * 100) }}%
          </div>
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: `${(stats.sent / requestsCount) * 100}%` }"
            ></div>
          </div>
        </div>
        
        <div v-if="stats.errors > 0" class="error-log">
          <h3>Последние ошибки:</h3>
          <div v-for="(error, index) in lastErrors" :key="index" class="error-item">
            {{ error }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';
import axios from 'axios';

// Определяем API URL в зависимости от окружения
const API_URL = import.meta.env.VITE_API_URL || '/api/items';

const requestsCount = ref(100);
const delayMs = ref(0);
const parallelMode = ref(false);
const isRunning = ref(false);
const shouldStop = ref(false);

const stats = ref({
  sent: 0,
  success: 0,
  errors: 0,
});

const startTime = ref(null);
const elapsedTime = ref('00:00:00');
const lastErrors = ref([]);
let timerInterval = null;

const canStart = computed(() => {
  return requestsCount.value > 0 && delayMs.value >= 0;
});

const hasResults = computed(() => {
  return stats.value.sent > 0 || startTime.value !== null;
});

const updateElapsedTime = () => {
  if (!startTime.value) return;
  
  const now = Date.now();
  const diff = now - startTime.value;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  elapsedTime.value = `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
};

const makeRequest = async () => {
  try {
    stats.value.sent++;
    const response = await axios.get(API_URL, {
      params: {
        limit: 10,
        offset: 0,
      },
    });
    
    if (response.status === 200) {
      stats.value.success++;
    } else {
      stats.value.errors++;
      lastErrors.value.unshift(`Запрос #${stats.value.sent}: HTTP ${response.status}`);
      if (lastErrors.value.length > 5) {
        lastErrors.value.pop();
      }
    }
  } catch (error) {
    stats.value.errors++;
    const errorMessage = error.response
      ? `Запрос #${stats.value.sent}: HTTP ${error.response.status} - ${error.response.statusText}`
      : `Запрос #${stats.value.sent}: ${error.message}`;
    lastErrors.value.unshift(errorMessage);
    if (lastErrors.value.length > 5) {
      lastErrors.value.pop();
    }
  }
};

const startTest = async () => {
  // Сброс статистики
  stats.value = {
    sent: 0,
    success: 0,
    errors: 0,
  };
  lastErrors.value = [];
  startTime.value = Date.now();
  isRunning.value = true;
  shouldStop.value = false;
  
  // Запуск таймера для обновления времени
  timerInterval = setInterval(updateElapsedTime, 100);
  
  if (parallelMode.value) {
    // Параллельные запросы
    const promises = [];
    for (let i = 0; i < requestsCount.value && !shouldStop.value; i++) {
      promises.push(makeRequest());
      if (delayMs.value > 0 && i < requestsCount.value - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs.value));
      }
    }
    
    await Promise.allSettled(promises);
  } else {
    // Последовательные запросы
    for (let i = 0; i < requestsCount.value && !shouldStop.value; i++) {
      await makeRequest();
      if (delayMs.value > 0 && i < requestsCount.value - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs.value));
      }
    }
  }
  
  isRunning.value = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  updateElapsedTime();
};

const stopTest = () => {
  shouldStop.value = true;
  isRunning.value = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  updateElapsedTime();
};

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval);
  }
});
</script>

<style scoped>
.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

h1 {
  color: #333;
  text-align: center;
  margin-bottom: 30px;
  font-size: 2em;
}

h2 {
  color: #555;
  margin-bottom: 20px;
  font-size: 1.5em;
}

h3 {
  color: #666;
  margin-bottom: 10px;
  font-size: 1.2em;
}

.form-section {
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 2px solid #eee;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-weight: 500;
}

input[type="number"] {
  width: 100%;
  padding: 12px;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

input[type="number"]:focus {
  outline: none;
  border-color: #667eea;
}

input[type="number"]:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

input[type="checkbox"] {
  margin-right: 8px;
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-right: 10px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  background: #ff6b6b;
  color: white;
}

.btn-secondary:hover {
  background: #ff5252;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.4);
}

.results-section {
  margin-top: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  border-left: 4px solid #667eea;
}

.stat-card.success {
  border-left-color: #51cf66;
}

.stat-card.error {
  border-left-color: #ff6b6b;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.progress-section {
  margin-bottom: 30px;
}

.progress-label {
  margin-bottom: 10px;
  color: #555;
  font-weight: 500;
}

.progress-bar {
  width: 100%;
  height: 30px;
  background: #e9ecef;
  border-radius: 15px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
  border-radius: 15px;
}

.error-log {
  margin-top: 20px;
  padding: 15px;
  background: #fff5f5;
  border-radius: 8px;
  border-left: 4px solid #ff6b6b;
}

.error-item {
  padding: 8px;
  margin-bottom: 8px;
  background: white;
  border-radius: 4px;
  color: #c92a2a;
  font-size: 14px;
  font-family: 'Courier New', monospace;
}

@media (max-width: 768px) {
  .container {
    padding: 20px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  h1 {
    font-size: 1.5em;
  }
}
</style>

