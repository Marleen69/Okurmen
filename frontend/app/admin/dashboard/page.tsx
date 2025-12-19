'use client'

import { useState, useEffect } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import { api } from '@/lib/api'
import Link from 'next/link'

interface Question {
  id: number
  text: string
  correct_answer: string
  topic: string
}

interface Exam {
  id: number
  title: string
  duration_minutes: number
  total_questions: number
  is_active: boolean
}

export default function AdminDashboard() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'questions' | 'exams'>('questions')
  const [showQuestionModal, setShowQuestionModal] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)
  const [questionForm, setQuestionForm] = useState({ text: '', correct_answer: '', topic: '' })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [questionsData, examsData] = await Promise.all([
        api.getQuestions(),
        api.getExams(),
      ])
      setQuestions(questionsData)
      setExams(examsData)
    } catch (error: any) {
      alert('Ошибка загрузки данных: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateQuestion = async () => {
    try {
      if (editingQuestion) {
        await api.updateQuestion(editingQuestion.id, questionForm)
      } else {
        await api.createQuestion(questionForm)
      }
      setShowQuestionModal(false)
      setEditingQuestion(null)
      setQuestionForm({ text: '', correct_answer: '', topic: '' })
      loadData()
    } catch (error: any) {
      alert('Ошибка: ' + error.message)
    }
  }

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question)
    setQuestionForm({
      text: question.text,
      correct_answer: question.correct_answer,
      topic: question.topic,
    })
    setShowQuestionModal(true)
  }

  const handleDeleteQuestion = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот вопрос?')) return
    try {
      await api.deleteQuestion(id)
      loadData()
    } catch (error: any) {
      alert('Ошибка удаления: ' + error.message)
    }
  }

  const handleDeleteExam = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот экзамен?')) return
    try {
      await api.deleteExam(id)
      loadData()
    } catch (error: any) {
      alert('Ошибка удаления: ' + error.message)
    }
  }

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Панель администратора</h1>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('questions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'questions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Управление вопросами
            </button>
            <button
              onClick={() => setActiveTab('exams')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'exams'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Управление тестами
            </button>
          </nav>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Загрузка...</p>
          </div>
        ) : (
          <>
            {/* Questions Tab */}
            {activeTab === 'questions' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">Вопросы</h2>
                  <button
                    onClick={() => {
                      setEditingQuestion(null)
                      setQuestionForm({ text: '', correct_answer: '', topic: '' })
                      setShowQuestionModal(true)
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    + Создать вопрос
                  </button>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                  <ul className="divide-y divide-gray-200">
                    {questions.map((question) => (
                      <li key={question.id} className="px-6 py-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                {question.topic}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-gray-900">{question.text}</p>
                            <p className="mt-1 text-xs text-gray-500">
                              Правильный ответ: {question.correct_answer}
                            </p>
                          </div>
                          <div className="ml-4 flex space-x-2">
                            <button
                              onClick={() => handleEditQuestion(question)}
                              className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
                            >
                              Редактировать
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(question.id)}
                              className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded"
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Exams Tab */}
            {activeTab === 'exams' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold">Тесты</h2>
                  <Link
                    href="/admin/exams/create"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    + Создать тест
                  </Link>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                  <ul className="divide-y divide-gray-200">
                    {exams.map((exam) => (
                      <li key={exam.id} className="px-6 py-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-medium text-gray-900">{exam.title}</h3>
                            <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                              <span>Длительность: {exam.duration_minutes} мин.</span>
                              <span>Вопросов: {exam.total_questions}</span>
                              <span
                                className={`px-2 py-1 rounded ${
                                  exam.is_active
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}
                              >
                                {exam.is_active ? 'Активен' : 'Неактивен'}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4 flex space-x-2">
                            <Link
                              href={`/admin/exams/${exam.id}/results`}
                              className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
                            >
                              Результаты
                            </Link>
                            <button
                              onClick={() => handleDeleteExam(exam.id)}
                              className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded"
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </>
        )}

        {/* Question Modal */}
        {showQuestionModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <h3 className="text-lg font-bold mb-4">
                {editingQuestion ? 'Редактировать вопрос' : 'Создать вопрос'}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Категория</label>
                  <input
                    type="text"
                    value={questionForm.topic}
                    onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Например: Математика"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Текст вопроса</label>
                  <textarea
                    value={questionForm.text}
                    onChange={(e) => setQuestionForm({ ...questionForm, text: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    rows={3}
                    placeholder="Введите текст вопроса"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Правильный ответ</label>
                  <input
                    type="text"
                    value={questionForm.correct_answer}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, correct_answer: e.target.value })
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Введите правильный ответ"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => {
                      setShowQuestionModal(false)
                      setEditingQuestion(null)
                      setQuestionForm({ text: '', correct_answer: '', topic: '' })
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={handleCreateQuestion}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    {editingQuestion ? 'Сохранить' : 'Создать'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  )
}

