use std::time::Duration;

#[derive(Debug, PartialEq)]
pub enum Command<'a> {
    Get(&'a str),
    Set { key: &'a str, value: &'a str, ttl: Option<Duration> },
    Del(Vec<&'a str>),
    Incr(&'a str),
    Keys,
    Ping,
    Quit,
}

/// Разбор строки протокола. Ключи и значения — срезы строки, без копий.
pub fn parse(line: &str) -> Result<Command<'_>, String> {
    let parts: Vec<&str> = line.split_whitespace().collect();
    let Some((&name, args)) = parts.split_first() else {
        return Err("empty command".into());
    };

    let cmd = match (name.to_ascii_uppercase().as_str(), args) {
        ("GET", [key]) => Command::Get(key),
        ("SET", [key, value]) => Command::Set { key, value, ttl: None },
        ("SET", [key, value, ex, secs]) if ex.eq_ignore_ascii_case("EX") => {
            let secs: u64 = secs.parse().map_err(|_| format!("bad ttl '{secs}'"))?;
            Command::Set { key, value, ttl: Some(Duration::from_secs(secs)) }
        }
        ("DEL", keys) if !keys.is_empty() => Command::Del(keys.to_vec()),
        ("INCR", [key]) => Command::Incr(key),
        ("KEYS", []) => Command::Keys,
        ("PING", []) => Command::Ping,
        ("QUIT", []) => Command::Quit,
        (other, _) => return Err(format!("wrong arguments for '{other}'")),
    };
    Ok(cmd)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_set_with_ttl() {
        assert_eq!(
            parse("set a 1 ex 5"),
            Ok(Command::Set { key: "a", value: "1", ttl: Some(Duration::from_secs(5)) })
        );
    }

    #[test]
    fn rejects_bad_arity() {
        assert!(parse("GET").is_err());
        assert!(parse("SET a").is_err());
        assert!(parse("DEL").is_err());
    }

    #[test]
    fn del_takes_many_keys() {
        assert_eq!(parse("DEL a b c"), Ok(Command::Del(vec!["a", "b", "c"])));
    }
}
