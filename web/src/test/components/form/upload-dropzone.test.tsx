import { fireEvent, render, screen } from '@testing-library/react'
import { UploadDropzone } from '@/components'

function createFile(name: string, type: string, sizeBytes: number): File {
  const file = new File(['x'], name, { type })
  Object.defineProperty(file, 'size', { value: sizeBytes })
  return file
}

describe('UploadDropzone', () => {
  it('accepts valid JPEG/PNG/WEBP files under 5 MB', () => {
    const handleChange = jest.fn()
    render(<UploadDropzone label="Галерея" files={[]} onFilesChange={handleChange} />)

    const input = screen.getByLabelText('Галерея') as HTMLInputElement
    const photo = createFile('cover.webp', 'image/webp', 1024 * 1024)

    fireEvent.change(input, { target: { files: [photo] } })

    expect(handleChange).toHaveBeenCalledWith([photo])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('rejects unsupported file types with validation error', () => {
    const handleChange = jest.fn()
    render(<UploadDropzone label="Галерея" files={[]} onFilesChange={handleChange} />)

    const input = screen.getByLabelText('Галерея') as HTMLInputElement
    const pdf = createFile('doc.pdf', 'application/pdf', 1000)

    fireEvent.change(input, { target: { files: [pdf] } })

    expect(handleChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Підтримуються лише формати JPEG, PNG, WEBP',
    )
  })

  it('rejects files larger than maxSizeMb', () => {
    const handleChange = jest.fn()
    render(<UploadDropzone label="Галерея" files={[]} maxSizeMb={5} onFilesChange={handleChange} />)

    const input = screen.getByLabelText('Галерея') as HTMLInputElement
    const bigFile = createFile('huge.jpg', 'image/jpeg', 6 * 1024 * 1024)

    fireEvent.change(input, { target: { files: [bigFile] } })

    expect(handleChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Максимальний розмір файлу — 5 МБ')
  })

  it('enforces maxFiles limit and supports removing a file', () => {
    const existing = createFile('one.png', 'image/png', 1024)
    const handleChange = jest.fn()
    render(
      <UploadDropzone
        label="Галерея"
        files={[existing]}
        maxFiles={1}
        onFilesChange={handleChange}
      />,
    )

    const input = screen.getByLabelText('Галерея') as HTMLInputElement
    const extra = createFile('two.png', 'image/png', 1024)

    fireEvent.change(input, { target: { files: [extra] } })
    expect(handleChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Можна завантажити не більше 1 файлів')

    fireEvent.click(screen.getByRole('button', { name: 'Видалити файл: one.png' }))
    expect(handleChange).toHaveBeenCalledWith([])
  })
})
