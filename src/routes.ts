/** Paths for the main screens. Kept in one place so tests and links agree. */
export const paths = {
  home: '/',
  workouts: '/workouts',
  templateNew: '/workouts/new',
  templateEdit: (id: string) => `/workouts/${id}`,
  workout: '/workout',
  history: '/history',
  pastWorkout: (id: string) => `/history/${id}`,
  weight: '/weight',
  goals: '/goals',
  profile: '/profile',
  units: '/units',
  about: '/about',
} as const
