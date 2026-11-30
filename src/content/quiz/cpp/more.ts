import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "в коде", q: "Чего не хватает, чтобы создать объект под unique_ptr?", code: `auto storage = std::___<FileStorage>("data/tasks.txt");`, a: ["make_unique", "make_shared", "new", "unique_ptr::create"], why: "`make_unique` — без голого `new` и безопасно при исключениях." },
  { topic: "в коде", q: "Чего не хватает, чтобы передать владение?", code: `std::unique_ptr<Storage> a = makeStorage();
std::unique_ptr<Storage> b = ___(a);`, a: ["std::move", "std::copy", "std::ref", "&"], why: "unique_ptr нельзя скопировать. После move `a` пуст." },
  { topic: "в коде", q: "Чего не хватает в поиске по условию?", code: `auto it = std::___(tasks.begin(), tasks.end(),
    [id](const Task& t) { return t.id == id; });
if (it == tasks.end()) return std::nullopt;`, a: ["find_if", "find", "search", "any_of"], why: "`find` ищет по значению, `find_if` — по предикату." },
  { topic: "в коде", q: "Чего не хватает в идиоме erase-remove (до C++20)?", code: `v.erase(std::___(v.begin(), v.end(), 0), v.end());`, a: ["remove", "erase", "delete", "unique"], why: "`remove` сдвигает оставшиеся вперёд и возвращает новый конец. В C++20 — `std::erase(v, 0)`." },
  { topic: "в коде", q: "Чего не хватает, чтобы цикл не копировал строки?", code: `for (const auto___ name : names) {
    std::cout << name << '\\n';
}`, a: ["&", "*", "&&", "[]"], why: "`const auto&` — без копий и без изменений." },
  { topic: "в коде", q: "Что выведет программа?", code: `std::vector<int> v;
v.reserve(10);
std::cout << v.size() << ' ' << v.capacity();`, a: ["0 10", "10 10", "10 0", "0 0"], why: "`reserve` выделяет память, но не создаёт элементы. `resize` — создаёт." },
  { topic: "в коде", q: "Что выведет программа?", code: `std::map<std::string, int> m;
std::cout << m["x"] << ' ' << m.size();`, a: ["0 1", "0 0", "Исключение", "Неопределённое поведение"], why: "`operator[]` вставляет значение по умолчанию. Только поиск — `find` или `contains` (C++20)." },
  { topic: "в коде", q: "Чего не хватает, чтобы ждать результат задачи из пула?", code: `std::packaged_task<int()> task(work);
std::___<int> f = task.get_future();
pool.push(std::move(task));
int r = f.get();`, a: ["future", "promise", "thread", "async"], why: "`get()` ждёт результат или перебрасывает исключение задачи." },
  { topic: "в коде", q: "Чего не хватает, чтобы ждать условие без активного ожидания?", code: `std::unique_lock lk(m);
cv.___(lk, [&] { return !queue.empty() || stop; });`, a: ["wait", "notify_one", "lock", "sleep_for"], why: "Предикат защищает от ложных пробуждений. Мьютекс отпускается на время ожидания." },
  { topic: "в коде", q: "Чего не хватает в атомарной записи файла?", code: `std::ofstream out(tmp);
out << data;
out.close();
std::filesystem::___(tmp, path);`, a: ["rename", "copy", "remove", "create_directories"], why: "rename в пределах одного диска атомарен: читатель видит либо старый файл, либо новый целиком." },
  { topic: "в коде", q: "Что выведет программа?", code: `int a = 5;
auto f = [a]() mutable { return ++a; };
f(); f();
std::cout << a << ' ' << f();`, a: ["5 8", "7 8", "5 6", "Ошибка компиляции"], why: "Захват по значению: у лямбды своя копия, `mutable` разрешает её менять. Внешнее `a` не меняется." },
  { topic: "в коде", q: "Чего не хватает, чтобы шаблон работал только с числами (C++20)?", code: `template <typename T>
  requires std::___<T>
T sum(const std::vector<T>& v);`, a: ["integral", "number", "is_int", "numeric"], why: "Концепты дают понятную ошибку вместо стены текста при неверном типе. Для любых чисел — `std::integral<T> || std::floating_point<T>`." },
];

export default quiz;
