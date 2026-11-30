mod command;
mod store;

use std::io::{self, BufRead, BufReader, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::Arc;
use std::thread;
use std::time::Duration;

use command::{parse, Command};
use store::Store;

fn handle(stream: TcpStream, store: Arc<Store>) -> io::Result<()> {
    let peer = stream.peer_addr()?;
    let mut out = stream.try_clone()?;
    let reader = BufReader::new(stream);

    for line in reader.lines() {
        let line = line?;
        if line.trim().is_empty() {
            continue;
        }

        let reply = match parse(&line) {
            Err(e) => format!("-ERR {e}"),
            Ok(Command::Quit) => {
                writeln!(out, "+BYE")?;
                break;
            }
            Ok(Command::Ping) => "+PONG".to_string(),
            Ok(Command::Get(key)) => match store.get(key) {
                Some(v) => format!("${v}"),
                None => "$nil".to_string(),
            },
            Ok(Command::Set { key, value, ttl }) => {
                store.set(key, value, ttl);
                "+OK".to_string()
            }
            Ok(Command::Del(keys)) => format!(":{}", store.del(&keys)),
            Ok(Command::Incr(key)) => match store.incr(key) {
                Ok(n) => format!(":{n}"),
                Err(e) => format!("-ERR {e}"),
            },
            Ok(Command::Keys) => {
                let keys = store.keys();
                format!("*{} {}", keys.len(), keys.join(" "))
            }
        };
        writeln!(out, "{reply}")?;
    }

    eprintln!("{peer} disconnected");
    Ok(())
}

fn main() -> io::Result<()> {
    let addr = std::env::args().nth(1).unwrap_or_else(|| "127.0.0.1:6380".into());
    let listener = TcpListener::bind(&addr)?;
    let store = Arc::new(Store::default());
    eprintln!("listening on {addr}");

    // уборщик просроченных ключей
    let janitor = Arc::clone(&store);
    thread::spawn(move || loop {
        thread::sleep(Duration::from_secs(1));
        let n = janitor.purge_expired();
        if n > 0 {
            eprintln!("purged {n} expired keys");
        }
    });

    for stream in listener.incoming() {
        let stream = match stream {
            Ok(s) => s,
            Err(e) => {
                eprintln!("accept: {e}");
                continue;
            }
        };
        let store = Arc::clone(&store);
        thread::spawn(move || {
            if let Err(e) = handle(stream, store) {
                eprintln!("client error: {e}");
            }
        });
    }
    Ok(())
}
