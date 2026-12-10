import { Locator, Page } from '@playwright/test';

export class TodoMvcPage {
    private readonly newTodoInput: Locator;
    readonly todos: Locator;

    constructor(private page: Page) {
        this.newTodoInput = page.getByRole('textbox', { name: 'New Todo Input' });
        this.todos = page.getByRole('main').getByRole('listitem');
    }

    async open(): Promise<void> {
        await this.page.goto('https://todomvc.com/examples/react/dist/');
    }

    async addTodos(todos: string[]): Promise<void> {
        for (const todo of todos) {
            await this.newTodoInput.fill(todo);
            await this.newTodoInput.press('Enter');
        }
    }

    async markTodoDone(todo: string): Promise<void> {
        await this.todos.filter({ hasText: todo }).getByRole('checkbox').check();
    }
}
