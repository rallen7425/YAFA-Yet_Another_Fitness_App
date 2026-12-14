import { Link } from 'react-router'
import { Placeholder } from '../components/Placeholder.tsx'

export function NotFound() {
  return (
    <Placeholder title="Page not found">
      <Link to="/" className="font-medium text-primary">
        Go to Home
      </Link>
    </Placeholder>
  )
}
