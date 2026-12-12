import asyncio
import json
import unittest

from websockets.asyncio.client import connect
from websockets.asyncio.server import serve

import server


class CoOpServerTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        server.rooms.clear()
        server.connection_rooms.clear()
        self.server = await serve(server.handler, "127.0.0.1", 0)
        self.port = self.server.sockets[0].getsockname()[1]

    async def asyncTearDown(self):
        self.server.close()
        await self.server.wait_closed()
        server.rooms.clear()
        server.connection_rooms.clear()

    async def connect(self):
        return await connect(f"ws://127.0.0.1:{self.port}")

    async def test_host_and_guest_share_validated_mission_progress(self):
        async with await self.connect() as host, await self.connect() as guest:
            await host.send(json.dumps({"type": "room.create", "playerName": " Host "}))
            host_snapshot = json.loads(await host.recv())
            self.assertEqual(host_snapshot["phase"], "waiting")
            self.assertEqual(host_snapshot["players"][0]["name"], "Host")

            await guest.send(json.dumps({
                "type": "room.join",
                "code": host_snapshot["code"].lower(),
                "playerName": "Guest",
            }))
            guest_snapshot = json.loads(await guest.recv())
            host_presence = json.loads(await host.recv())
            self.assertEqual(len(guest_snapshot["players"]), 2)
            self.assertEqual(host_presence["type"], "room.presence")

            await guest.send(json.dumps({"type": "mission.start"}))
            guest_error = json.loads(await guest.recv())
            self.assertEqual(guest_error["code"], "host_only")

            await host.send(json.dumps({"type": "mission.start"}))
            host_started = json.loads(await host.recv())
            guest_started = json.loads(await guest.recv())
            self.assertEqual(host_started["phase"], "playing")
            self.assertEqual(guest_started["phase"], "playing")

            await guest.send(json.dumps({"type": "mission.command", "command": "scope"}))
            host_rejected = json.loads(await host.recv())
            guest_rejected = json.loads(await guest.recv())
            self.assertFalse(host_rejected["accepted"])
            self.assertEqual(host_rejected["stepIndex"], 0)
            self.assertEqual(guest_rejected["wrongAttempts"], 1)

            await host.send(json.dumps({"type": "mission.command", "command": "help"}))
            host_accepted = json.loads(await host.recv())
            guest_accepted = json.loads(await guest.recv())
            self.assertTrue(host_accepted["accepted"])
            self.assertEqual(host_accepted["stepIndex"], 1)
            self.assertEqual(guest_accepted["output"], host_accepted["output"])

    async def test_assessment_is_authoritative_and_room_cleans_up(self):
        async with await self.connect() as host:
            await host.send(json.dumps({"type": "room.create", "playerName": "Host"}))
            snapshot = json.loads(await host.recv())
            await host.send(json.dumps({"type": "mission.start"}))
            await host.recv()

            for command in server.COMMANDS:
                await host.send(json.dumps({"type": "mission.command", "command": command}))
                result = json.loads(await host.recv())
            self.assertEqual(result["phase"], "assessment")

            await host.send(json.dumps({"type": "mission.assess", "answer": "guess"}))
            rejected = json.loads(await host.recv())
            self.assertFalse(rejected["accepted"])
            self.assertEqual(rejected["phase"], "assessment")

            await host.send(json.dumps({"type": "mission.assess", "answer": "authorized"}))
            completed = json.loads(await host.recv())
            self.assertTrue(completed["accepted"])
            self.assertEqual(completed["phase"], "complete")
            self.assertIn(snapshot["code"], server.rooms)
        await asyncio.sleep(0)
        self.assertEqual(server.rooms, {})

    async def test_invalid_names_and_unknown_rooms_are_rejected(self):
        async with await self.connect() as client:
            await client.send(json.dumps({"type": "room.create", "playerName": "  "}))
            invalid_name = json.loads(await client.recv())
            self.assertEqual(invalid_name["code"], "invalid_name")

            await client.send(json.dumps({
                "type": "room.join",
                "code": "ABC234",
                "playerName": "Guest",
            }))
            missing_room = json.loads(await client.recv())
            self.assertEqual(missing_room["code"], "room_not_found")


if __name__ == "__main__":
    unittest.main()
