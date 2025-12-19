const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('auth_token')
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }

  const token = getAuthToken()
  if (token) {
    headers['Authorization'] = `Token ${token}`
  }

  return headers
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Ошибка запроса' }))
    throw new Error(error.detail || error.non_field_errors?.[0] || 'Ошибка запроса')
  }
  return response.json()
}

export const api = {
  // Auth
  async login(username: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    })
    return handleResponse<{ token: string; user: any }>(response)
  },

  // Admin - Questions
  async getQuestions(topic?: string) {
    const url = topic ? `${API_BASE_URL}/admin/questions/?topic=${topic}` : `${API_BASE_URL}/admin/questions/`
    const response = await fetch(url, {
      headers: getHeaders(),
    })
    return handleResponse<any[]>(response)
  },

  async getQuestion(id: number) {
    const response = await fetch(`${API_BASE_URL}/admin/questions/${id}/`, {
      headers: getHeaders(),
    })
    return handleResponse<any>(response)
  },

  async createQuestion(data: { text: string; correct_answer: string; topic: string }) {
    const response = await fetch(`${API_BASE_URL}/admin/questions/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse<any>(response)
  },

  async updateQuestion(id: number, data: { text: string; correct_answer: string; topic: string }) {
    const response = await fetch(`${API_BASE_URL}/admin/questions/${id}/`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse<any>(response)
  },

  async deleteQuestion(id: number) {
    const response = await fetch(`${API_BASE_URL}/admin/questions/${id}/`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    if (!response.ok) {
      throw new Error('Ошибка удаления вопроса')
    }
  },

  // Admin - Exams
  async getExams() {
    const response = await fetch(`${API_BASE_URL}/admin/exams/`, {
      headers: getHeaders(),
    })
    return handleResponse<any[]>(response)
  },

  async getExam(id: number) {
    const response = await fetch(`${API_BASE_URL}/admin/exams/${id}/`, {
      headers: getHeaders(),
    })
    return handleResponse<any>(response)
  },

  async createExam(data: {
    title: string
    duration_minutes: number
    total_questions: number
    question_ids: number[]
  }) {
    const response = await fetch(`${API_BASE_URL}/admin/exams/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse<any>(response)
  },

  async updateExam(id: number, data: {
    title?: string
    duration_minutes?: number
    total_questions?: number
    question_ids?: number[]
    is_active?: boolean
  }) {
    const response = await fetch(`${API_BASE_URL}/admin/exams/${id}/`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    })
    return handleResponse<any>(response)
  },

  async deleteExam(id: number) {
    const response = await fetch(`${API_BASE_URL}/admin/exams/${id}/`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    if (!response.ok) {
      throw new Error('Ошибка удаления экзамена')
    }
  },

  async getExamResults(examId: number) {
    const response = await fetch(`${API_BASE_URL}/admin/exams/${examId}/results/`, {
      headers: getHeaders(),
    })
    return handleResponse<{ exam: any; results: any[]; total: number }>(response)
  },

  // Student - Exams
  async startExam(examId: number) {
    const response = await fetch(`${API_BASE_URL}/exam/${examId}/start/`, {
      method: 'POST',
      headers: getHeaders(),
    })
    return handleResponse<{
      questions: Array<{ id: number; text: string; topic: string }>
      result_id: number
      exam_title: string
      duration_minutes: number
      total_questions: number
    }>(response)
  },

  async submitExam(resultId: number, answers: Record<string, string>) {
    const response = await fetch(`${API_BASE_URL}/exam/submit/${resultId}/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ answers }),
    })
    return handleResponse<{ message: string; result: any }>(response)
  },

  // Results
  async getResults() {
    const response = await fetch(`${API_BASE_URL}/results/`, {
      headers: getHeaders(),
    })
    return handleResponse<any[]>(response)
  },

  async getResult(id: number) {
    const response = await fetch(`${API_BASE_URL}/results/${id}/`, {
      headers: getHeaders(),
    })
    return handleResponse<any>(response)
  },
}

