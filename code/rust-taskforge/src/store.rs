use std::fs;
use std::io::ErrorKind;
use std::path::PathBuf;

use crate::task::{Priority, Task, TaskError};

pub struct Store {
    path: PathBuf,
    tasks: Vec<Task>,
}

impl Store {
    pub fn open(path: impl Into<PathBuf>) -> Result<Store, TaskError> {
        let path = path.into();
        let text = match fs::read_to_string(&path) {
            Ok(text) => text,
            Err(e) if e.kind() == ErrorKind::NotFound => String::new(),
            Err(e) => return Err(e.into()),
        };

        let tasks = text
            .lines()
            .filter(|l| !l.trim().is_empty())
            .map(Task::from_line)
            .collect::<Result<Vec<_>, _>>()?;

        Ok(Store { path, tasks })
    }

    pub fn save(&self) -> Result<(), TaskError> {
        if let Some(dir) = self.path.parent() {
            fs::create_dir_all(dir)?;
        }
        let body: String = self.tasks.iter().map(|t| t.to_line() + "\n").collect();

        let tmp = self.path.with_extension("tmp");
        fs::write(&tmp, body)?;
        fs::rename(&tmp, &self.path)?;
        Ok(())
    }

    pub fn add(&mut self, title: &str, priority: Priority) -> Result<&Task, TaskError> {
        let title = title.trim();
        if title.is_empty() {
            return Err(TaskError::EmptyTitle);
        }
        let id = self.tasks.iter().map(|t| t.id).max().unwrap_or(0) + 1;
        self.tasks.push(Task { id, title: title.to_string(), priority, done: false });
        Ok(self.tasks.last().unwrap())
    }

    pub fn complete(&mut self, id: u32) -> Result<(), TaskError> {
        let task = self
            .tasks
            .iter_mut()
            .find(|t| t.id == id)
            .ok_or(TaskError::NotFound(id))?;
        task.done = true;
        Ok(())
    }

    pub fn remove(&mut self, id: u32) -> Result<Task, TaskError> {
        let idx = self
            .tasks
            .iter()
            .position(|t| t.id == id)
            .ok_or(TaskError::NotFound(id))?;
        Ok(self.tasks.remove(idx))
    }

    /// Сначала невыполненные, внутри — по убыванию приоритета.
    pub fn sorted(&self, show_done: bool) -> Vec<&Task> {
        let mut out: Vec<&Task> = self.tasks.iter().filter(|t| show_done || !t.done).collect();
        out.sort_by(|a, b| a.done.cmp(&b.done).then(b.priority.cmp(&a.priority)).then(a.id.cmp(&b.id)));
        out
    }
}
