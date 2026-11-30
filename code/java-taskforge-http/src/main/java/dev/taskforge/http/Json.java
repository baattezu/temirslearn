package dev.taskforge.http;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Минимальный JSON: строки наружу и плоский объект со строками внутрь. */
final class Json {
    private Json() {}

    static String quote(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\n' -> sb.append("\\n");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
                    else sb.append(c);
                }
            }
        }
        return sb.append('"').toString();
    }

    static String array(List<String> items) {
        return items.stream().collect(Collectors.joining(",", "[", "]"));
    }

    /** {"title":"..."} → Map. Только строковые значения — нам больше не нужно. */
    static Map<String, String> parseObject(String body) {
        Map<String, String> out = new HashMap<>();
        int i = skip(body, 0);
        expect(body, i++, '{');
        while (true) {
            i = skip(body, i);
            if (body.charAt(i) == '}') return out;
            StringBuilder key = new StringBuilder();
            i = readString(body, i, key);
            i = skip(body, i);
            expect(body, i++, ':');
            i = skip(body, i);
            StringBuilder value = new StringBuilder();
            i = readString(body, i, value);
            out.put(key.toString(), value.toString());
            i = skip(body, i);
            if (body.charAt(i) == ',') i++;
        }
    }

    private static int readString(String s, int i, StringBuilder out) {
        expect(s, i++, '"');
        while (s.charAt(i) != '"') {
            char c = s.charAt(i++);
            if (c == '\\') {
                char e = s.charAt(i++);
                out.append(switch (e) {
                    case 'n' -> '\n';
                    case 't' -> '\t';
                    default -> e;
                });
            } else {
                out.append(c);
            }
        }
        return i + 1;
    }

    private static int skip(String s, int i) {
        while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++;
        if (i >= s.length()) throw new IllegalArgumentException("unexpected end of json");
        return i;
    }

    private static void expect(String s, int i, char c) {
        if (s.charAt(i) != c) {
            throw new IllegalArgumentException("expected '" + c + "' at " + i);
        }
    }
}
