'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute'
import { api } from '@/lib/api'

interface Question {
  id: number
  text: string
  topic: string
}

export default function CreateExamPage() {
  const router = useRouter()
  const [questions, setQuestions] = useState<Question[]>([])
  const [formData, setFormData] = useState({
    title: '',
    duration_minutes: 60,
    total_questions: 10,
    question_ids: [] as number[],
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadQuestions()
  }, [])

  const loadQuestions = async () => {
    try {
      const data = await api.getQuestions()
      setQuestions(data)
    } catch (error: any) {
      alert('Ошибка загрузки вопросов: ' + error.message)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.question_ids.length < formData.total_questions) {
      alert(`Выберите минимум ${formData.total_questions} вопросов`)
      return
    }

    try {
      setLoading(true)
      await api.createExam({
        title: formData.title,
        duration_minutes: formData.duration_minutes,
        total_questions: formData.total_questions,
        question_ids: formData.question_ids,
      })
      router.push('/admin/dashboard')
    } catch (error: any) {
      alert('Ошибка создания экзамена: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleQuestion = (questionId: number) => {
    setFormData((prev) => ({
      ...prev,
      question_ids: prev.question_ids.includes(questionId)
        ? prev.question_ids.filter((id) => id !== questionId)
        : [...prev.question_ids, questionId],
    }))
  }

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Создать новый тест</h1>

        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Название теста</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Длительность (минуты)
              </label>
              <input
                type="number"
                required
                min="1"
                value={formData.duration_minutes}
                onChange={(e) =>
                  setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })
                }
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Количество вопросов для студента
              </label>
              <input
                type="number"
                required
                min="1"
                value={formData.total_questions}
                onChange={(e) =>
                  setFormData({ ...formData, total_questions: parseInt(e.target.value) })
                }
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Выберите вопросы (выбрано: {formData.question_ids.length})
            </label>
            <div className="border rounded-md max-h-96 overflow-y-auto">
              {questions.map((question) => (
                <div
                  key={question.id}
                  className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${
                    formData.question_ids.includes(question.id) ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => toggleQuestion(question.id)}
                >
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      checked={formData.question_ids.includes(question.id)}
                      onChange={() => toggleQuestion(question.id)}
                      className="mt-1 mr-3"
                    />
                    <div className="flex-1">
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {question.topic}
                      </span>
                      <p className="mt-1 text-sm text-gray-900">{question.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Создание...' : 'Создать тест'}
            </button>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  )
}

