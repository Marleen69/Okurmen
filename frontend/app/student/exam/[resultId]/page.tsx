'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute'
import { api } from '@/lib/api'

interface Question {
  id: number
  text: string
  topic: string
}

interface ExamData {
  questions: Question[]
  result_id: number
  exam_title: string
  duration_minutes: number
  total_questions: number
}

export default function ExamPage() {
  const params = useParams()
  const router = useRouter()
  const resultId = parseInt(params.resultId as string)
  const [examData, setExamData] = useState<ExamData | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadExamData()
  }, [resultId])

  useEffect(() => {
    if (!examData) return

    // Устанавливаем начальное время
    const durationSeconds = examData.duration_minutes * 60
    setTimeRemaining(durationSeconds)

    // Обновляем таймер каждую секунду
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          // Автоматически отправляем тест при истечении времени
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [examData])

  const handleAutoSubmit = async () => {
    try {
      setSubmitting(true)
      await api.submitExam(resultId, answers)
      router.push(`/student/result/${resultId}`)
    } catch (error: any) {
      alert('Ошибка отправки теста: ' + error.message)
      setSubmitting(false)
    }
  }

  const loadExamData = async () => {
    try {
      // Получаем данные экзамена из sessionStorage (сохранены при старте)
      const storedData = sessionStorage.getItem(`exam_${resultId}`)
      if (storedData) {
        const data: ExamData = JSON.parse(storedData)
        setExamData(data)
        setLoading(false)
        return
      }

      // Если данных нет в sessionStorage, проверяем результат
      const result = await api.getResult(resultId)
      
      // Если результат уже завершен, перенаправляем на страницу результатов
      if (result.status !== 'IN_PROGRESS') {
        router.push(`/student/result/${resultId}`)
        return
      }

      // Если данных нет, перенаправляем на дашборд
      router.push('/student/dashboard')
    } catch (error: any) {
      alert('Ошибка загрузки данных экзамена: ' + error.message)
      router.push('/student/dashboard')
    }
  }

  const handleSubmit = async () => {
    if (!confirm('Вы уверены, что хотите завершить тест?')) {
      return
    }

    try {
      setSubmitting(true)
      await api.submitExam(resultId, answers)
      router.push(`/student/result/${resultId}`)
    } catch (error: any) {
      alert('Ошибка отправки теста: ' + error.message)
      setSubmitting(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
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

  if (!examData) {
    return (
      <ProtectedRoute allowedRoles={['STUDENT']}>
        <div className="text-center py-12">
          <p className="text-gray-500">Данные экзамена не найдены</p>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={['STUDENT']}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header with Timer */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{examData.exam_title}</h1>
              <p className="mt-1 text-gray-600">
                Вопросов: {examData.questions.length} из {examData.total_questions}
              </p>
            </div>
            <div
              className={`text-3xl font-bold px-6 py-3 rounded-lg ${
                timeRemaining < 300
                  ? 'bg-red-100 text-red-700'
                  : timeRemaining < 600
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              {formatTime(timeRemaining)}
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {examData.questions.map((question, index) => (
            <div key={question.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start mb-4">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                  {index + 1}
                </span>
                <div className="ml-4 flex-1">
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {question.topic}
                  </span>
                  <p className="mt-2 text-gray-900">{question.text}</p>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ваш ответ:
                </label>
                <textarea
                  value={answers[question.id.toString()] || ''}
                  onChange={(e) =>
                    setAnswers({ ...answers, [question.id.toString()]: e.target.value })
                  }
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  rows={3}
                  placeholder="Введите ваш ответ..."
                />
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              Ответов заполнено: {Object.keys(answers).length} из {examData.questions.length}
            </p>
            <button
              onClick={handleSubmit}
              disabled={submitting || timeRemaining === 0}
              className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {submitting ? 'Отправка...' : 'Завершить и Отправить'}
            </button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

