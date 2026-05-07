'use server'

const BFF_URL = process.env.BFF_SERVICE_URL || 'http://backend:4000'

export async function submitFeedback(formData) {
  const name = formData.get('name')
  const feedback = formData.get('feedback')

  console.log(`Received feedback from ${name}: ${feedback}`)

  try {
    // Call BFF service which calls database (naive mode = no auth)
    const response = await fetch(`${BFF_URL}/users`, {
      headers: { 'X-BFF-Mode': 'naive' },
    })
    const data = await response.json()
    console.log('BFF response:', data)
    return { success: true, users: data.data?.length || 0 }
  } catch (e) {
    console.error('BFF error:', e.message)
    return { success: false, error: e.message }
  }
}
