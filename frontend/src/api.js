import axios from 'axios'

const API_BASE = '/api'

export const fetchAPI = async (endpoint, method = 'GET', body = null) => {
  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json',
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  try {
    const config = {
      method,
      url: `${API_BASE}${endpoint}`,
      headers,
    }

    if (body) {
      config.data = body
    }

    const response = await axios(config)
    return { success: true, data: response.data }
  } catch (error) {
    if (error.response?.status === 401) {
      clearAuth()
      window.location.reload()
    }
    return {
      success: false,
      error: error.response?.data?.error || error.message,
      status: error.response?.status,
    }
  }
}

export const showToast = (message, type = 'info') => {
  const toast = document.createElement('div')
  toast.className = `toast toast-${type}`
  toast.textContent = message

  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 3000)
}

export const getUser = () => {
  const user = localStorage.getItem('user')
  return user ? JSON.parse(user) : null
}

export const getToken = () => {
  return localStorage.getItem('token')
}

export const setUser = (user, token) => {
  localStorage.setItem('user', JSON.stringify(user))
  localStorage.setItem('token', token)
}

export const clearAuth = () => {
  localStorage.removeItem('user')
  localStorage.removeItem('token')
}

export const isLoggedIn = () => {
  return !!localStorage.getItem('token')
}

export const isAdmin = () => {
  const user = getUser()
  return user?.tipo === 'admin'
}
