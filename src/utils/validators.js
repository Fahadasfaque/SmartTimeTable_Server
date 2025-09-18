export function isValidEmail(email = '') {
  return /.+@.+\..+/.test(String(email).toLowerCase())
}

export function isStrongPassword(password = '') {
  return typeof password === 'string' && password.length >= 8
}

export function isValidDay(day = '') {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  return days.includes(String(day).toLowerCase())
}

export function isValidTime(time = '') {
  const timeRegex = /^([01][0-9]|2[0-3]):[0-5][0-9]$/
  return timeRegex.test(String(time))
}
