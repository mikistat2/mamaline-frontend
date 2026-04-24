import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const DEMO_MODE = true; // Force demo mode for Vercel demo

// ─── Axios instance ────────────────────────────────────────────────────────────
const realApi = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor - add auth token
realApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('anc_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors globally
realApi.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('anc_token');
      localStorage.removeItem('anc_user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || { message: 'Network error' });
  }
);

// ─── Demo mode helpers (no backend / no DB) ───────────────────────────────────
const DEMO_KEYS = {
  user: 'anc_demo_user',
  pregnancy: 'anc_demo_pregnancy',
  appointments: 'anc_demo_appointments',
  medications: 'anc_demo_medications',
  notifications: 'anc_demo_notifications',
  chat: 'anc_demo_chat',
  symptoms: 'anc_demo_symptoms',
  education: 'anc_demo_education'
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function nowIso() {
  return new Date().toISOString();
}

function ensureDemoSeed() {
  if (!readJson(DEMO_KEYS.education, null)) {
    writeJson(DEMO_KEYS.education, {
      articles: [
        {
          _id: 'demo-edu-1',
          category: 'nutrition',
          title: 'Nutrition during pregnancy (demo)',
          titleAmharic: 'በእርግዝና ወቅት አመጋገብ (ሙከራ)',
          content: 'This is demo content shown without a backend. Focus on balanced meals, hydration, and iron-rich foods.',
          contentAmharic: 'ይህ ያለ ባክኤንድ የሚታይ የሙከራ ይዘት ነው። ተመጣጣኝ ምግብ፣ ውሃ መጠጣት እና የብረት ባለቤት ምግቦችን ይመርጡ።',
          readTime: 4,
          author: 'MamaLine',
          createdAt: nowIso()
        },
        {
          _id: 'demo-edu-2',
          category: 'danger_signs',
          title: 'Danger signs to watch for (demo)',
          titleAmharic: 'አደጋ ምልክቶች (ሙከራ)',
          content: 'If you have severe headache, heavy bleeding, or blurred vision, seek urgent medical care.',
          contentAmharic: 'ከፍተኛ ራስ ምታት፣ ከፍተኛ ደም ፍሰት ወይም ዝየት ዕይታ ካለ ፈጣን ሕክምና ይፈልጉ።',
          readTime: 3,
          author: 'MamaLine',
          createdAt: nowIso()
        }
      ]
    });
  }

  if (!readJson(DEMO_KEYS.appointments, null)) {
    const inThreeDays = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    writeJson(DEMO_KEYS.appointments, [
      {
        _id: 'demo-apt-1',
        title: 'ANC Visit (demo)',
        type: 'anc_visit',
        date: inThreeDays.toISOString().slice(0, 10),
        time: '09:00',
        status: 'upcoming',
        facility: { name: 'ANC Clinic', address: 'Addis Ababa', phone: '+251911000000' },
        doctor: 'Dr. Demo',
        notes: ''
      }
    ]);
  }

  if (!readJson(DEMO_KEYS.medications, null)) {
    writeJson(DEMO_KEYS.medications, [
      {
        _id: 'demo-med-1',
        name: 'Iron + Folic Acid',
        nameAmharic: 'ብረት + ፎሊክ አሲድ',
        dosage: '1 tablet',
        frequency: 'once_daily',
        times: ['08:00'],
        category: 'iron',
        startDate: new Date().toISOString().slice(0, 10),
        isActive: true
      }
    ]);
  }

  if (!readJson(DEMO_KEYS.notifications, null)) {
    writeJson(DEMO_KEYS.notifications, [
      {
        _id: 'demo-notif-1',
        type: 'weekly_update',
        title: 'Weekly update (demo)',
        titleAmharic: 'የሳምንቱ ዝመና (ሙከራ)',
        body: 'Your demo pregnancy week info is ready.',
        bodyAmharic: 'የሙከራ የእርግዝና መረጃዎ ዝግጁ ነው።',
        isRead: false,
        createdAt: nowIso()
      }
    ]);
  }

  if (!readJson(DEMO_KEYS.chat, null)) {
    writeJson(DEMO_KEYS.chat, { messages: [] });
  }

  if (!readJson(DEMO_KEYS.symptoms, null)) {
    writeJson(DEMO_KEYS.symptoms, { history: [] });
  }

  if (!readJson(DEMO_KEYS.pregnancy, null)) {
    writeJson(DEMO_KEYS.pregnancy, {
      _id: 'demo-preg-1',
      trimester: 2,
      gestationalAgeWeeks: 22,
      daysUntilEDD: 126,
      lmp: new Date(Date.now() - 22 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    });
  }
}

function requireDemoAuth() {
  const token = localStorage.getItem('anc_token');
  if (!token) throw { message: 'Not authenticated' };
}

function demoDelay() {
  return new Promise(resolve => setTimeout(resolve, 150));
}

function computeWeeklyInfo(pregnancy) {
  const weeks = pregnancy?.gestationalAgeWeeks || 12;
  const trimester = pregnancy?.trimester || (weeks < 13 ? 1 : weeks < 27 ? 2 : 3);
  const percentageComplete = Math.max(0, Math.min(100, Math.round((weeks / 40) * 100)));
  return {
    weeks,
    info: {
      trimester,
      daysUntilEDD: pregnancy?.daysUntilEDD ?? Math.max(0, 280 - weeks * 7),
      percentageComplete
    },
    weeklyData: {
      size: weeks < 13 ? 'lime' : weeks < 27 ? 'orange' : 'watermelon',
      babyWeight: weeks < 13 ? '~25 g' : weeks < 27 ? '~500 g' : '~2.5 kg',
      development: 'Demo data: weekly baby development summary.'
    }
  };
}

// ─── Auth Services ─────────────────────────────────────────────────────────────
const realAuthService = {
  register: (data) => realApi.post('/auth/register', data),
  login: (data) => realApi.post('/auth/login', data),
  getMe: () => realApi.get('/auth/me'),
  updateFCMToken: (fcmToken) => realApi.put('/auth/fcm-token', { fcmToken }),
  updatePreferences: (data) => realApi.put('/auth/preferences', data),
};

const demoAuthService = {
  register: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    const user = {
      _id: 'demo-user',
      name: data?.name || data?.fullName || 'Demo User',
      email: data?.email || 'demo@antenatal.et',
      role: data?.role || 'patient',
      language: 'en',
      isPremium: false
    };
    writeJson(DEMO_KEYS.user, user);
    const token = `demo-token-${Date.now()}`;
    localStorage.setItem('anc_token', token);
    localStorage.setItem('anc_user', JSON.stringify(user));
    return { token, user };
  },
  login: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    const email = (data?.email || '').toLowerCase();
    const role = email.startsWith('admin') ? 'admin' : email.startsWith('doctor') ? 'doctor' : 'patient';
    const user = {
      _id: 'demo-user',
      name: role === 'doctor' ? 'Dr. Demo' : role === 'admin' ? 'Admin Demo' : 'Demo Patient',
      email: email || 'patient@antenatal.et',
      role,
      language: 'en',
      isPremium: false
    };
    writeJson(DEMO_KEYS.user, user);
    const token = `demo-token-${Date.now()}`;
    localStorage.setItem('anc_token', token);
    localStorage.setItem('anc_user', JSON.stringify(user));
    return { token, user };
  },
  getMe: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const user = readJson(DEMO_KEYS.user, readJson('anc_user', null));
    const pregnancy = readJson(DEMO_KEYS.pregnancy, null);
    return { user, pregnancy };
  },
  updateFCMToken: async () => {
    await demoDelay();
    return { ok: true };
  },
  updatePreferences: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    const user = readJson(DEMO_KEYS.user, null) || readJson('anc_user', null);
    const updated = { ...(user || {}), ...(data || {}) };
    writeJson(DEMO_KEYS.user, updated);
    localStorage.setItem('anc_user', JSON.stringify(updated));
    return { user: updated };
  },
};

export const authService = demoAuthService; // Always use demoAuthService for demo

// ─── Pregnancy Services ────────────────────────────────────────────────────────
const realPregnancyService = {
  getProfile: () => realApi.get('/pregnancy'),
  createOrUpdate: (data) => realApi.post('/pregnancy', data),
  getWeeklyInfo: () => realApi.get('/pregnancy/weekly-info'),
  getANCSchedule: () => realApi.get('/pregnancy/anc-schedule'),
};

const demoPregnancyService = {
  getProfile: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const pregnancy = readJson(DEMO_KEYS.pregnancy, null);
    return { pregnancy };
  },
  createOrUpdate: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const current = readJson(DEMO_KEYS.pregnancy, {});
    const pregnancy = {
      ...current,
      ...data,
      _id: current._id || 'demo-preg-1',
      trimester: current.trimester || 2,
      gestationalAgeWeeks: current.gestationalAgeWeeks || 22,
      daysUntilEDD: current.daysUntilEDD || 126
    };
    writeJson(DEMO_KEYS.pregnancy, pregnancy);
    return { pregnancy };
  },
  getWeeklyInfo: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const pregnancy = readJson(DEMO_KEYS.pregnancy, null);
    return computeWeeklyInfo(pregnancy);
  },
  getANCSchedule: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    return {
      schedule: [
        { week: 12, label: 'First ANC (demo)', status: 'completed' },
        { week: 20, label: 'Second ANC (demo)', status: 'completed' },
        { week: 26, label: 'Third ANC (demo)', status: 'upcoming' },
        { week: 32, label: 'Fourth ANC (demo)', status: 'upcoming' },
      ]
    };
  },
};

export const pregnancyService = DEMO_MODE ? demoPregnancyService : realPregnancyService;

// ─── ANC Services ──────────────────────────────────────────────────────────────
export const ancService = {
  getVisits: () => (DEMO_MODE ? Promise.resolve({ visits: [] }) : realApi.get('/anc/visits')),
  createVisit: (data) => (DEMO_MODE ? Promise.resolve({ visit: { _id: `demo-visit-${Date.now()}`, ...(data || {}) } }) : realApi.post('/anc/visits', data)),
  updateVisit: (id, data) => (DEMO_MODE ? Promise.resolve({ visit: { _id: id, ...(data || {}) } }) : realApi.put(`/anc/visits/${id}`, data)),
};

// ─── Appointment Services ──────────────────────────────────────────────────────
const realAppointmentService = {
  getAll: () => realApi.get('/appointments'),
  create: (data) => realApi.post('/appointments', data),
  update: (id, data) => realApi.put(`/appointments/${id}`, data),
  delete: (id) => realApi.delete(`/appointments/${id}`),
};

const demoAppointmentService = {
  getAll: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const appointments = readJson(DEMO_KEYS.appointments, []);
    return { appointments };
  },
  create: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const appointments = readJson(DEMO_KEYS.appointments, []);
    const appointment = {
      _id: `demo-apt-${Date.now()}`,
      status: 'upcoming',
      ...(data || {})
    };
    const next = [...appointments, appointment];
    writeJson(DEMO_KEYS.appointments, next);
    return { appointment };
  },
  update: async (id, data) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const appointments = readJson(DEMO_KEYS.appointments, []);
    const next = appointments.map(a => a._id === id ? { ...a, ...(data || {}) } : a);
    writeJson(DEMO_KEYS.appointments, next);
    return { appointment: next.find(a => a._id === id) };
  },
  delete: async (id) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const appointments = readJson(DEMO_KEYS.appointments, []);
    writeJson(DEMO_KEYS.appointments, appointments.filter(a => a._id !== id));
    return { ok: true };
  },
};

export const appointmentService = DEMO_MODE ? demoAppointmentService : realAppointmentService;

// ─── Medication Services ───────────────────────────────────────────────────────
const realMedicationService = {
  getAll: () => realApi.get('/medications'),
  create: (data) => realApi.post('/medications', data),
  update: (id, data) => realApi.put(`/medications/${id}`, data),
  delete: (id) => realApi.delete(`/medications/${id}`),
};

const demoMedicationService = {
  getAll: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const medications = readJson(DEMO_KEYS.medications, []);
    return { medications };
  },
  create: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const medications = readJson(DEMO_KEYS.medications, []);
    const medication = {
      _id: `demo-med-${Date.now()}`,
      isActive: true,
      ...(data || {})
    };
    const next = [medication, ...medications];
    writeJson(DEMO_KEYS.medications, next);
    return { medication };
  },
  update: async (id, data) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const medications = readJson(DEMO_KEYS.medications, []);
    const next = medications.map(m => m._id === id ? { ...m, ...(data || {}) } : m);
    writeJson(DEMO_KEYS.medications, next);
    return { medication: next.find(m => m._id === id) };
  },
  delete: async (id) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const medications = readJson(DEMO_KEYS.medications, []);
    writeJson(DEMO_KEYS.medications, medications.filter(m => m._id !== id));
    return { ok: true };
  },
};

export const medicationService = DEMO_MODE ? demoMedicationService : realMedicationService;

// ─── Symptom Services ──────────────────────────────────────────────────────────
const realSymptomService = {
  report: (data) => realApi.post('/symptoms/report', data),
  getHistory: () => realApi.get('/symptoms/history'),
};

const demoSymptomService = {
  report: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const symptoms = data?.symptoms || [];
    const danger = symptoms.filter(s => typeof s?.name === 'string' && [
      'severe_headache',
      'heavy_bleeding',
      'severe_abdominal_pain',
      'blurred_vision',
      'swelling_face_hands',
      'high_fever',
      'reduced_fetal_movement',
      'difficulty_breathing',
      'convulsions'
    ].includes(s.name));

    const hasSevereDanger = danger.some(s => (s.severity || '').toLowerCase() === 'severe');
    const analysis = {
      requiresEmergency: hasSevereDanger,
      requiresUrgentCare: !hasSevereDanger && danger.length > 0,
      dangerSigns: danger.map(s => ({
        name: s.name,
        action: hasSevereDanger ? 'Go to the nearest hospital immediately.' : 'Contact a health professional soon.'
      }))
    };

    const history = readJson(DEMO_KEYS.symptoms, { history: [] });
    history.history.unshift({ _id: `demo-sym-${Date.now()}`, submittedAt: nowIso(), payload: data, analysis });
    writeJson(DEMO_KEYS.symptoms, history);

    return { analysis };
  },
  getHistory: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    return readJson(DEMO_KEYS.symptoms, { history: [] });
  },
};

export const symptomService = DEMO_MODE ? demoSymptomService : realSymptomService;

// ─── AI Chat Services ──────────────────────────────────────────────────────────
const realChatService = {
  sendMessage: (message, language) => realApi.post('/ai-chat/message', { message, language }),
  getHistory: (page = 1) => realApi.get(`/ai-chat/history?page=${page}`),
  clearHistory: () => realApi.delete('/ai-chat/history'),
};

const demoChatService = {
  getHistory: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    return readJson(DEMO_KEYS.chat, { messages: [] });
  },
  sendMessage: async (message, language) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const chat = readJson(DEMO_KEYS.chat, { messages: [] });
    chat.messages.push({ _id: `demo-chat-u-${Date.now()}`, role: 'user', content: message, timestamp: nowIso() });
    const response = (language === 'am')
      ? 'ይህ የሙከራ መልስ ነው (ያለ ባክኤንድ). ከባድ ምልክቶች ካሉ ፈጣን ሕክምና ይፈልጉ።'
      : 'This is a demo reply (no backend). If symptoms are severe, please seek urgent medical care.';
    chat.messages.push({ _id: `demo-chat-a-${Date.now() + 1}`, role: 'assistant', content: response, timestamp: nowIso() });
    writeJson(DEMO_KEYS.chat, chat);
    return { response };
  },
  clearHistory: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    writeJson(DEMO_KEYS.chat, { messages: [] });
    return { ok: true };
  },
};

export const chatService = DEMO_MODE ? demoChatService : realChatService;

// ─── Notification Services ─────────────────────────────────────────────────────
const realNotificationService = {
  getAll: () => realApi.get('/notifications'),
  markAllRead: () => realApi.put('/notifications/mark-read'),
  markRead: (id) => realApi.put(`/notifications/${id}/read`),
};

const demoNotificationService = {
  getAll: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const notifications = readJson(DEMO_KEYS.notifications, []);
    const unreadCount = notifications.filter(n => !n.isRead).length;
    return { notifications, unreadCount };
  },
  markAllRead: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const notifications = readJson(DEMO_KEYS.notifications, []).map(n => ({ ...n, isRead: true }));
    writeJson(DEMO_KEYS.notifications, notifications);
    return { ok: true };
  },
  markRead: async (id) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const notifications = readJson(DEMO_KEYS.notifications, []).map(n => n._id === id ? { ...n, isRead: true } : n);
    writeJson(DEMO_KEYS.notifications, notifications);
    return { ok: true };
  },
};

export const notificationService = DEMO_MODE ? demoNotificationService : realNotificationService;

// ─── Education Services ────────────────────────────────────────────────────────
const realEducationService = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return realApi.get(`/education${params ? '?' + params : ''}`);
  },
  getById: (id) => realApi.get(`/education/${id}`),
};

const demoEducationService = {
  getAll: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    return readJson(DEMO_KEYS.education, { articles: [] });
  },
  getById: async (id) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const edu = readJson(DEMO_KEYS.education, { articles: [] });
    const article = edu.articles.find(a => a._id === id);
    if (!article) throw { message: 'Not found' };
    return { article };
  },
};

export const educationService = DEMO_MODE ? demoEducationService : realEducationService;

// ─── Location Services ─────────────────────────────────────────────────────────
export const locationService = {
  getNearbyFacilities: (lat, lng, radius) =>
    (DEMO_MODE
      ? Promise.resolve({ facilities: [] })
      : realApi.post('/location/nearby-facilities', { latitude: lat, longitude: lng, radius })),
};

// ─── User Services ─────────────────────────────────────────────────────────────
const realUserService = {
  getProfile: () => realApi.get('/users/profile'),
  updateProfile: (data) => realApi.put('/users/profile', data),
};

const demoUserService = {
  getProfile: async () => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const user = readJson(DEMO_KEYS.user, readJson('anc_user', null));
    return { user };
  },
  updateProfile: async (data) => {
    ensureDemoSeed();
    await demoDelay();
    requireDemoAuth();
    const user = readJson(DEMO_KEYS.user, readJson('anc_user', null)) || {};
    const updated = { ...user, ...(data || {}) };
    writeJson(DEMO_KEYS.user, updated);
    localStorage.setItem('anc_user', JSON.stringify(updated));
    return { user: updated };
  },
};

export const userService = DEMO_MODE ? demoUserService : realUserService;

export default DEMO_MODE ? null : realApi;
