mod store;
mod task;

use std::env;
use std::process::ExitCode;

use store::Store;
use task::{Priority, TaskError};

const USAGE: &str = "usage: taskforge add <title> [-p low|medium|high] | list [-a] | done <id> | rm <id>";

fn parse_id(arg: Option<&String>) -> Result<u32, String> {
    let raw = arg.ok_or("missing id")?;
    raw.parse().map_err(|_| format!("bad id '{raw}'"))
}

fn run(args: &[String]) -> Result<(), Box<dyn std::error::Error>> {
    let mut store = Store::open("data/tasks.tsv")?;

    match args.first().map(String::as_str) {
        Some("add") => {
            let mut priority = Priority::Medium;
            let mut words = Vec::new();
            let mut it = args[1..].iter();
            while let Some(arg) = it.next() {
                if arg == "-p" {
                    priority = it.next().ok_or("-p needs a value")?.parse()?;
                } else {
                    words.push(arg.as_str());
                }
            }
            let task = store.add(&words.join(" "), priority)?;
            println!("added #{}", task.id);
            store.save()?;
        }
        Some("list") => {
            let show_done = args.get(1).is_some_and(|a| a == "-a");
            let tasks = store.sorted(show_done);
            if tasks.is_empty() {
                println!("nothing to do");
            }
            for t in tasks {
                println!("{t}");
            }
        }
        Some("done") => {
            let id = parse_id(args.get(1))?;
            store.complete(id)?;
            store.save()?;
            println!("#{id} done");
        }
        Some("rm") => {
            let id = parse_id(args.get(1))?;
            let removed = store.remove(id)?;
            store.save()?;
            println!("removed: {}", removed.title);
        }
        _ => return Err(USAGE.into()),
    }
    Ok(())
}

fn main() -> ExitCode {
    let args: Vec<String> = env::args().skip(1).collect();
    match run(&args) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            // NotFound — ожидаемая ошибка пользователя, остальное — сбой
            let code = match e.downcast_ref::<TaskError>() {
                Some(TaskError::NotFound(_)) => 1,
                _ => 2,
            };
            eprintln!("error: {e}");
            ExitCode::from(code)
        }
    }
}
