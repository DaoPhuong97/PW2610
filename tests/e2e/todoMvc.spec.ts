import { test, expect } from '../../fixtures/todoMvc.fixture';

test('displays five todos in the order they were added', async ({ todoMvcPage }) => {
    const todos = ['Buy groceries', 'Read a book', 'Walk the dog', 'Pay bills', 'Call a friend'];

    await todoMvcPage.open();
    await todoMvcPage.addTodos(todos);

    await expect(todoMvcPage.todos).toHaveText(todos);
});

test('marks only the selected todo as done', async ({ todoMvcPage }) => {
    const completedTodo = 'Buy groceries';
    const activeTodo = 'Read a book';

    await todoMvcPage.open();
    await todoMvcPage.addTodos([completedTodo, activeTodo]);
    await todoMvcPage.markTodoDone(completedTodo);

    await expect(todoMvcPage.todos.filter({ hasText: completedTodo }).getByRole('checkbox')).toBeChecked();
    await expect(todoMvcPage.todos.filter({ hasText: activeTodo }).getByRole('checkbox')).not.toBeChecked();
});
