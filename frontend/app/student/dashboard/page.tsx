'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute'
import { api } from '@/lib/api'

interface Exam {
  id: number
  title: string
  duration_minutes: number
  total_questions: number
  is_active: boolean
}

export default function StudentDashboard() {
  const router = useRouter()
  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const [startingExam, setStartingExam] = useState<number | null>(null)

  useEffect(() => {
    loadExams()
  }, [])

  const loadExams = async () => {
    try {
      // Для студента нужно получить список активных экзаменов
      // В реальном приложении должен быть отдельный эндпоинт для студентов
      // Пока используем админский эндпоинт и фильтруем активные
      const data = await api.getExams()
      setExams(data.filter((exam: Exam) => exam.is_active))
    } catch (error: any) {
      // Если ошибка доступа, значит нет активных экзаменов или нет доступа
      setExams([])
    } finally {
      setLoading(false)
    }
  }

  const handleStartExam = async (examId: number) => {
    try {
      setStartingExam(examId)
      const data = await api.startExam(examId)
      router.push(`/student/exam/${data.result_id}`)
    } catch (error: any) {
      alert('Ошибка начала теста: ' + error.message)
      setStartingExam(null)
    }
  }

  return (
    <ProtectedRoute allowedRoles={['STUDENT']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Доступные тесты</h1>
          <p className="mt-2 text-gray-600">Выберите тест для прохождения</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Загрузка...</p>
          </div>
        ) : exams.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">Нет доступных тестов</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
              >
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{exam.title}</h3>
                <div className="space-y-2 mb-6">
                  <div className="flex items-center text-sm text-gray-600">
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Длительность: {exam.duration_minutes} минут
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    Вопросов: {exam.total_questions}
                  </div>
                </div>
                <button
                  onClick={() => handleStartExam(exam.id)}
                  disabled={startingExam === exam.id}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {startingExam === exam.id ? 'Загрузка...' : 'Начать тест'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}

