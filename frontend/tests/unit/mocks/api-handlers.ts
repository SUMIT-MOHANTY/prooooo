/**
 * MSW Mock API Handlers for testing
 * Provides mock responses for API calls during unit tests
 */
import { http, HttpResponse } from 'msw';
import type { Task } from '../../src/types/task';

// In-memory store for test data
let mockTasks: Task[] = [
  {
    id: 1,
    title: 'Test Task 1',
    description: 'Description for task 1',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Test Task 2',
    description: 'Description for task 2',
    completed: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let nextId = 3;

/**
 * Reset mock data to initial state
 */
export function resetMockData() {
  mockTasks = [
    {
      id: 1,
      title: 'Test Task 1',
      description: 'Description for task 1',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: 'Test Task 2',
      description: 'Description for task 2',
      completed: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
  nextId = 3;
}

/**
 * MSW API Handlers for mocking the backend API
 */
export const handlers = [
  // GET /api/tasks - List all tasks
  http.get('/api/tasks', () => {
    return HttpResponse.json(mockTasks, { status: 200 });
  }),

  // GET /api/tasks/:id - Get single task
  http.get('/api/tasks/:id', ({ params }) => {
    const task = mockTasks.find((t) => t.id === Number(params.id));
    if (!task) {
      return HttpResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }
    return HttpResponse.json(task, { status: 200 });
  }),

  // POST /api/tasks - Create new task
  http.post('/api/tasks', async ({ request }) => {
    const body = await request.json() as { title: string; description?: string; completed?: boolean };
    
    if (!body.title || body.title.trim() === '') {
      return HttpResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    const newTask: Task = {
      id: nextId++,
      title: body.title,
      description: body.description || '',
      completed: body.completed || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockTasks.push(newTask);
    return HttpResponse.json(newTask, { status: 201 });
  }),

  // PUT /api/tasks/:id - Update task
  http.put('/api/tasks/:id', async ({ request, params }) => {
    const body = await request.json() as Partial<Task>;
    const taskIndex = mockTasks.findIndex((t) => t.id === Number(params.id));
    
    if (taskIndex === -1) {
      return HttpResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    if (body.title !== undefined && body.title.trim() === '') {
      return HttpResponse.json(
        { error: 'Title cannot be empty' },
        { status: 400 }
      );
    }

    mockTasks[taskIndex] = {
      ...mockTasks[taskIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    return HttpResponse.json(mockTasks[taskIndex], { status: 200 });
  }),

  // PATCH /api/tasks/:id - Partial update
  http.patch('/api/tasks/:id', async ({ request, params }) => {
    const body = await request.json() as Partial<Task>;
    const taskIndex = mockTasks.findIndex((t) => t.id === Number(params.id));
    
    if (taskIndex === -1) {
      return HttpResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    mockTasks[taskIndex] = {
      ...mockTasks[taskIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };
    
    return HttpResponse.json(mockTasks[taskIndex], { status: 200 });
  }),

  // DELETE /api/tasks/:id - Delete task
  http.delete('/api/tasks/:id', ({ params }) => {
    const taskIndex = mockTasks.findIndex((t) => t.id === Number(params.id));
    
    if (taskIndex === -1) {
      return HttpResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    mockTasks.splice(taskIndex, 1);
    return HttpResponse.json({ success: true }, { status: 200 });
  }),
];
