import { test, expect } from '../../fixtures/todoMvc.fixture';

test('displays five todos in the order they were added', async ({ todoMvcPage }) => {
    const todos = ['Buy groceries', 'Read a book', 'Walk the dog', 'Pay bills', 'Call a friend'];

    await todoMvcPage.open();
    await todoMvcPage.addTodos(todos);

    await expect(todoMvcPage.todos).toHaveText(todos);
});
