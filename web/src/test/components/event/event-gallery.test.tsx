import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EventGallery } from '@/components'

const images = Array.from({ length: 6 }, (_, index) => ({
  url: `https://cdn.test/${index + 1}.jpg`,
  alt: `Кадр ${index + 1}`,
}))

const baseProps = {
  emptyLabel: 'Зображення незабаром',
  previewLabel: 'Превʼю',
}

describe('EventGallery', () => {
  it('shows the empty placeholder without images', () => {
    render(<EventGallery images={[]} {...baseProps} />)

    expect(screen.getByText('Зображення незабаром')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders the hero and up to four previews', () => {
    render(<EventGallery images={images} {...baseProps} />)

    expect(screen.getByRole('img', { name: 'Кадр 1' })).toHaveAttribute(
      'src',
      'https://cdn.test/1.jpg',
    )
    expect(screen.getAllByRole('button')).toHaveLength(4)
  })

  it('swaps the hero when a preview is clicked', async () => {
    const user = userEvent.setup()
    render(<EventGallery images={images} {...baseProps} />)

    await user.click(screen.getByRole('button', { name: 'Превʼю 2' }))

    expect(screen.getByRole('img', { name: 'Кадр 2' })).toHaveAttribute(
      'src',
      'https://cdn.test/2.jpg',
    )
    expect(screen.getByRole('button', { name: 'Превʼю 2' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Превʼю 1' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('hides previews for a single image', () => {
    render(<EventGallery images={[images[0]]} {...baseProps} />)

    expect(screen.getByRole('img', { name: 'Кадр 1' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
