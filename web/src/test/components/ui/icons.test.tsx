import { render, screen } from '@testing-library/react'

import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
  LogInIcon,
  MailIcon,
} from '@/components'

describe('UI icons', () => {
  it.each([
    ['MailIcon', MailIcon],
    ['LockIcon', LockIcon],
    ['EyeIcon', EyeIcon],
    ['EyeOffIcon', EyeOffIcon],
    ['ChevronDownIcon', ChevronDownIcon],
    ['LogInIcon', LogInIcon],
    ['AlertCircleIcon', AlertCircleIcon],
    ['AlertTriangleIcon', AlertTriangleIcon],
    ['CheckCircleIcon', CheckCircleIcon],
    ['InfoIcon', InfoIcon],
  ])('renders %s with aria-hidden and merges custom className', (name, Icon) => {
    render(<Icon data-testid={name} className="text-danger" />)

    const svg = screen.getByTestId(name)
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveClass('h-5', 'w-5', 'text-danger')
  })
})
