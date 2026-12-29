import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TaskForm } from '../../pages/TaskForm';
import { ToastProvider } from '../../context/ToastContext';

// Mock the react-router-dom hooks
const mockNavigate = vi.fn();
const mockParams = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual as object,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams() || ({}),
  };
});

// Mock the useTasks hook
const mockCreateTask = vi.fn();
const mockUpdateTask = vi.fn();
const mockFetchTaskById = vi.fn();

vi.mock('../../hooks/useTasks', () => ({
  useTasks: () => ({
    tasks: [],
    loading: false,
    error: null,
    totalCount: 0,
    currentPage: 1,
    totalPages: 1,
    fetchTasks: vi.fn(),
    fetchTaskById: mockFetchTaskById,
    createTask: mockCreateTask,
    updateTask: mockUpdateTask,
    deleteTask: vi.fn(),
    searchTasks: vi.fn(),
    refreshTasks: vi.fn(),
    optimisticUpdate: vi.fn(),
    optimisticDelete: vi.fn(),
    checkTaskExists: vi.fn(),
    validateTaskId: vi.fn(),
  }),
}));

describe('TaskForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockParams.mockReturnValue({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <ToastProvider>
          {component}
        </ToastProvider>
      </BrowserRouter>
    );
  };

  describe('Create Mode', () => {
    it('renders create task form with empty fields', () => {
      renderWithProviders(<TaskForm />);

      // The component shows "Create" as the heading
      expect(screen.getByText('Create Task')).toBeInTheDocument();
      
      // Check for form inputs by their placeholder or label
      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      expect(titleInput).toHaveValue('');
      
      const descriptionInput = screen.getByPlaceholderText(/Add details about this task/i);
      expect(descriptionInput).toHaveValue('');
      
      // Check for status dropdown
      const statusSelect = screen.getByLabelText(/status/i);
      expect(statusSelect).toHaveValue('PENDING');
    });

    it('validates title field on blur when empty', async () => {
      renderWithProviders(<TaskForm />);

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      
      // Focus and blur without entering text
      fireEvent.focus(titleInput);
      fireEvent.blur(titleInput);

      await waitFor(() => {
        expect(screen.getByText(/Title is required/i)).toBeInTheDocument();
      });
    });

    it('validates title field on blur when too short', async () => {
      renderWithProviders(<TaskForm />);

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      
      fireEvent.change(titleInput, { target: { value: 'ab' } });
      fireEvent.blur(titleInput);

      await waitFor(() => {
        expect(screen.getByText(/Title must be at least 3 characters/i)).toBeInTheDocument();
      });
    });

    it('validates title field on blur when too long', async () => {
      renderWithProviders(<TaskForm />);

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      const longTitle = 'a'.repeat(256);
      
      fireEvent.change(titleInput, { target: { value: longTitle } });
      fireEvent.blur(titleInput);

      await waitFor(() => {
        expect(screen.getByText(/Title must not exceed 255 characters/i)).toBeInTheDocument();
      });
    });

    it('validates description on blur when too long', async () => {
      renderWithProviders(<TaskForm />);

      const descriptionInput = screen.getByPlaceholderText(/Add details about this task/i);
      const longDescription = 'a'.repeat(5001);
      
      fireEvent.change(descriptionInput, { target: { value: longDescription } });
      fireEvent.blur(descriptionInput);

      await waitFor(() => {
        expect(screen.getByText(/Description must not exceed 5000 characters/i)).toBeInTheDocument();
      });
    });

    it('shows validation errors on submit when required fields are empty', async () => {
      renderWithProviders(<TaskForm />);

      const submitButton = screen.getByRole('button', { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Title is required/i)).toBeInTheDocument();
      });
    });

    it('submits form successfully with valid data', async () => {
      mockCreateTask.mockResolvedValue({ id: '1', title: 'Test Task' });
      
      renderWithProviders(<TaskForm />);

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      const descriptionInput = screen.getByPlaceholderText(/Add details about this task/i);

      fireEvent.change(titleInput, { target: { value: 'Valid Test Task' } });
      fireEvent.change(descriptionInput, { target: { value: 'A valid description' } });

      const submitButton = screen.getByRole('button', { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockCreateTask).toHaveBeenCalledWith({
          title: 'Valid Test Task',
          description: 'A valid description',
          status: 'PENDING',
        });
      });
    });

    it('navigates to tasks list after successful creation', async () => {
      mockCreateTask.mockResolvedValue({ id: '1', title: 'Test Task' });
      
      renderWithProviders(<TaskForm />);

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      fireEvent.change(titleInput, { target: { value: 'New Task' } });

      const submitButton = screen.getByRole('button', { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/tasks');
      });
    });
  });

  describe('Edit Mode', () => {
    const mockTask = {
      id: '123',
      title: 'Existing Task',
      description: 'Existing description',
      status: 'PENDING',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    beforeEach(() => {
      mockParams.mockReturnValue({ id: '123' });
      mockFetchTaskById.mockResolvedValue(mockTask);
    });

    it('fetches and displays existing task data', async () => {
      renderWithProviders(<TaskForm />);

      await waitFor(() => {
        expect(mockFetchTaskById).toHaveBeenCalledWith('123');
      });

      await waitFor(() => {
        expect(screen.getByText(/Edit Task|Update Task/)).toBeInTheDocument();
      }, { timeout: 3000 });

      // Wait for form to be populated
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i) as HTMLInputElement;
        return titleInput.value === 'Existing Task';
      }, { timeout: 3000 });

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i) as HTMLInputElement;
      const descriptionInput = screen.getByPlaceholderText(/Add details about this task/i) as HTMLTextAreaElement;

      expect(titleInput.value).toBe('Existing Task');
      expect(descriptionInput.value).toBe('Existing description');
    });

    it('validates updated title on blur when empty', async () => {
      mockCreateTask.mockResolvedValue(mockTask);
      renderWithProviders(<TaskForm />);

      // Wait for form to load
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i) as HTMLInputElement;
        return titleInput.value === 'Existing Task';
      }, { timeout: 3000 });

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      fireEvent.change(titleInput, { target: { value: '' } });
      fireEvent.blur(titleInput);

      await waitFor(() => {
        expect(screen.getByText(/Title is required/i)).toBeInTheDocument();
      });
    });

    it('submits updated task successfully', async () => {
      mockCreateTask.mockResolvedValue(mockTask);
      mockUpdateTask.mockResolvedValue({ ...mockTask, title: 'Updated Task' });
      
      renderWithProviders(<TaskForm />);

      // Wait for form to load
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i) as HTMLInputElement;
        return titleInput.value === 'Existing Task';
      }, { timeout: 3000 });

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      fireEvent.change(titleInput, { target: { value: 'Updated Task' } });

      const submitButton = screen.getByRole('button', { name: /update task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateTask).toHaveBeenCalledWith('123', {
          title: 'Updated Task',
          description: 'Existing description',
          status: 'PENDING',
        });
      });
    });

    it('navigates to tasks list after successful update', async () => {
      mockCreateTask.mockResolvedValue(mockTask);
      mockUpdateTask.mockResolvedValue({ ...mockTask, title: 'Updated Task' });
      
      renderWithProviders(<TaskForm />);

      // Wait for form to load
      await waitFor(() => {
        const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i) as HTMLInputElement;
        return titleInput.value === 'Existing Task';
      }, { timeout: 3000 });

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      fireEvent.change(titleInput, { target: { value: 'Updated Task' } });

      const submitButton = screen.getByRole('button', { name: /update task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/tasks');
      });
    });
  });

  describe('Form Interactions', () => {
    it('allows changing status dropdown value', () => {
      renderWithProviders(<TaskForm />);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.change(statusSelect, { target: { value: 'COMPLETED' } });

      expect(statusSelect).toHaveValue('COMPLETED');
    });

    it('clears validation error when user starts typing', async () => {
      renderWithProviders(<TaskForm />);

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      
      // Trigger validation error
      fireEvent.blur(titleInput);
      
      await waitFor(() => {
        expect(screen.getByText(/Title is required/i)).toBeInTheDocument();
      });

      // Type in the field
      fireEvent.change(titleInput, { target: { value: 'Valid' } });

      // Error should be gone
      expect(screen.queryByText(/Title is required/i)).not.toBeInTheDocument();
    });

    it('disables submit button during form submission', async () => {
      mockCreateTask.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
      
      renderWithProviders(<TaskForm />);

      const titleInput = screen.getByPlaceholderText(/Enter a descriptive title/i);
      fireEvent.change(titleInput, { target: { value: 'Test Task' } });

      const submitButton = screen.getByRole('button', { name: /create task/i });
      fireEvent.click(submitButton);

      expect(submitButton).toBeDisabled();

      await waitFor(() => {
        expect(submitButton).not.toBeDisabled();
      });
    });
  });
});
