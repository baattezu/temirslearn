from __future__ import annotations

import json
import os
from pathlib import Path

from .models import Priority, Task


class TaskNotFound(Exception):
    def __init__(self, task_id: int) -> None:
        super().__init__(f"task #{task_id} not found")


class TaskStore:
    def __init__(self, path: Path) -> None:
        self.path = path
        self.tasks: list[Task] = []
        if path.exists():
            raw = json.loads(path.read_text(encoding="utf-8"))
            self.tasks = [Task.from_dict(d) for d in raw]

    @property
    def next_id(self) -> int:
        return max((t.id for t in self.tasks), default=0) + 1

    def add(self, title: str, priority: Priority) -> Task:
        title = title.strip()
        if not title:
            raise ValueError("title is empty")
        task = Task(id=self.next_id, title=title, priority=priority)
        self.tasks.append(task)
        return task

    def get(self, task_id: int) -> Task:
        for t in self.tasks:
            if t.id == task_id:
                return t
        raise TaskNotFound(task_id)

    def complete(self, task_id: int) -> Task:
        task = self.get(task_id)
        task.done = True
        return task

    def delete(self, task_id: int) -> None:
        self.tasks.remove(self.get(task_id))

    def pending_first(self) -> list[Task]:
        return sorted(self.tasks, key=lambda t: (t.done, -t.priority.weight, t.id))

    def save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.path.with_suffix(".tmp")
        tmp.write_text(json.dumps([t.to_dict() for t in self.tasks], indent=2, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, self.path)
