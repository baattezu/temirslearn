use std::error::Error;
use std::{env, fs, io, io::Read, process};

use wordfreq::{count, lines_with, top};

struct Config {
    path: Option<String>,
    top: usize,
    find: Option<String>,
    ignore_case: bool,
}

impl Config {
    fn from_args(mut args: impl Iterator<Item = String>) -> Result<Config, String> {
        let mut cfg = Config { path: None, top: 10, find: None, ignore_case: true };
        while let Some(arg) = args.next() {
            match arg.as_str() {
                "-n" => {
                    let v = args.next().ok_or("-n needs a number")?;
                    cfg.top = v.parse().map_err(|_| format!("bad number '{v}'"))?;
                }
                "-f" => cfg.find = Some(args.next().ok_or("-f needs a word")?),
                "-c" => cfg.ignore_case = false,
                _ if arg.starts_with('-') => return Err(format!("unknown flag {arg}")),
                _ => cfg.path = Some(arg),
            }
        }
        Ok(cfg)
    }
}

fn read_input(path: &Option<String>) -> io::Result<String> {
    match path {
        Some(p) => fs::read_to_string(p),
        None => {
            let mut buf = String::new();
            io::stdin().read_to_string(&mut buf)?;
            Ok(buf)
        }
    }
}

fn run(cfg: Config) -> Result<(), Box<dyn Error>> {
    let text = read_input(&cfg.path)?;

    if let Some(word) = &cfg.find {
        for (n, line) in lines_with(&text, word) {
            println!("{n:>5}: {line}");
        }
        return Ok(());
    }

    let freq = count(&text, cfg.ignore_case);
    let total: usize = freq.values().sum();
    println!("{total} words, {} unique", freq.len());

    let best = top(&freq, cfg.top);
    let width = best.iter().map(|(w, _)| w.chars().count()).max().unwrap_or(0);
    let max = best.first().map_or(1, |&(_, n)| n);
    for (word, n) in best {
        let bar = "#".repeat(n * 40 / max);
        println!("{word:<width$} {n:>6} {bar}");
    }
    Ok(())
}

fn main() {
    let cfg = Config::from_args(env::args().skip(1)).unwrap_or_else(|e| {
        eprintln!("{e}\nusage: wordfreq [FILE] [-n TOP] [-f WORD] [-c]");
        process::exit(2);
    });

    if let Err(e) = run(cfg) {
        eprintln!("error: {e}");
        process::exit(1);
    }
}
