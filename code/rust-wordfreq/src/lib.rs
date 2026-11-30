use std::collections::HashMap;

/// Слова — срезы исходного текста: ни одной копии строки.
/// 'a говорит: результат живёт не дольше, чем text.
pub fn words<'a>(text: &'a str) -> impl Iterator<Item = &'a str> + 'a {
    text.split(|c: char| !c.is_alphanumeric() && c != '\'')
        .map(|w| w.trim_matches('\''))
        .filter(|w| !w.is_empty())
}

pub fn count(text: &str, ignore_case: bool) -> HashMap<String, usize> {
    let mut freq = HashMap::new();
    for w in words(text) {
        let key = if ignore_case { w.to_lowercase() } else { w.to_string() };
        *freq.entry(key).or_insert(0) += 1;
    }
    freq
}

/// Топ-n: по убыванию частоты, при равенстве — по алфавиту.
pub fn top(freq: &HashMap<String, usize>, n: usize) -> Vec<(&str, usize)> {
    let mut pairs: Vec<(&str, usize)> = freq.iter().map(|(w, &c)| (w.as_str(), c)).collect();
    pairs.sort_unstable_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(b.0)));
    pairs.truncate(n);
    pairs
}

/// Строки, где встречается слово, — с номером строки.
pub fn lines_with<'a>(text: &'a str, needle: &str) -> Vec<(usize, &'a str)> {
    let needle = needle.to_lowercase();
    text.lines()
        .enumerate()
        .filter(|(_, line)| words(line).any(|w| w.to_lowercase() == needle))
        .map(|(i, line)| (i + 1, line))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    const TEXT: &str = "The cat sat.\nThe dog didn't sit.\nA cat, a dog, the end.";

    #[test]
    fn splits_on_punctuation_and_keeps_apostrophes() {
        let w: Vec<&str> = words("didn't stop, 'quoted' end.").collect();
        assert_eq!(w, ["didn't", "stop", "quoted", "end"]);
    }

    #[test]
    fn counts_case_insensitive() {
        let freq = count(TEXT, true);
        assert_eq!(freq["the"], 3);
        assert_eq!(freq["cat"], 2);
        assert_eq!(freq.get("The"), None);
    }

    #[test]
    fn top_breaks_ties_alphabetically() {
        let freq = count(TEXT, true);
        assert_eq!(top(&freq, 4), [("the", 3), ("a", 2), ("cat", 2), ("dog", 2)]);
    }

    #[test]
    fn finds_lines() {
        assert_eq!(lines_with(TEXT, "DOG"), [(2, "The dog didn't sit."), (3, "A cat, a dog, the end.")]);
    }
}
