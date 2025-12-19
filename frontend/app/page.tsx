import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export default async function Home() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value

  if (token) {
    // Если есть токен, перенаправляем на соответствующий дашборд
    // Это будет обработано на клиенте через AuthContext
    redirect('/login')
  }

  redirect('/login')
}

