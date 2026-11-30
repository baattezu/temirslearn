import type { QuizItem } from "../../quiz";

const quiz: QuizItem[] = [
  { topic: "на Java", q: "Чего не хватает в Two Sum за O(n)?", code: `Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    Integer j = seen.get(target - nums[i]);
    if (j != null) return new int[]{j, i};
    seen.___(nums[i], i);
}`, a: ["put", "get", "merge", "remove"], why: "Сначала ищем дополнение, потом запоминаем текущее — так элемент не сложится сам с собой." },
  { topic: "на Java", q: "Чего не хватает в бинарном поиске?", code: `int lo = 0, hi = a.length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) lo = mid + 1;
    else hi = ___;
}
return -1;`, a: ["mid - 1", "mid", "mid + 1", "hi - 1"], why: "Отрезок [lo, hi] включительный: mid уже проверен, его исключаем. С `hi = mid` цикл может зациклиться." },
  { topic: "на Java", q: "Чего не хватает в BFS по сетке?", code: `var q = new ArrayDeque<int[]>();
q.add(start); seen[start[0]][start[1]] = true;
while (!q.isEmpty()) {
    var cur = q.___();
    for (var d : DIRS) { /* соседей — в очередь */ }
}`, a: ["poll", "pop", "peek", "push"], why: "`poll` берёт из головы — FIFO. `pop` у ArrayDeque тоже из головы, но это стековый API — путает читателя." },
  { topic: "на Java", q: "Чего не хватает, чтобы держать k наибольших элементов?", code: `var heap = new PriorityQueue<Integer>();
for (int x : nums) {
    heap.offer(x);
    if (heap.size() > k) heap.___();
}`, a: ["poll", "peek", "remove(x)", "clear"], why: "Min-куча размера k: выбрасываем минимум, остаются k наибольших. O(n log k)." },
  { topic: "на Java", q: "Чего не хватает в проверке скобок?", code: `var st = new ArrayDeque<Character>();
for (char c : s.toCharArray()) {
    if ("([{".indexOf(c) >= 0) st.push(c);
    else if (st.isEmpty() || st.___() != pair(c)) return false;
}
return st.isEmpty();`, a: ["pop", "peek", "poll", "push"], why: "Закрывающая должна совпасть с последней открытой — снимаем её с вершины." },
  { topic: "на Java", q: "Чего не хватает в скользящем окне (самая длинная подстрока без повторов)?", code: `Map<Character, Integer> last = new HashMap<>();
int best = 0, left = 0;
for (int r = 0; r < s.length(); r++) {
    char c = s.charAt(r);
    if (last.containsKey(c)) left = Math.___(left, last.get(c) + 1);
    last.put(c, r);
    best = Math.max(best, r - left + 1);
}`, a: ["max", "min", "abs", "floorMod"], why: "Левая граница только движется вперёд — старое вхождение левее окна не должно её откатить." },
  { topic: "на Java", q: "Чего не хватает в мемоизации?", code: `long fib(int n, long[] memo) {
    if (n < 2) return n;
    if (memo[n] != 0) return ___;
    return memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
}`, a: ["memo[n]", "fib(n, memo)", "0", "n"], why: "Каждое значение считается один раз — O(n) вместо экспоненты." },
  { topic: "на Java", q: "Чего не хватает в обходе дерева in-order?", code: `void inorder(Node n, List<Integer> out) {
    if (n == null) return;
    inorder(n.left, out);
    out.add(n.val);
    inorder(___, out);
}`, a: ["n.right", "n.left", "n", "n.parent"], why: "Левое → корень → правое: у BST выйдет отсортированная последовательность." },
  { topic: "на Java", q: "Чего не хватает в разворачивании связного списка?", code: `Node prev = null, cur = head;
while (cur != null) {
    Node next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = ___;
}
return prev;`, a: ["next", "prev", "cur.next", "head"], why: "`cur.next` уже указывает назад — потому следующий узел заранее сохранён в `next`." },
  { topic: "на Java", q: "Чего не хватает в поиске цикла (Флойд)?", code: `Node slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = ___;
    if (slow == fast) return true;
}
return false;`, a: ["fast.next.next", "fast.next", "slow.next", "head"], why: "Быстрый — на 2 шага, медленный — на 1. В цикле быстрый догонит." },
];

export default quiz;
