// Team logo utilities
const knownLogos = new Set([
  'zunoh-robotics',
  '浙江广厦建设职业技术大学',
  '浙江纺织服装职业技术学院',
  'er-mannheim',
  'tigerforce',
  '宁波大学科学技术学院',
  'spbunited',
  'zjunlict',
  '浙大宁波理工学院',
  '浙江水利水电学院',
  'robôcin',
  'ri-one',
  '宁波工程学院',
  '浙大城市学院',
  '浙江工商大学',
  '湖州师范大学',
  'n-r-g',
  '宁波大学',
  '浙江大学',
])

export const normalizeTeamName = (value: string): string =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e]/g, '')
    .replace(/\s+/g, '')
    .trim()

// Prefer the longest prefix, e.g. 宁波大学科学技术学院 before 宁波大学.
const schools = [...knownLogos]
  .filter(name => /大学$|学院$/.test(name))
  .sort((a, b) => b.length - a.length)

export const splitSchoolName = (name: string) => {
  const normalized = normalizeTeamName(name)
  const school = schools.find(prefix => normalized.startsWith(prefix))
  if (!school || normalized === school) return null

  // Locate the boundary in the original string, including any embedded spaces.
  let end = 0
  while (end < name.length && normalizeTeamName(name.slice(0, end)) !== school) end++
  return { school: name.slice(0, end).trim(), team: name.slice(end).trim() }
}

export const getTeamLogoUrl = (teamName: string): string => {
  const normalizedTeamName = normalizeTeamName(teamName)

  for (const logoName of knownLogos) {
    const normalizedLogoName = normalizeTeamName(logoName)
    if (normalizedTeamName.includes(normalizedLogoName)) {
      // Use URL import for dynamic loading that works with Vite
      return new URL(`../assets/logos/${logoName}.png`, import.meta.url).href
    }
  }

  // Return default logo
  return new URL('../assets/logos/no-logo.png', import.meta.url).href
}
