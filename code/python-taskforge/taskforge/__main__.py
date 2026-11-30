import argparse
import sys
from pathlib import Path

from .models import Priority
from .store import TaskNotFound, TaskStore


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="taskforge")
    sub = parser.add_subparsers(dest="cmd", required=True)

    add = sub.add_parser("add", help="create a task")
    add.add_argument("title", nargs="+")
    add.add_argument("-p", "--priority", choices=[p.value for p in Priority], default="medium")

    ls = sub.add_parser("list", help="show tasks")
    ls.add_argument("-a", "--all", action="store_true", help="include done tasks")

    for name in ("done", "rm"):
        cmd = sub.add_parser(name)
        cmd.add_argument("id", type=int)

    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    store = TaskStore(Path("data/tasks.json"))

    try:
        if args.cmd == "add":
            task = store.add(" ".join(args.title), Priority(args.priority))
            print(f"added #{task.id}")
        elif args.cmd == "list":
            tasks = [t for t in store.pending_first() if args.all or not t.done]
            if not tasks:
                print("nothing to do")
            for t in tasks:
                mark = "x" if t.done else " "
                print(f"[{mark}] #{t.id:<3} {t.title}  ({t.priority.value})")
            return 0
        elif args.cmd == "done":
            store.complete(args.id)
            print(f"done #{args.id}")
        elif args.cmd == "rm":
            store.delete(args.id)
            print(f"removed #{args.id}")
    except (TaskNotFound, ValueError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1

    store.save()
    return 0


if __name__ == "__main__":
    sys.exit(main())
