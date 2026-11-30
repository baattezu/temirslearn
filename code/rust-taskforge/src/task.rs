use std::fmt;
use std::str::FromStr;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Priority {
    Low,
    Medium,
    High,
}

impl FromStr for Priority {
    type Err = TaskError;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s.to_lowercase().as_str() {
            "low" | "l" => Ok(Priority::Low),
            "medium" | "m" => Ok(Priority::Medium),
            "high" | "h" => Ok(Priority::High),
            other => Err(TaskError::BadPriority(other.to_string())),
        }
    }
}

impl fmt::Display for Priority {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let s = match self {
            Priority::Low => "low",
            Priority::Medium => "medium",
            Priority::High => "high",
        };
        f.pad(s) // pad, а не write!: тогда работает {:<6}
    }
}

#[derive(Debug, Clone)]
pub struct Task {
    pub id: u32,
    pub title: String,
    pub priority: Priority,
    pub done: bool,
}

impl Task {
    pub fn to_line(&self) -> String {
        let title = self.title.replace('\\', "\\\\").replace('\t', "\\t");
        format!("{}\t{}\t{}\t{}", self.id, self.priority, self.done as u8, title)
    }

    pub fn from_line(line: &str) -> Result<Task, TaskError> {
        let mut parts = line.splitn(4, '\t');
        let mut next = || parts.next().ok_or_else(|| TaskError::Corrupt(line.to_string()));

        let id = next()?.parse().map_err(|_| TaskError::Corrupt(line.to_string()))?;
        let priority = next()?.parse()?;
        let done = next()? == "1";
        let title = next()?.replace("\\t", "\t").replace("\\\\", "\\");

        Ok(Task { id, title, priority, done })
    }
}

impl fmt::Display for Task {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let mark = if self.done { 'x' } else { ' ' };
        write!(f, "[{mark}] #{:<3} {:<6} {}", self.id, self.priority, self.title)
    }
}

#[derive(Debug)]
pub enum TaskError {
    NotFound(u32),
    EmptyTitle,
    BadPriority(String),
    Corrupt(String),
    Io(std::io::Error),
}

impl fmt::Display for TaskError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            TaskError::NotFound(id) => write!(f, "task #{id} not found"),
            TaskError::EmptyTitle => write!(f, "title is empty"),
            TaskError::BadPriority(p) => write!(f, "unknown priority '{p}' (low|medium|high)"),
            TaskError::Corrupt(line) => write!(f, "corrupt line: {line:?}"),
            TaskError::Io(e) => write!(f, "io: {e}"),
        }
    }
}

impl std::error::Error for TaskError {}

impl From<std::io::Error> for TaskError {
    fn from(e: std::io::Error) -> Self {
        TaskError::Io(e)
    }
}
