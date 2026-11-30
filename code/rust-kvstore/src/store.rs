use std::collections::HashMap;
use std::sync::RwLock;
use std::time::{Duration, Instant};

struct Entry {
    value: String,
    expires: Option<Instant>,
}

impl Entry {
    fn alive(&self, now: Instant) -> bool {
        self.expires.is_none_or(|at| at > now)
    }
}

#[derive(Default)]
pub struct Store {
    map: RwLock<HashMap<String, Entry>>,
}

impl Store {
    pub fn get(&self, key: &str) -> Option<String> {
        let map = self.map.read().unwrap();
        map.get(key)
            .filter(|e| e.alive(Instant::now()))
            .map(|e| e.value.clone())
    }

    pub fn set(&self, key: &str, value: &str, ttl: Option<Duration>) {
        let expires = ttl.map(|d| Instant::now() + d);
        let mut map = self.map.write().unwrap();
        map.insert(key.to_string(), Entry { value: value.to_string(), expires });
    }

    pub fn del(&self, keys: &[&str]) -> usize {
        let mut map = self.map.write().unwrap();
        keys.iter().filter(|k| map.remove(**k).is_some()).count()
    }

    pub fn incr(&self, key: &str) -> Result<i64, String> {
        let mut map = self.map.write().unwrap();
        let now = Instant::now();
        let entry = map
            .entry(key.to_string())
            .and_modify(|e| {
                if !e.alive(now) {
                    *e = Entry { value: "0".into(), expires: None };
                }
            })
            .or_insert_with(|| Entry { value: "0".into(), expires: None });

        let n: i64 = entry.value.parse().map_err(|_| "value is not an integer".to_string())?;
        let n = n.checked_add(1).ok_or("increment would overflow")?;
        entry.value = n.to_string();
        Ok(n)
    }

    pub fn keys(&self) -> Vec<String> {
        let now = Instant::now();
        let map = self.map.read().unwrap();
        let mut keys: Vec<String> = map.iter().filter(|(_, e)| e.alive(now)).map(|(k, _)| k.clone()).collect();
        keys.sort();
        keys
    }

    /// Фоновая уборка: удалить протухшие ключи, вернуть сколько удалено.
    pub fn purge_expired(&self) -> usize {
        let now = Instant::now();
        let mut map = self.map.write().unwrap();
        let before = map.len();
        map.retain(|_, e| e.alive(now));
        before - map.len()
    }
}
