from fastapi import WebSocket
from typing import Dict, List
import json

class ConnectionManager:
    def __init__(self):
        # Maps user_id (str) to a list of active WebSockets (supports multiple open tabs)
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, user_id: str, websocket: WebSocket):
        """Accepts connection and maps it under the specified user id identifier."""
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, user_id: str, websocket: WebSocket):
        """Removes specific connection tab window cleanly from tracking structure."""
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def send_personal_notification(self, user_id: str, payload: dict):
        """Sends a message payload to all active client tabs of a user if online."""
        sockets = self.active_connections.get(user_id, [])
        for websocket in sockets:
            try:
                await websocket.send_text(json.dumps(payload))
            except Exception:
                pass

    async def evict_user(self, user_id: str):
        """Forces instant web socket teardown execution across all active browser windows."""
        sockets = self.active_connections.get(user_id, [])
        payload = {
            "type": "SECURITY_EVICTION",
            "title": "Account Status Changed",
            "message": "Your profile access credentials have changed. Re-authenticating session."
        }
        for websocket in sockets:
            try:
                await websocket.send_text(json.dumps(payload))
                await websocket.close(code=4000)  # Use custom compliance closure code
            except Exception:
                pass
        
        # Completely drop user from active socket pool
        if user_id in self.active_connections:
            del self.active_connections[user_id]

# Singleton instantiation available system-wide
notification_manager = ConnectionManager()
