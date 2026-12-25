import api from './api.js'

export async function getUserProfile() {
  const response = await api.get('/users/profile')
  return response.data
}

export async function updateUserProfile(profileData) {
  const response = await api.patch('/users/profile', profileData)
  return response.data
}
