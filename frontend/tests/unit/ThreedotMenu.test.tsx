import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ThreeDotsMenu from '../../src/components/ui/ThreedotMenu'
import { canModerate } from '../../src/types'

const noop = () => {}

describe('ThreeDotsMenu', () => {
  it('shows Edit and Delete to the author', () => {
    render(<ThreeDotsMenu isAuthor show onEdit={noop} onDelete={noop} onClose={noop} />)
    expect(screen.getByText('Edit Post')).toBeInTheDocument()
    expect(screen.getByText('Delete Post')).toBeInTheDocument()
  })

  it('shows only Delete (no Edit) to a moderator on someone else\'s post', () => {
    const onDelete = vi.fn()
    render(<ThreeDotsMenu isAuthor={false} canDelete show onEdit={noop} onDelete={onDelete} onClose={noop} />)
    expect(screen.queryByText('Edit Post')).not.toBeInTheDocument()
    fireEvent.click(screen.getByText('Delete Post'))
    expect(onDelete).toHaveBeenCalledOnce()
  })

  it('shows neither to a regular user on someone else\'s post', () => {
    render(<ThreeDotsMenu isAuthor={false} show onEdit={noop} onDelete={noop} onClose={noop} />)
    expect(screen.queryByText('Edit Post')).not.toBeInTheDocument()
    expect(screen.queryByText('Delete Post')).not.toBeInTheDocument()
  })
})

describe('canModerate', () => {
  it('is true only for moderators and admins', () => {
    expect(canModerate('MODERATOR')).toBe(true)
    expect(canModerate('ADMIN')).toBe(true)
    expect(canModerate('USER')).toBe(false)
    expect(canModerate(undefined)).toBe(false)
  })
})
