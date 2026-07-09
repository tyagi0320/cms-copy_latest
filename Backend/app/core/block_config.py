from typing import Dict, Any, List


# Block Configuration Registry
BLOCK_CONFIG: Dict[str, Dict[str, Any]] = {
    "text": {
        "required_fields": ["text"],
        "field_types": {
            "text": str
        }
    },
    "image": {
        "required_fields": ["url"],
        "field_types": {
            "url": str
        }
    },
    "video": {
        "required_fields": ["url"],
        "field_types": {
            "url": str
        }
    }
}