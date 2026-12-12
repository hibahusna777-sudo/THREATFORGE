import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Label, Panel, Screen } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';
import { SUBDOMAIN_EXPOSURE_COMMANDS } from '@/features/subdomain-exposure/game';
import {
  COOP_SERVER_URL,
  parseCoOpMessage,
  type CoOpRoomSnapshot,
  type CoOpServerMessage,
} from '@/features/co-op/protocol';

function isRoomSnapshot(message: CoOpServerMessage): message is CoOpRoomSnapshot {
  return message.type === 'room.snapshot';
}

export default function CoOpScreen() {
  const socketRef = useRef<WebSocket | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [room, setRoom] = useState<CoOpRoomSnapshot | null>(null);
  const [commandInput, setCommandInput] = useState('');
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => () => {
    socketRef.current?.close();
    socketRef.current = null;
  }, []);

  const connectAndSend = (message: Record<string, string>) => {
    if (!COOP_SERVER_URL) {
      setErrorMessage('Online play is not configured yet. Set EXPO_PUBLIC_COOP_SERVER_URL to your secure wss:// server.');
      return;
    }
    if (!playerName.trim()) {
      setErrorMessage('Enter a player name first.');
      return;
    }

    socketRef.current?.close();
    setErrorMessage(null);
    setLastAction(null);
    const socket = new WebSocket(COOP_SERVER_URL);
    socketRef.current = socket;
    socket.onopen = () => {
      setIsConnected(true);
      socket.send(JSON.stringify({ ...message, playerName: playerName.trim() }));
    };
    socket.onmessage = (event) => {
      if (typeof event.data !== 'string') {
        setErrorMessage('The co-op server sent an unsupported response.');
        return;
      }
      const response = parseCoOpMessage(event.data);
      if (!response) {
        setErrorMessage('The co-op server sent an invalid response.');
        return;
      }
      if (isRoomSnapshot(response)) {
        setRoom(response);
        setErrorMessage(null);
        return;
      }
      if (response.type === 'room.presence') {
        setRoom((previous) => previous
          ? {
              ...previous,
              ownerId: response.ownerId ?? previous.ownerId,
              players: response.players,
            }
          : previous);
        return;
      }
      if (response.type === 'mission.action') {
        setRoom((previous) => previous
          ? {
              ...previous,
              phase: response.phase,
              stepIndex: response.stepIndex,
              wrongAttempts: response.wrongAttempts,
            }
          : previous);
        const actor = room?.players.find((player) => player.id === response.playerId)?.name ?? 'A player';
        setLastAction(`${actor}: ${response.accepted ? response.output : response.output}`);
        setCommandInput('');
        return;
      }
      if (response.type === 'mission.assessment') {
        setRoom((previous) => previous
          ? {
              ...previous,
              phase: response.phase,
              wrongAttempts: response.wrongAttempts,
            }
          : previous);
        setLastAction(response.accepted
          ? 'Case complete: evidence-based review recommended.'
          : 'That choice does not match the evidence-based response.');
        return;
      }
      setErrorMessage(response.message);
    };
    socket.onerror = () => {
      setIsConnected(false);
      setErrorMessage('Could not connect to the co-op server. Check the server address and connection.');
    };
    socket.onclose = () => {
      setIsConnected(false);
      if (socketRef.current === socket) socketRef.current = null;
    };
  };

  const send = (message: Record<string, string>) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setErrorMessage('You are disconnected from the room.');
      return;
    }
    socket.send(JSON.stringify(message));
  };

  const leaveRoom = () => {
    socketRef.current?.close();
    socketRef.current = null;
    setIsConnected(false);
    setRoom(null);
    setLastAction(null);
    setErrorMessage(null);
  };

  const currentCommand = SUBDOMAIN_EXPOSURE_COMMANDS[room?.stepIndex ?? 0];
  const canStart = room?.selfPlayerId === room?.ownerId && room?.phase === 'waiting';

  return (
    <Screen
      eyebrow="OPERATIONS LIBRARY  /  ONLINE CO-OP"
      title="Play as a team"
      description="Work together through the same fictional training case in real time.">
      {room ? (
        <View style={styles.stack}>
          <Panel style={styles.roomPanel}>
            <Label color={colors.green}>ROOM CODE</Label>
            <Text selectable style={styles.roomCode}>{room.code}</Text>
            <Text style={styles.helper}>
              Share this code with your team. Up to four players can join.
            </Text>
            <View style={styles.playerList}>
              {room.players.map((player) => (
                <View key={player.id} style={styles.playerRow}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.playerName}>
                    {player.name}{player.id === room.ownerId ? ' · HOST' : ''}
                    {player.id === room.selfPlayerId ? ' · YOU' : ''}
                  </Text>
                </View>
              ))}
            </View>
            {canStart ? (
              <ActionButton label="Start mission" onPress={() => send({ type: 'mission.start' })} />
            ) : null}
          </Panel>

          {room.phase === 'playing' && currentCommand ? (
            <Panel style={styles.missionPanel}>
              <Label color={colors.blue}>
                SHARED MISSION · STEP {room.stepIndex + 1} / {room.stepCount}
              </Label>
              <Text style={styles.objective}>{currentCommand.objective}</Text>
              <Text style={styles.trainingOnly}>
                All actions are validated by the server against this fictional, offline lesson.
              </Text>
              {lastAction ? <Text style={styles.actionResult}>{lastAction}</Text> : null}
              <View style={styles.inputRow}>
                <TextInput
                  accessibilityLabel="Co-op training command"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setCommandInput}
                  onSubmitEditing={() => send({ type: 'mission.command', command: commandInput })}
                  placeholder="Enter the next training action"
                  placeholderTextColor="#718096"
                  returnKeyType="done"
                  style={styles.input}
                  value={commandInput}
                />
                <ActionButton
                  label="Send"
                  onPress={() => send({ type: 'mission.command', command: commandInput })}
                />
              </View>
            </Panel>
          ) : null}

          {room.phase === 'assessment' ? (
            <Panel style={styles.missionPanel}>
              <Label color={colors.gold}>TEAM ASSESSMENT</Label>
              <Text style={styles.objective}>
                Recommend preserving evidence and verifying ownership through the approved process.
              </Text>
              {lastAction ? <Text style={styles.actionResult}>{lastAction}</Text> : null}
              <ActionButton
                label="Recommend authorized review"
                onPress={() => send({ type: 'mission.assess', answer: 'authorized' })}
              />
            </Panel>
          ) : null}

          {room.phase === 'complete' ? (
            <Panel style={styles.missionPanel}>
              <Label color={colors.green}>MISSION COMPLETE</Label>
              <Text style={styles.objective}>Your team completed the fictional case review.</Text>
              <Text style={styles.trainingOnly}>Incorrect attempts: {room.wrongAttempts}</Text>
            </Panel>
          ) : null}

          {errorMessage ? <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text> : null}
          <ActionButton label="Leave room" onPress={leaveRoom} secondary />
        </View>
      ) : (
        <View style={styles.stack}>
          <Panel style={styles.formPanel}>
            <Label color={colors.green}>REAL-TIME TRAINING ROOM</Label>
            <Text style={styles.formTitle}>Join your team.</Text>
            <Text style={styles.helper}>
              The room host shares one mission state with everyone. No real targets or network actions are used.
            </Text>
            <TextInput
              accessibilityLabel="Player name"
              maxLength={24}
              onChangeText={setPlayerName}
              placeholder="Player name"
              placeholderTextColor="#718096"
              style={styles.input}
              value={playerName}
            />
            <ActionButton
              label="Create a room"
              onPress={() => connectAndSend({ type: 'room.create' })}
            />
            <View style={styles.divider} />
            <TextInput
              accessibilityLabel="Six-character room code"
              autoCapitalize="characters"
              maxLength={6}
              onChangeText={(value) => setRoomCodeInput(value.toUpperCase())}
              placeholder="ROOM CODE"
              placeholderTextColor="#718096"
              style={styles.input}
              value={roomCodeInput}
            />
            <ActionButton
              label="Join room"
              onPress={() => connectAndSend({ type: 'room.join', code: roomCodeInput })}
              secondary
            />
            {!COOP_SERVER_URL ? (
              <Text style={styles.configNote}>
                Set EXPO_PUBLIC_COOP_SERVER_URL before connecting. A public release needs a secure wss:// endpoint.
              </Text>
            ) : null}
            {errorMessage ? <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text> : null}
            <Text style={styles.connectionStatus}>
              {isConnected ? 'Connecting to room…' : 'Offline until a co-op server is configured.'}
            </Text>
          </Panel>
          <Link href="/(tabs)/missions" asChild>
            <Pressable accessibilityRole="button" style={styles.backButton}>
              <Text style={styles.backButtonText}>Back to missions</Text>
            </Pressable>
          </Link>
        </View>
      )}
    </Screen>
  );
}

function ActionButton({
  label,
  onPress,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        secondary && styles.secondaryAction,
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.actionButtonText, secondary && styles.secondaryActionText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  roomPanel: { padding: 22, borderRadius: 22, borderColor: '#357C63', backgroundColor: '#102C2C' },
  roomCode: { marginTop: 8, color: colors.green, fontSize: 34, fontWeight: '900', letterSpacing: 7 },
  helper: { marginTop: 8, color: colors.muted, fontSize: 12, lineHeight: 18 },
  playerList: { marginTop: 18, gap: 10 },
  playerRow: { minHeight: 42, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: '#102222' },
  onlineDot: { width: 8, height: 8, marginRight: 10, borderRadius: 4, backgroundColor: colors.green },
  playerName: { color: colors.text, fontSize: 11, fontWeight: '800' },
  missionPanel: { padding: 20, borderRadius: 22 },
  objective: { marginTop: 10, marginBottom: 8, color: colors.text, fontSize: 17, fontWeight: '800', lineHeight: 25 },
  trainingOnly: { color: colors.muted, fontSize: 11, lineHeight: 17 },
  actionResult: { marginTop: 14, padding: 12, borderRadius: 12, color: '#BDE8F7', backgroundColor: '#10253C', fontSize: 12, lineHeight: 18 },
  inputRow: { marginTop: 16, gap: 10 },
  input: { minHeight: 48, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, color: colors.text, backgroundColor: '#0A1320' },
  formPanel: { padding: 22, gap: 12, borderRadius: 22 },
  formTitle: { color: colors.text, fontSize: 23, fontWeight: '900' },
  divider: { height: 1, marginVertical: 4, backgroundColor: colors.border },
  configNote: { color: colors.gold, fontSize: 11, lineHeight: 17 },
  connectionStatus: { color: colors.muted, fontSize: 10 },
  error: { padding: 12, borderRadius: 12, color: '#FFB7C1', backgroundColor: '#351B2A', fontSize: 11, lineHeight: 17 },
  actionButton: { minHeight: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.blue },
  actionButtonText: { color: '#07131C', fontSize: 11, fontWeight: '900', textAlign: 'center' },
  secondaryAction: { borderWidth: 1, borderColor: '#3B7188', backgroundColor: '#172D3B' },
  secondaryActionText: { color: '#BDE8F7' },
  backButton: { minHeight: 42, alignItems: 'center', justifyContent: 'center' },
  backButtonText: { color: colors.blue, fontSize: 12, fontWeight: '800' },
  pressed: { opacity: 0.8 },
});
