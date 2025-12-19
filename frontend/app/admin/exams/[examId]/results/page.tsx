'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute'
import { api } from '@/lib/api'

interface Result {
  id: number
  student: {
    username: string
    first_name: string
    last_name: string
  }
  score: number
  status: string
  start_time: string
  end_time: string | null
  answers_data: Record<string, string>
}

export default function ExamResultsPage() {
  const params = useParams()
  const examId = parseInt(params.examId as string)
  const [results, setResults] = useState<Result[]>([])
  const [exam, setExam] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadResults()
  }, [examId])

  const loadResults = async () => {
    try {
      setLoading(true)
      const data = await api.getExamResults(examId)
      setExam(data.exam)
      setResults(data.results)
    } catch (error: any) {
      alert('Ошибка загрузки результатов: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'Завершен'
      case 'TIMED_OUT':
        return 'Время истекло'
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

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Результаты экзамена</h1>
          {exam && <p className="mt-2 text-lg text-gray-600">{exam.title}</p>}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Загрузка...</p>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            {results.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Результатов пока нет</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {results.map((result) => (
                  <li key={result.id} className="px-6 py-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-gray-900">
                          {result.student.first_name} {result.student.last_name} ({result.student.username})
                        </h3>
                        <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                          <span>Балл: {result.score}</span>
                          <span>
                            Начало: {new Date(result.start_time).toLocaleString('ru-RU')}
                          </span>
                          {result.end_time && (
                            <span>
                              Окончание: {new Date(result.end_time).toLocaleString('ru-RU')}
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          result.status
                        )}`}
                      >
                        {getStatusText(result.status)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}

