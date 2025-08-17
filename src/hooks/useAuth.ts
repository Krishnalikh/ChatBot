import {
  useUserData,
  useSignInEmailPassword,
  useSignUpEmailPassword,
  useSignOut
} from '@nhost/react'

export const useAuth = () => {
  const user = useUserData()
  const { signInEmailPassword, isLoading: loginLoading, error: loginError } = useSignInEmailPassword()
  const { signUpEmailPassword, isLoading: signupLoading, error: signupError } = useSignUpEmailPassword()
  const { signOut } = useSignOut()

  const login = async (email: string, password: string) => {
    await signInEmailPassword(email, password)
  }

  const signup = async (email: string, password: string, displayName: string) => {
    await signUpEmailPassword(email, password, {
      displayName
    })
  }

  const logout = async () => {
    await signOut()
  }

  return {
    user,
    loading: loginLoading || signupLoading,
    error: loginError || signupError,
    login,
    signup,
    logout
  }
}