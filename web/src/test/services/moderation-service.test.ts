import { apiRequest } from '@/services/api-client'
import { moderationService, questionsService } from '@/services/moderation-service'

jest.mock('@/services/api-client', () => ({ apiRequest: jest.fn().mockResolvedValue({}) }))

const request = apiRequest as jest.MockedFunction<typeof apiRequest>

describe('moderationService', () => {
  it('drops empty filters from list queries', async () => {
    await moderationService.organizations({ status: 'pending_approval', city: '', page: 2 })
    expect(request).toHaveBeenCalledWith('/api/v1/moderation/organizations', {
      params: { status: 'pending_approval', page: 2 },
    })
  })

  it('posts the reason with reject and block decisions', async () => {
    await moderationService.rejectEvent(7, 'Немає програми')
    await moderationService.blockUser(3, 'Спам')
    expect(request).toHaveBeenNthCalledWith(1, '/api/v1/moderation/events/7/reject', {
      method: 'POST',
      data: { reason: 'Немає програми' },
    })
    expect(request).toHaveBeenNthCalledWith(2, '/api/v1/moderation/users/3/block', {
      method: 'POST',
      data: { reason: 'Спам' },
    })
  })

  it('uses the revision and appeal paths of the API', async () => {
    await moderationService.approveRevision(5)
    await moderationService.acceptAppeal(9)
    expect(request.mock.calls.map(([path]) => path)).toEqual([
      '/api/v1/moderation/event-revisions/5/approve',
      '/api/v1/moderation/appeals/9/accept',
    ])
  })
})

describe('questionsService', () => {
  it('answers with POST, hides with PATCH and deletes with DELETE', async () => {
    await questionsService.answer(4, 'Так')
    await questionsService.hide(4)
    await questionsService.remove(4)
    expect(request.mock.calls).toEqual([
      ['/api/v1/questions/4/answers', { method: 'POST', data: { text: 'Так' } }],
      ['/api/v1/questions/4/hide', { method: 'PATCH' }],
      ['/api/v1/questions/4', { method: 'DELETE' }],
    ])
  })
})
