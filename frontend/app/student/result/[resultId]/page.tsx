'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute'
import { api } from '@/lib/api'
import Link from 'next/link'

interface Result {
  id: number
  student: {
    username: string
    first_name: string
    last_name: string
  }
  exam: {
    id: number
    title: string
  }
  score: number
  status: string
  start_time: string
  end_time: string | null
  answers_data: Record<string, string>
}

export default function ResultPage() {
  const params = useParams()
  const router = useRouter()
  const resultId = parseInt(params.resultId as string)
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(true)
  const [questions, setQuestions] = useState<any[]>([])

  useEffect(() => {
    loadResult()
  }, [resultId])

  const loadResult = async () => {
    try {
      const resultData = await api.getResult(resultId)
      setResult(resultData)

      // Получаем вопросы для отображения ответов
      // В реальном приложении нужно хранить вопросы в результате или получать их отдельно
      // Для упрощения, попробуем получить из exam
      if (resultData.exam) {
        // Можно получить вопросы из exam.questions если они есть в ответе
        // Или использовать selected_question_ids из результата
      }

      setLoading(false)
    } catch (error: any) {
      alert('Ошибка загрузки результата: ' + error.message)
      router.push('/student/dashboard')
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'Завершен'
      case 'TIMED_OUT':
        return 'Время вышло'
      case 'IN_PROGRESS':
        return 'В процессе'
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'TIMED_OUT':
        return 'bg-red-100 text-red-800'
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['STUDENT']}>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка...</p>
        </div>
      </ProtectedRoute>
    )
  }

  if (!result) {
    return (
      <ProtectedRoute allowedRoles={['STUDENT']}>
        <div className="text-center py-12">
          <p className="text-gray-500">Результат не найден</p>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={['STUDENT']}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{result.exam.title}</h1>
          <div className="flex items-center space-x-4 mt-4">
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                result.status
              )}`}
            >
              {getStatusText(result.status)}
            </span>
            <span className="text-lg text-gray-700">
              Ваш балл: <span className="font-bold text-blue-600">{result.score}</span>
            </span>
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p>
              Начало: {new Date(result.start_time).toLocaleString('ru-RU')}
            </p>
            {result.end_time && (
              <p>
                Окончание: {new Date(result.end_time).toLocaleString('ru-RU')}
              </p>
            )}
          </div>
        </div>

        {/* Answers Overview */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Обзор ответов</h2>
          <div className="space-y-4">
            {Object.entries(result.answers_data).map(([questionId, answer], index) => (
              <div key={questionId} className="border-b pb-4 last:border-b-0">
                <div className="flex items-start">
                  <span className="flex-shrink-0 w-8 h-8 bg-gray-200 text-gray-700 rounded-full flex items-center justify-center font-semibold">
                    {index + 1}
                  </span>
                  <div className="ml-4 flex-1">
                    <p className="text-sm text-gray-500 mb-2">Вопрос ID: {questionId}</p>
                    <p className="text-gray-900">
                      <span className="font-medium">Ваш ответ:</span> {answer || '(не указан)'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {Object.keys(result.answers_data).length === 0 && (
              <p className="text-gray-500 text-center py-4">Ответы не найдены</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center">
          <Link
            href="/student/dashboard"
            className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 font-medium"
          >
            Вернуться к списку тестов
          </Link>
        </div>
      </div>
    </ProtectedRoute>
  )
}

