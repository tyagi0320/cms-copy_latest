import uuid
from typing import List, Dict, Any, Optional

# Main Cleaner
def clean_content(content: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Cleans incoming content:
    - ensures IDs exist
    - trims text
    - removes empty structures
    """
    cleaned_sections = []

    for section in content:
        cleaned_section = clean_section(section)
        if cleaned_section:
            cleaned_sections.append(cleaned_section)

    return cleaned_sections

# Section Cleaning
def clean_section(section: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    if not section:
        return None

    section.setdefault("id", generate_id())

    data = section.get("data", {})
    columns = data.get("columns", [])

    cleaned_columns = []

    for column in columns:
        cleaned_column = clean_column(column)
        if cleaned_column:
            cleaned_columns.append(cleaned_column)

    if not cleaned_columns:
        cleaned_columns=[
            {
                "id":generate_id(),
                "blocks":[]
            }
        ]

    return {
        "id": section["id"],
        "type": section.get("type"),
        "data": {
            "columns": cleaned_columns
        }
    }

# Column Cleaning
def clean_column(column: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    if not column:
        return None

    column.setdefault("id", generate_id())

    blocks = column.get("blocks", [])
    cleaned_blocks = []

    for block in blocks:
        cleaned_block = clean_block(block)
        if cleaned_block:
            cleaned_blocks.append(cleaned_block)

    if not cleaned_blocks:
        cleaned_blocks=[]

    return {
        "id": column["id"],
        "blocks": cleaned_blocks
    }

# Block Cleaning
def clean_block(block: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    if not block:
        return None

    block.setdefault("id", generate_id())

    block_type = block.get("type")
    data = block.get("data", {})

    if not block_type or not isinstance(data, dict):
        return None

    cleaned_data = clean_block_data(data)

    if not cleaned_data:
        return None  # remove block with empty data

    return {
        "id": block["id"],
        "type": block_type,
        "data": cleaned_data
    }

# Block Data cleaning
def clean_block_data(data: Dict[str, Any]) -> Dict[str, Any]:
    cleaned = {}

    for key, value in data.items():

        # Trim strings
        if isinstance(value, str):
            value = value.strip()
            if not value:
                continue

        # Remove nulls
        if value is None:
            continue

        cleaned[key] = value

    return cleaned

# UTIL
def generate_id() -> str:
    return str(uuid.uuid4())