import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnPage } from './pages'
import { initialState, STORAGE_KEY, AppStateProvider } from './state/app-state'

describe('lesson navigation', () => {
  it('resets the lesson view when moving to the next character', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...initialState,
      profile: { nickname: '小朋友', nameCharacters: [] },
    }))

    const { container } = render(
      <AppStateProvider>
        <MemoryRouter initialEntries={['/learn/1/1']}>
          <Routes>
            <Route path="/learn/:week/:day" element={<LearnPage />} />
          </Routes>
        </MemoryRouter>
      </AppStateProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: '下一步' }))
    fireEvent.click(screen.getByRole('button', { name: '下一步' }))
    const choices = within(container.querySelector('.choice-grid') as HTMLElement)
    fireEvent.click(choices.getByRole('button', { name: '我' }))
    fireEvent.click(screen.getByRole('button', { name: '完成今天' }))
    fireEvent.click(screen.getByRole('button', { name: '下一个字' }))

    await waitFor(() => expect(screen.getByText('今天的新朋友')).toBeInTheDocument())
    expect(screen.getByText('你好')).toBeInTheDocument()
    expect(screen.queryByText('今日贴纸已收好')).not.toBeInTheDocument()
  })
})
