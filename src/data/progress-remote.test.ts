import { pushProgress } from './progress-remote';

const mockDoc = jest.fn((...args: unknown[]) => ({ path: args.slice(1).join('/') }));
const mockSetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockGetDocFromServer = jest.fn();
const mockIncrement = jest.fn((n: number) => ({ __increment: n }));
const mockServerTimestamp = jest.fn(() => ({ __serverTimestamp: true }));
const mockRunTransaction = jest.fn();

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  doc: (...args: unknown[]) => mockDoc(...args),
  getDocFromServer: (...args: unknown[]) => mockGetDocFromServer(...args),
  getDocsFromServer: jest.fn(),
  increment: (n: number) => mockIncrement(n),
  onSnapshot: jest.fn(),
  query: jest.fn(),
  runTransaction: (...args: unknown[]) => mockRunTransaction(...args),
  serverTimestamp: () => mockServerTimestamp(),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  Timestamp: { fromMillis: jest.fn() },
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  where: jest.fn(),
}));

jest.mock('./firebase', () => ({
  getFirebase: () => ({ db: { __db: true } }),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe('pushProgress stats/global increment', () => {
  it('increments stats/global when a new session is created', async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    const refused = await pushProgress('u1', {
      sessions: [{ id: '1000-25', end: 1000, minutes: 25, task: null, d: '2026-12-01' }],
      tasks: [],
      purge: [],
    }, 0);

    expect(refused).toBe(0);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      { path: 'stats/global' },
      {
        totalMinutes: { __increment: 25 },
        totalSessions: { __increment: 1 },
      },
    );
  });

  it('does not increment stats/global when the session already exists', async () => {
    mockSetDoc.mockRejectedValueOnce({ code: 'permission-denied' });
    mockGetDocFromServer.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ epoch: 0 }),
    });

    const refused = await pushProgress('u1', {
      sessions: [{ id: '1000-25', end: 1000, minutes: 25, task: null, d: '2026-12-01' }],
      tasks: [],
      purge: [],
    }, 0);

    expect(refused).toBe(0);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it('does not block session sync if stats/global update fails', async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);
    mockUpdateDoc.mockRejectedValueOnce({ code: 'not-found' });

    const refused = await pushProgress('u1', {
      sessions: [{ id: '1000-25', end: 1000, minutes: 25, task: null, d: '2026-12-01' }],
      tasks: [],
      purge: [],
    }, 0);

    expect(refused).toBe(0);
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
  });

  it('does not increment stats/global for task writes', async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);

    const refused = await pushProgress('u1', {
      sessions: [],
      tasks: [{
        id: 1,
        text: 'Read',
        done: true,
        doneOn: '2026-12-01',
        parentId: null,
        date: null,
        updatedAt: 1000,
        deleted: false,
      }],
      purge: [],
    }, 0);

    expect(refused).toBe(0);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });
});
