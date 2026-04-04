import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GraduationCap, ShieldCheck } from 'lucide-react'
import type { LoginCredentials } from '@/types'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState<'student' | 'admin' | null>(null)
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!role) return
    setIsLoading(true)
    try {
      const creds: LoginCredentials = { ...credentials, role }
      await login(creds)
      navigate(role === 'admin' ? '/admin/dashboard' : '/dashboard')
    } catch {
      toast.error('Invalid email or password')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ backgroundColor: '#B00000' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
            <span className="font-black text-sm" style={{ color: '#B00000' }}>A</span>
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-none">Avanthi</p>
            <p className="text-red-200 text-xs">Institute of Engineering & Technology</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex gap-4">
            <button
              onClick={() => setRole('student')}
              className={`flex-1 rounded-2xl p-6 border-2 transition-all cursor-pointer text-left ${role === 'student' ? 'bg-white border-white' : 'bg-red-800 border-red-700 hover:border-white'}`}
            >
              <GraduationCap size={32} className={role === 'student' ? 'text-red-700' : 'text-white'} />
              <p className={`mt-3 font-bold text-lg ${role === 'student' ? 'text-red-700' : 'text-white'}`}>Student</p>
              <p className={`text-sm mt-1 ${role === 'student' ? 'text-red-500' : 'text-red-200'}`}>Access your academic portal</p>
            </button>
            <button
              onClick={() => setRole('admin')}
              className={`flex-1 rounded-2xl p-6 border-2 transition-all cursor-pointer text-left ${role === 'admin' ? 'bg-white border-white' : 'bg-red-800 border-red-700 hover:border-white'}`}
            >
              <ShieldCheck size={32} className={role === 'admin' ? 'text-red-700' : 'text-white'} />
              <p className={`mt-3 font-bold text-lg ${role === 'admin' ? 'text-red-700' : 'text-white'}`}>Admin</p>
              <p className={`text-sm mt-1 ${role === 'admin' ? 'text-red-500' : 'text-red-200'}`}>Manage students and data</p>
            </button>
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight">
              Student Academic<br />Portal
            </h1>
            <p className="text-red-200 text-base mt-3">
              Track progress, grades, attendance and more.
            </p>
          </div>
        </div>
        <p className="text-red-300 text-sm">© 2025 Avanthi Institute. All rights reserved.</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#B00000' }}>
              <span className="font-black text-sm text-white">A</span>
            </div>
            <div>
              <p className="font-bold text-lg text-gray-900 leading-none">Avanthi</p>
              <p className="text-gray-500 text-xs">Institute of Engineering & Technology</p>
            </div>
          </div>

          <div className="lg:hidden flex gap-3 mb-6">
            {(['student', 'admin'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex-1 py-3 rounded-xl border-2 font-medium text-sm capitalize transition-all ${role === r ? 'text-white border-transparent' : 'bg-white border-gray-200 text-gray-600'}`}
                style={role === r ? { backgroundColor: '#B00000', borderColor: '#B00000' } : {}}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              {role ? `${role === 'admin' ? 'Admin' : 'Student'} Login` : 'Select a role to continue'}
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              {role ? 'Enter your credentials to sign in' : 'Choose Student or Admin from the left panel'}
            </p>

            {role && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-700">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={role === 'student' ? 'you@avanthi.edu.in' : 'admin@avanthi.edu.in'}
                    value={credentials.email}
                    onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
                    required
                    disabled={isLoading}
                    className="border-gray-200 rounded-xl h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-gray-700">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={credentials.password}
                    onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                    required
                    disabled={isLoading}
                    className="border-gray-200 rounded-xl h-11"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl text-white font-semibold mt-2"
                  style={{ backgroundColor: '#B00000' }}
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}