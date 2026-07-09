import json
import redis.asyncio as redis
from app.core.config import settings

class RedisClient:
    def __init__(self):
        self.client = redis.from_url(settings.REDIS_URL, decode_responses=True)

    #  Generic primitives 
    async def set(self, key: str, value: str, expire: int = None):
        await self.client.set(key, value, ex=expire)

    async def get(self, key: str):
        return await self.client.get(key)

    async def delete(self, key: str):
        await self.client.delete(key)

    #  1.OTP methods (Normalized like Code 1)
    async def set_otp(self, email: str, otp: str, ttl: int = 300):
        await self.set(f"otp:{email.lower()}", otp, ttl)

    async def get_otp(self, email: str):
        return await self.get(f"otp:{email.lower()}")

    async def delete_otp(self, email: str):
        await self.delete(f"otp:{email.lower()}")

    #  2.Rate limiting
    async def increment_rate_limit(self, key: str, ttl: int) -> int:
        current = await self.client.incr(key)
        if current == 1:
            await self.client.expire(key, ttl)
        return current
    
    async def is_rate_limited(self, key: str, limit: int, window: int) -> bool:
        current = await self.client.incr(key)

        if current == 1:
            await self.client.expire(key, window)

        return current > limit

    #  3.Post Caching 
    async def get_cached_post(self, post_id: str):
        data = await self.get(f"post:{post_id}")
        return json.loads(data) if data else None

    async def set_cached_post(self, post_id: str, post_data: dict, ttl: int = 300):
        await self.set(f"post:{post_id}", json.dumps(post_data), ttl)

    async def delete_cached_post(self, post_id: str):
        await self.delete(f"post:{post_id}")

    #  4.JWT Blocklisting 
    async def block_token(self, token_jti: str, expire_in_sec: int):
        await self.set(f"blocklist:{token_jti}", "true", expire_in_sec)

    async def is_token_blocked(self, token_jti: str) -> bool:
        return await self.client.exists(f"blocklist:{token_jti}") > 0
    
    # 5.Refresh token tracking (recommended for logout/revocation)
    async def set_refresh_token(self, user_id: str, token: str, ttl: int):
        key = f"refresh:{user_id}"
        await self.set(key, token, ttl)

    async def get_refresh_token(self, user_id: str):
        key = f"refresh:{user_id}"
        return await self.get(key)

    async def delete_refresh_token(self, user_id: str):
        key = f"refresh:{user_id}"
        await self.delete(key)

    #  6.Pending Registration Staging (For OTP pre-verification staging)
    async def set_pending_registration(self, email: str, data: dict, ttl: int = 300):
        """Serializes and saves user sign-up details in Redis staging until verified."""
        await self.set(f"pending_reg:{email.lower()}", json.dumps(data), ttl)

    async def get_pending_registration(self, email: str) -> dict | None:
        """Retrieves and deserializes the staged registration parameters."""
        data = await self.get(f"pending_reg:{email.lower()}")
        return json.loads(data) if data else None

    async def delete_pending_registration(self, email: str):
        """Clears out registration data cache once verification finishes successfully."""
        await self.delete(f"pending_reg:{email.lower()}")

redis_client = RedisClient()
