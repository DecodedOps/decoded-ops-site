import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { SignPanel } from './SignPanel'

const options = [
  { key: 'core', label: 'Core' },
  { key: 'connected', label: 'Connected' },
  { key: 'scaled', label: 'Scaled' },
]

describe('SignPanel options', () => {
  it('shows one unselected radio per option', () => {
    const html = renderToStaticMarkup(<SignPanel docNumber="Q-150" options={options} />)
    expect(html.match(/type="radio"/g)).toHaveLength(3)
    expect(html).not.toMatch(/checked/)
    expect(html).toContain('Connected')
  })

  it('renders no radios when there are no options', () => {
    expect(renderToStaticMarkup(<SignPanel docNumber="C-1" />)).not.toContain('type="radio"')
    expect(renderToStaticMarkup(<SignPanel docNumber="C-1" options={[]} />)).not.toContain('type="radio"')
  })
})
