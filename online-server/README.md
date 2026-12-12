# THREATFORGE co-op server

This WebSocket service coordinates the fictional Subdomain Exposure training
mission. It stores rooms in memory only; restarting the service ends every
active room. Mission actions are checked against the fixed training sequence
and never execute shell commands or contact external systems.

## Run locally

```text
python -m pip install -r requirements.txt
python server.py
```

The default endpoint is `ws://localhost:8765`. Set `HOST` or `PORT` to change
the bind address and port.

## Protocol

Send one JSON object per WebSocket message:

- `room.create` with `playerName`
- `room.join` with `playerName` and six-character `code`
- `mission.start` from the room host
- `mission.command` with a command from the current lesson step
- `mission.assess` with `answer: "authorized"` to complete the case
- `room.leave` to leave the room

The server broadcasts room snapshots, presence updates, validated mission
actions, assessment results, and explicit error messages. Rooms support up to
four players.

## Release status

This is a prototype service, not a public production deployment. It has no
account authentication, abuse/rate limiting, persistent storage, moderation, or
monitoring. A public release must use a hosted TLS endpoint (`wss://`) and add
appropriate authentication, rate limiting, operational monitoring, and
reconnect/session-expiry handling before inviting players.
