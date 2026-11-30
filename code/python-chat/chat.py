"""Чат-сервер на asyncio: один поток, тысячи соединений.

Подключиться: nc 127.0.0.1 8888
"""

import asyncio
from dataclasses import dataclass


@dataclass(eq=False)
class Client:
    name: str
    writer: asyncio.StreamWriter

    async def send(self, text: str) -> None:
        self.writer.write((text + "\n").encode())
        await self.writer.drain()


class ChatRoom:
    def __init__(self) -> None:
        self.clients: set[Client] = set()

    async def broadcast(self, text: str, sender: Client | None = None) -> None:
        targets = [c for c in self.clients if c is not sender]
        # отправляем всем параллельно; упавший клиент не ломает остальных
        results = await asyncio.gather(*(c.send(text) for c in targets), return_exceptions=True)
        for client, result in zip(targets, results):
            if isinstance(result, Exception):
                self.clients.discard(client)

    async def handle(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        writer.write(b"name? ")
        await writer.drain()
        raw = await reader.readline()
        name = raw.decode().strip() or "anon"

        client = Client(name, writer)
        self.clients.add(client)
        await self.broadcast(f"* {name} joined ({len(self.clients)} online)")

        try:
            while line := await reader.readline():
                text = line.decode().strip()
                if text == "/quit":
                    break
                if text == "/who":
                    await client.send(", ".join(sorted(c.name for c in self.clients)))
                elif text:
                    await self.broadcast(f"[{name}] {text}", sender=client)
        except ConnectionError:
            pass
        finally:
            self.clients.discard(client)
            writer.close()
            await self.broadcast(f"* {name} left")


async def main(host: str = "127.0.0.1", port: int = 8888) -> None:
    room = ChatRoom()
    server = await asyncio.start_server(room.handle, host, port)
    print(f"chat on {host}:{port}")
    async with server:
        await server.serve_forever()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("bye")
