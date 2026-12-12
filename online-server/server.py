"""In-memory WebSocket service for fictional THREATFORGE co-op missions."""

import asyncio
import json
import os
import secrets
from dataclasses import dataclass, field
from typing import Any

from websockets.asyncio.server import ServerConnection, serve
from websockets.exceptions import ConnectionClosed


MAX_PLAYERS = 4
MAX_PLAYER_NAME_LENGTH = 24
ROOM_CODE_LENGTH = 6
ROOM_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"
COMMANDS = (
    "help",
    "scope",
    "discover",
    "inspect",
    "verify-owner",
    "evidence",
    "correlate",
    "timeline",
    "recommend",
    "report",
)
COMMAND_OUTPUTS = (
    "Available lesson actions: help, scope, discover, inspect, verify-owner, evidence, correlate, timeline, recommend, report.",
    "Scope locked: NORTHSTAR TRAINING CASE / FICTIONAL .EXAMPLE DATA / OFFLINE.",
    "portal.northstar.example · staging.northstar.example · legacy.northstar.example",
    "staging.northstar.example · first seen 2030-04-12 · active service: YES.",
    "Owner: UNKNOWN · Approval: NOT RECORDED.",
    "Evidence saved: new record · active service · no owner listed · no approval record.",
    "Correlation: a staging deployment is mentioned; production use is not established.",
    "08:14 record observed → 08:19 deployment note updated → ownership review pending.",
    "Recommendation recorded: preserve evidence, verify ownership through the approved process, and review exposure.",
    "REPORT: A fictional staging asset has incomplete ownership data. Review is warranted; compromise is not proven.",
)


@dataclass
class Player:
    player_id: str
    name: str
    connection: ServerConnection


@dataclass
class Room:
    code: str
    owner_id: str
    players: dict[str, Player] = field(default_factory=dict)
    phase: str = "waiting"
    step_index: int = 0
    wrong_attempts: int = 0


rooms: dict[str, Room] = {}
connection_rooms: dict[ServerConnection, tuple[str, str]] = {}


def _player_name(value: Any) -> str | None:
    if not isinstance(value, str):
        return None
    name = " ".join(value.split())
    if not name or len(name) > MAX_PLAYER_NAME_LENGTH:
        return None
    return name


def _room_code() -> str:
    return "".join(secrets.choice(ROOM_ALPHABET) for _ in range(ROOM_CODE_LENGTH))


def _snapshot(room: Room, self_id: str) -> dict[str, Any]:
    return {
        "type": "room.snapshot",
        "protocolVersion": 1,
        "code": room.code,
        "ownerId": room.owner_id,
        "selfPlayerId": self_id,
        "phase": room.phase,
        "stepIndex": room.step_index,
        "stepCount": len(COMMANDS),
        "wrongAttempts": room.wrong_attempts,
        "players": [
            {"id": player.player_id, "name": player.name}
            for player in room.players.values()
        ],
    }


async def _send(connection: ServerConnection, message: dict[str, Any]) -> None:
    await connection.send(json.dumps(message, separators=(",", ":")))


def _remove_players(room: Room, player_ids: list[str]) -> bool:
    previous_owner = room.owner_id
    for player_id in player_ids:
        player = room.players.pop(player_id, None)
        if player:
            connection_rooms.pop(player.connection, None)
    if not room.players:
        rooms.pop(room.code, None)
        return False
    if room.owner_id not in room.players:
        room.owner_id = next(iter(room.players))
    return room.owner_id != previous_owner


async def _broadcast(
    room: Room,
    message: dict[str, Any],
    exclude_player_id: str | None = None,
) -> None:
    stale: list[str] = []
    for player in tuple(room.players.values()):
        if player.player_id == exclude_player_id:
            continue
        try:
            await _send(player.connection, message)
        except ConnectionClosed:
            stale.append(player.player_id)
    owner_changed = _remove_players(room, stale)
    if owner_changed and room.players:
        await _broadcast(room, {
            "type": "room.presence",
            "ownerId": room.owner_id,
            "players": [
                {"id": player.player_id, "name": player.name}
                for player in room.players.values()
            ],
        })


async def _broadcast_snapshot(room: Room) -> None:
    stale: list[str] = []
    for player in tuple(room.players.values()):
        try:
            await _send(player.connection, _snapshot(room, player.player_id))
        except ConnectionClosed:
            stale.append(player.player_id)
    _remove_players(room, stale)


def _error(code: str, message: str) -> dict[str, str]:
    return {"type": "room.error", "code": code, "message": message}


async def _join_room(
    connection: ServerConnection,
    room: Room,
    name: str,
) -> None:
    player_id = secrets.token_urlsafe(9)
    player = Player(player_id=player_id, name=name, connection=connection)
    room.players[player_id] = player
    connection_rooms[connection] = (room.code, player_id)
    await _send(connection, _snapshot(room, player_id))
    await _broadcast(room, {
        "type": "room.presence",
        "players": [
            {"id": item.player_id, "name": item.name}
            for item in room.players.values()
        ],
    }, exclude_player_id=player_id)


async def _handle_message(connection: ServerConnection, message: Any) -> None:
    if not isinstance(message, dict) or not isinstance(message.get("type"), str):
        await _send(connection, _error("invalid_message", "Expected a message with a type."))
        return

    message_type = message["type"]
    location = connection_rooms.get(connection)

    if message_type == "room.create":
        name = _player_name(message.get("playerName"))
        if not name:
            await _send(connection, _error("invalid_name", "Enter a player name up to 24 characters."))
            return
        if location:
            await _send(connection, _error("already_in_room", "Leave the current room first."))
            return

        code = _room_code()
        while code in rooms:
            code = _room_code()
        owner_id = secrets.token_urlsafe(9)
        room = Room(code=code, owner_id=owner_id)
        rooms[code] = room
        room.players[owner_id] = Player(owner_id, name, connection)
        connection_rooms[connection] = (code, owner_id)
        await _send(connection, _snapshot(room, owner_id))
        return

    if message_type == "room.join":
        name = _player_name(message.get("playerName"))
        code = message.get("code")
        if not name:
            await _send(connection, _error("invalid_name", "Enter a player name up to 24 characters."))
            return
        if not isinstance(code, str) or len(code) != ROOM_CODE_LENGTH:
            await _send(connection, _error("invalid_code", "Enter a valid six-character room code."))
            return
        if location:
            await _send(connection, _error("already_in_room", "Leave the current room first."))
            return
        room = rooms.get(code.upper())
        if room is None:
            await _send(connection, _error("room_not_found", "That room is not available."))
            return
        if len(room.players) >= MAX_PLAYERS:
            await _send(connection, _error("room_full", "That room already has four players."))
            return
        await _join_room(connection, room, name)
        return

    if location is None:
        await _send(connection, _error("not_in_room", "Create or join a room first."))
        return

    room_code, player_id = location
    room = rooms.get(room_code)
    if room is None or player_id not in room.players:
        connection_rooms.pop(connection, None)
        await _send(connection, _error("room_closed", "That room is no longer available."))
        return

    if message_type == "room.leave":
        await connection.close(code=1000, reason="Player left the room")
        return

    if message_type == "mission.start":
        if player_id != room.owner_id:
            await _send(connection, _error("host_only", "Only the room host can start the mission."))
            return
        if room.phase != "waiting":
            await _send(connection, _error("already_started", "The mission has already started."))
            return
        room.phase = "playing"
        await _broadcast_snapshot(room)
        return

    if message_type == "mission.command":
        command = message.get("command")
        if not isinstance(command, str) or len(command) > 40:
            await _send(connection, _error("invalid_command", "Enter a training action of at most 40 characters."))
            return
        if room.phase != "playing":
            await _send(connection, _error("mission_not_playing", "The mission is not accepting commands."))
            return

        submitted = command.strip().lower()
        expected = COMMANDS[room.step_index]
        accepted = submitted == expected
        if accepted:
            room.step_index += 1
            if room.step_index == len(COMMANDS):
                room.phase = "assessment"
        else:
            room.wrong_attempts += 1
        await _broadcast(room, {
            "type": "mission.action",
            "playerId": player_id,
            "command": submitted,
            "accepted": accepted,
            "output": COMMAND_OUTPUTS[room.step_index - 1] if accepted else (
                "That action does not match the current training step. No live system or network action was performed."
            ),
            "stepIndex": room.step_index,
            "phase": room.phase,
            "wrongAttempts": room.wrong_attempts,
        })
        return

    if message_type == "mission.assess":
        answer = message.get("answer")
        if room.phase != "assessment":
            await _send(connection, _error("assessment_not_ready", "Complete the training actions first."))
            return
        if answer == "authorized":
            room.phase = "complete"
            accepted = True
        else:
            room.wrong_attempts += 1
            accepted = False
        await _broadcast(room, {
            "type": "mission.assessment",
            "playerId": player_id,
            "accepted": accepted,
            "phase": room.phase,
            "wrongAttempts": room.wrong_attempts,
        })
        return

    await _send(connection, _error("unknown_message", "That message type is not supported."))


async def _leave_room(connection: ServerConnection) -> None:
    location = connection_rooms.pop(connection, None)
    if location is None:
        return
    room_code, player_id = location
    room = rooms.get(room_code)
    if room is None:
        return
    room.players.pop(player_id, None)
    if not room.players:
        rooms.pop(room_code, None)
        return
    if player_id == room.owner_id:
        room.owner_id = next(iter(room.players))
    await _broadcast(room, {
        "type": "room.presence",
        "players": [
            {"id": player.player_id, "name": player.name}
            for player in room.players.values()
        ],
        "ownerId": room.owner_id,
    })


async def handler(connection: ServerConnection) -> None:
    try:
        async for raw_message in connection:
            try:
                message = json.loads(raw_message)
            except json.JSONDecodeError:
                await _send(connection, _error("invalid_json", "Send a valid JSON message."))
                continue
            await _handle_message(connection, message)
    except ConnectionClosed:
        pass
    finally:
        await _leave_room(connection)


async def main() -> None:
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8765"))
    async with serve(handler, host, port, max_size=2048, ping_interval=20, ping_timeout=20):
        print(f"THREATFORGE co-op server listening on {host}:{port}")
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
