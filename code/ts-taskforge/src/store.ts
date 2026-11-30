import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { HttpError, type NewTask, type Priority, type Task } from "./types.ts";

const PRIORITIES: Priority[] = ["low", "medium", "high"];

export class TaskStore {
  private tasks: Task[] = [];
  private path: string;

  constructor(path: string) {
    this.path = path;
  }

  async load(): Promise<void> {
    try {
      this.tasks = JSON.parse(await readFile(this.path, "utf8")) as Task[];
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  }

  list(filter: { done?: boolean } = {}): Task[] {
    return this.tasks.filter((t) => filter.done === undefined || t.done === filter.done);
  }

  get(id: number): Task {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) throw new HttpError(404, `task ${id} not found`);
    return task;
  }

  async create(input: NewTask): Promise<Task> {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (!title) throw new HttpError(422, "title is required");
    const priority = input.priority ?? "medium";
    if (!PRIORITIES.includes(priority)) throw new HttpError(422, "bad priority");

    const id = Math.max(0, ...this.tasks.map((t) => t.id)) + 1;
    const task: Task = { id, title, priority, done: false, createdAt: new Date().toISOString() };
    this.tasks.push(task);
    await this.save();
    return task;
  }

  async complete(id: number): Promise<Task> {
    const task = this.get(id);
    task.done = true;
    await this.save();
    return task;
  }

  async remove(id: number): Promise<void> {
    this.get(id);
    this.tasks = this.tasks.filter((t) => t.id !== id);
    await this.save();
  }

  private async save(): Promise<void> {
    await mkdir(dirname(this.path), { recursive: true });
    const tmp = `${this.path}.tmp`;
    await writeFile(tmp, JSON.stringify(this.tasks, null, 2));
    await rename(tmp, this.path);
  }
}
